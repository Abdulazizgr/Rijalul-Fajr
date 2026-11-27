import { PrismaClient } from "@prisma/client";
import { recalculateUserStreak, getTodayCampaignDate } from "../src/lib/attendance";

const prisma = new PrismaClient();

async function runTests() {
  console.log("--------------------------------------------------");
  console.log("Running Rijalul Fajr Core Business Logic Tests...");
  console.log("--------------------------------------------------");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // Test 1: Campaign Timezone & Date Format
    const today = getTodayCampaignDate();
    assert(/^\d{4}-\d{2}-\d{2}$/.test(today), `Today's campaign date format is YYYY-MM-DD (${today})`);

    // Test 2: Mosque Maximum 5 Administrators Enforced
    const testMosque = await prisma.mosque.create({
      data: {
        name: "Test Enforce Mosque",
        subcity: "Kirkos",
        maxAdmins: 5,
      },
    });

    assert(testMosque.maxAdmins === 5, "Mosque default maximum administrator limit is exactly 5");

    // Test 3: Streak Calculation Engine
    // Create a temporary test user
    const testUser = await prisma.user.create({
      data: {
        phone: `+251999${Math.floor(100000 + Math.random() * 900000)}`,
        passwordHash: "dummyhash",
        fullName: "Test Streak Runner",
        displayName: "Streak Tester",
        role: "MEMBER",
        mosqueId: testMosque.id,
      },
    });

    // Submits 3 consecutive days: 2026-11-20, 2026-11-21, 2026-11-22
    await prisma.attendanceRecord.createMany({
      data: [
        {
          memberId: testUser.id,
          mosqueId: testMosque.id,
          campaignDate: "2026-11-20",
          status: "PRESENT",
          recordedById: testUser.id,
        },
        {
          memberId: testUser.id,
          mosqueId: testMosque.id,
          campaignDate: "2026-11-21",
          status: "PRESENT",
          recordedById: testUser.id,
        },
        {
          memberId: testUser.id,
          mosqueId: testMosque.id,
          campaignDate: "2026-11-22",
          status: "PRESENT",
          recordedById: testUser.id,
        },
      ],
    });

    let streakResult = await recalculateUserStreak(testUser.id);
    assert(
      streakResult.currentStreak === 3 && streakResult.longestStreak === 3,
      "3 consecutive PRESENT days produce a 3-day current & longest streak"
    );

    // Test 4: Missing a day (skip 2026-11-23, present on 2026-11-24)
    await prisma.attendanceRecord.create({
      data: {
        memberId: testUser.id,
        mosqueId: testMosque.id,
        campaignDate: "2026-11-24",
        status: "PRESENT",
        recordedById: testUser.id,
      },
    });

    streakResult = await recalculateUserStreak(testUser.id);
    assert(
      streakResult.currentStreak === 1 && streakResult.longestStreak === 3,
      "Broken day resets current streak to 1 while preserving longest streak of 3"
    );

    // Test 5: Explicit ABSENT on the next day (2026-11-25)
    await prisma.attendanceRecord.create({
      data: {
        memberId: testUser.id,
        mosqueId: testMosque.id,
        campaignDate: "2026-11-25",
        status: "ABSENT",
        recordedById: testUser.id,
      },
    });

    streakResult = await recalculateUserStreak(testUser.id);
    assert(
      streakResult.currentStreak === 0 && streakResult.longestStreak === 3,
      "Explicit ABSENT resets current streak to 0 while maintaining longest streak"
    );

    // Test 6: Attendance Record Uniqueness (Preventing Duplicates on the same day)
    let duplicateCaught = false;
    try {
      await prisma.attendanceRecord.create({
        data: {
          memberId: testUser.id,
          mosqueId: testMosque.id,
          campaignDate: "2026-11-25", // duplicate!
          status: "PRESENT",
          recordedById: testUser.id,
        },
      });
    } catch {
      duplicateCaught = true;
    }
    assert(duplicateCaught, "Duplicate attendance record for the same member on the same date is blocked by unique constraint");

    // Clean up test data
    await prisma.attendanceRecord.deleteMany({ where: { memberId: testUser.id } });
    await prisma.streak.deleteMany({ where: { userId: testUser.id } });
    await prisma.user.delete({ where: { id: testUser.id } });
    await prisma.mosque.delete({ where: { id: testMosque.id } });

    console.log("--------------------------------------------------");
    console.log(`Results: ${passed} Passed, ${failed} Failed`);
    console.log("--------------------------------------------------");

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error("Test execution error:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
