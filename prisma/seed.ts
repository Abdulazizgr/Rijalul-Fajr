import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Rijalul Fajr database...");

  // 1. Campaign Settings
  const settings = [
    { key: "CAMPAIGN_NAME", value: "Rijalul Fajr - Addis Ababa", description: "Official campaign title" },
    { key: "TIMEZONE", value: "Africa/Addis_Ababa", description: "Authoritative campaign timezone" },
    { key: "DEFAULT_CUTOFF_TIME", value: "09:00", description: "Daily Fajr attendance deadline" },
    { key: "ALLOW_TEAM_ADMIN_REGISTER", value: "true", description: "Allow team admins to register members" },
  ];

  for (const s of settings) {
    await prisma.campaignSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s,
    });
  }

  // 2. Achievements
  const achievements = [
    {
      code: "FIRST_FAJR",
      titleEn: "First Fajr",
      titleAm: "የመጀመሪያው ፈጅር",
      titleOm: "Fajrii Jalqabaa",
      descriptionEn: "Recorded your first congregation Fajr prayer in the campaign.",
      descriptionAm: "በዘመቻው ውስጥ የመጀመሪያውን የፈጅር ሶላት በጀመዓ ተሳትፈዋል።",
      descriptionOm: "Duula kana keessatti salaata fajrii jalqabaa jama'aan hirmaatte.",
      category: "PERSONAL",
      threshold: 1,
      iconName: "Sun",
      badgeColor: "#126B50",
    },
    {
      code: "STREAK_7",
      titleEn: "7-Day Fajr Warrior",
      titleAm: "የ7 ቀናት የፈጅር ጀግና",
      titleOm: "Goota Fajrii Guyyaa 7",
      descriptionEn: "Maintained a consecutive 7-day Fajr attendance streak.",
      descriptionAm: "ለተከታታይ 7 ቀናት በፈጅር ሶላት ጀመዓ ላይ ጸንተዋል።",
      descriptionOm: "Guyyoota 7 walitti aansee salaata fajrii jama'aan hirmaatte.",
      category: "PERSONAL",
      threshold: 7,
      iconName: "Flame",
      badgeColor: "#D5AA55",
    },
    {
      code: "STREAK_14",
      titleEn: "Fortnight of Fajr",
      titleAm: "የሁለት ሳምንት ጽናት",
      titleOm: "Cimina Torbee Lamaa",
      descriptionEn: "14 consecutive days of standing in Fajr congregation.",
      descriptionAm: "ለ14 ተከታታይ ቀናት በፈጅር ጀመዓ ላይ ጸንተዋል።",
      descriptionOm: "Guyyoota 14 walitti aansuun fajrii jama'aan salaatte.",
      category: "PERSONAL",
      threshold: 14,
      iconName: "Award",
      badgeColor: "#D5AA55",
    },
    {
      code: "STREAK_30",
      titleEn: "Fajr Champion (30 Days)",
      titleAm: "የ30 ቀናት የፈጅር ሻምፒዮን",
      titleOm: "Shaampiyoonaa Fajrii Guyyaa 30",
      descriptionEn: "A full month of unbroken Fajr congregation attendance.",
      descriptionAm: "ሙሉ አንድ ወር ያለምንም ማቋረጥ በፈጅር ጀመዓ ተገኝተዋል።",
      descriptionOm: "Ji'a guutuu osoo hin kutin fajrii jama'aan salaatte.",
      category: "PERSONAL",
      threshold: 30,
      iconName: "Crown",
      badgeColor: "#126B50",
    },
    {
      code: "TEAM_10_MEMBERS",
      titleEn: "Growing Brotherhood",
      titleAm: "እያደገ ያለ ወንድማማችነት",
      titleOm: "Obbolummaa Guddataa Jiru",
      descriptionEn: "Team reached 10 active community members.",
      descriptionAm: "ቡድኑ 10 ንቁ አባላትን አፍርቷል።",
      descriptionOm: "Gareen miseensota dammaqoo 10 qaqqabeera.",
      category: "TEAM",
      threshold: 10,
      iconName: "Users",
      badgeColor: "#126B50",
    },
    {
      code: "MOSQUE_50_MEMBERS",
      titleEn: "Vibrant Sanctuary",
      titleAm: "ደማቅ መስጊድ",
      titleOm: "Masjiida Dammaqaa",
      descriptionEn: "Mosque reached 50 registered Fajr participants.",
      descriptionAm: "መስጊዱ 50 የተመዘገቡ የፈጅር ተሳታፊዎችን ደርሷል።",
      descriptionOm: "Masjiidni hirmaattota fajrii galmaa'an 50 qaqqabeera.",
      category: "MOSQUE",
      threshold: 50,
      iconName: "Building",
      badgeColor: "#D5AA55",
    },
  ];

  for (const a of achievements) {
    await prisma.achievement.upsert({
      where: { code: a.code },
      update: a,
      create: a,
    });
  }

  // 3. Mosques in Addis Ababa
  const pwdHash = await bcrypt.hash("password123", 10);

  const anwar = await prisma.mosque.upsert({
    where: { id: "mosque-anwar-addis" },
    update: {},
    create: {
      id: "mosque-anwar-addis",
      name: "Grand Anwar Mosque",
      subcity: "Addis Ketema",
      woreda: "Woreda 01",
      address: "Mercato, Central Addis Ababa",
      phone: "+251112750000",
      email: "anwar@rijalulfajr.et",
      maxAdmins: 5,
      attendanceCutoffTime: "08:30",
    },
  });

  const nur = await prisma.mosque.upsert({
    where: { id: "mosque-nur-kirkos" },
    update: {},
    create: {
      id: "mosque-nur-kirkos",
      name: "Nur Mosque",
      subcity: "Kirkos",
      woreda: "Woreda 04",
      address: "Kazanchis, Near ECA",
      phone: "+251115510000",
      email: "nur@rijalulfajr.et",
      maxAdmins: 5,
      attendanceCutoffTime: "08:30",
    },
  });

  const badir = await prisma.mosque.upsert({
    where: { id: "mosque-badir-bole" },
    update: {},
    create: {
      id: "mosque-badir-bole",
      name: "Al-Badir Mosque",
      subcity: "Bole",
      woreda: "Woreda 03",
      address: "Bole Medhanialem area",
      phone: "+251116620000",
      email: "badir@rijalulfajr.et",
      maxAdmins: 5,
      attendanceCutoffTime: "08:30",
    },
  });

  // 4. Demonstration Users for each role
  // Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { phone: "+251911000001" },
    update: {},
    create: {
      phone: "+251911000001",
      email: "superadmin@rijalulfajr.et",
      passwordHash: pwdHash,
      displayName: "Ustaz Ahmed",
      fullName: "Ahmed Mohammed Nur",
      role: "SUPER_ADMIN",
    },
  });

  // Mosque Admin for Anwar Mosque
  const anwarAdmin = await prisma.user.upsert({
    where: { phone: "+251911000002" },
    update: {},
    create: {
      phone: "+251911000002",
      email: "admin.anwar@rijalulfajr.et",
      passwordHash: pwdHash,
      displayName: "Sheikh Ibrahim",
      fullName: "Ibrahim Kemal",
      role: "MOSQUE_ADMIN",
      mosqueId: anwar.id,
    },
  });

  await prisma.mosqueAdmin.upsert({
    where: {
      mosqueId_userId: {
        mosqueId: anwar.id,
        userId: anwarAdmin.id,
      },
    },
    update: {},
    create: {
      mosqueId: anwar.id,
      userId: anwarAdmin.id,
    },
  });

  // 5. Teams for Anwar Mosque
  const teamBadr = await prisma.team.upsert({
    where: { id: "team-badr-anwar" },
    update: {},
    create: {
      id: "team-badr-anwar",
      mosqueId: anwar.id,
      name: "Team Badr",
      description: "Youth Fajr squad for Mercato Block A",
      createdBy: anwarAdmin.id,
    },
  });

  const teamUhud = await prisma.team.upsert({
    where: { id: "team-uhud-anwar" },
    update: {},
    create: {
      id: "team-uhud-anwar",
      mosqueId: anwar.id,
      name: "Team Uhud",
      description: "Elders & Neighborhood Brotherhood",
      createdBy: anwarAdmin.id,
    },
  });

  // Team Admin / Supervisor
  const teamSupervisor = await prisma.user.upsert({
    where: { phone: "+251911000003" },
    update: {},
    create: {
      phone: "+251911000003",
      email: "supervisor.badr@rijalulfajr.et",
      passwordHash: pwdHash,
      displayName: "Bilal K.",
      fullName: "Bilal Kedir",
      role: "TEAM_ADMIN",
      mosqueId: anwar.id,
      teamId: teamBadr.id,
    },
  });

  await prisma.teamAdmin.upsert({
    where: {
      teamId_userId: {
        teamId: teamBadr.id,
        userId: teamSupervisor.id,
      },
    },
    update: {},
    create: {
      teamId: teamBadr.id,
      userId: teamSupervisor.id,
    },
  });

  // 6. Members
  const sampleMembers = [
    { phone: "+251911000004", displayName: "Abdulmalik Z.", fullName: "Abdulmalik Zakir", streak: 12, longest: 14, totalAttended: 19 },
    { phone: "+251911000005", displayName: "Hamza T.", fullName: "Hamza Tarek", streak: 7, longest: 10, totalAttended: 15 },
    { phone: "+251911000006", displayName: "Mustafa S.", fullName: "Mustafa Seid", streak: 4, longest: 8, totalAttended: 12 },
    { phone: "+251911000007", displayName: "Yasin M.", fullName: "Yasin Mukhtar", streak: 21, longest: 21, totalAttended: 25 },
    { phone: "+251911000008", displayName: "Dawud A.", fullName: "Dawud Ali", streak: 0, longest: 5, totalAttended: 9 },
  ];

  for (const m of sampleMembers) {
    const user = await prisma.user.upsert({
      where: { phone: m.phone },
      update: {},
      create: {
        phone: m.phone,
        passwordHash: pwdHash,
        displayName: m.displayName,
        fullName: m.fullName,
        role: "MEMBER",
        mosqueId: anwar.id,
        teamId: teamBadr.id,
      },
    });

    await prisma.streak.upsert({
      where: { userId: user.id },
      update: {
        currentStreak: m.streak,
        longestStreak: m.longest,
        totalDaysAttended: m.totalAttended,
        totalDaysEligible: 25,
        lastAttendanceDate: "2026-11-26",
      },
      create: {
        userId: user.id,
        currentStreak: m.streak,
        longestStreak: m.longest,
        totalDaysAttended: m.totalAttended,
        totalDaysEligible: 25,
        lastAttendanceDate: "2026-11-26",
      },
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
