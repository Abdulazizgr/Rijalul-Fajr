# 🌙 Rijalul Fajr (ሪጃሉል ፈጅር / Rijaalul Fajrii)

> **Uniting Muslim communities in Fajr prayer congregation across Addis Ababa, Ethiopia.**

A modern, mobile-first Progressive Web Application (PWA) combining the friendly gamification, simplicity, and streak motivation of Duolingo with an elegant, modern Islamic visual identity.

---

## 🎨 Visual Identity & Design System
- **Deep Forest Green** (`#126B50`): Spiritual grounding & primary brand
- **Warm Gold** (`#D5AA55`): Streaks, badges, and milestones
- **Ivory Background** (`#F7F5EF`): Soft, high-readability daylight surface
- **Charcoal** (`#202C35`): Crisp typography
- **Duolingo-style Tactile 3D Buttons**: Engaging micro-interactions with haptic feel

---

## 🚀 Key Features

### 1. Duolingo-Style Fajr Streaks
- Authoritative daily streak tracking calculated on the server from congregation records.
- 7-day weekly history calendar.
- Flame animations and celebratory confetti upon hitting milestones.
- Retroactive audit recalculation for historical edits.

### 2. Streamlined Fajr Attendance Recording
- One-touch **Present** / **Absent** toggles designed for quick mobile use immediately after prayer.
- **Duplicate Prevention**: Guaranteed via composite database constraint `UNIQUE(member_id, campaign_date)`.
- **Mandatory Audit Trail**: Modifying a previously recorded attendance requires an audit reason stored in `attendance_audit_logs`.
- **Offline PWA Queue**: Record attendance in basements or offline; automatically synchronizes when connection is restored.

### 3. Role-Based Access Control (RBAC)
- **Super Admin**: Global oversight, register mosques across Addis Ababa subcities, review and approve mosque admin applications (strictly enforcing the **maximum 5 active admins per mosque** rule).
- **Mosque Admin**: Manage mosque teams, register community members, assign supervisors.
- **Team Admin / Supervisor**: Record daily Fajr attendance for assigned teams.
- **Member**: Track personal streaks, attendance calendar, unlocked badges, and leaderboards (members cannot edit attendance).

### 4. Fair-Play Multi-Tier Leaderboards
- **Personal Streaks**: Rank members by consecutive Fajr attendance.
- **Team Consistency**: Compare teams by participation rate and congregation consistency.
- **Mosque Dual Rankings**:
  - *Active Consistency Rate (%)*: Allows smaller neighborhood mosques (e.g., 30 members) to compete fairly with large central mosques.
  - *Community Size*: Total active community participants.

### 5. Multi-Language Support (i18n)
Full localization dictionaries for:
- **English** (`en`)
- **Amharic** (`am` - አማርኛ)
- **Afaan Oromoo** (`om`)

---

## 🧪 Demonstration Accounts

The platform includes seeded accounts for all roles with the password: `password123`

| Role | Name | Phone Number | Description |
|---|---|---|---|
| **Super Admin** | Ustaz Ahmed | `+251911000001` | Global mosque oversight & approval queue |
| **Mosque Admin** | Sheikh Ibrahim | `+251911000002` | Grand Anwar Mosque management |
| **Team Supervisor** | Bilal K. | `+251911000003` | Team Badr attendance recording |
| **Member** | Abdulmalik Z. | `+251911000004` | 12-day active Fajr streak |

*(The navigation bar includes a one-click demo role switcher for instant previewing during development)*

---

## 🛠️ Getting Started

### Prerequisites
- Node.js `v18+` or `v22+`
- `pnpm` (recommended) or `npm`

### Installation & Setup

1. **Clone and install dependencies:**
   ```bash
   git clone git@github.com:Abdulazizgr/Rijalul-Fajr.git
   cd Rijalul-Fajr
   pnpm install
   ```

2. **Setup environment & initialize database:**
   ```bash
   cp .env.example .env
   pnpm prisma db push
   pnpm dlx tsx prisma/seed.ts
   ```

3. **Run automated business logic tests:**
   ```bash
   pnpm dlx tsx scripts/test_business_rules.ts
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your mobile browser or emulator.

---

## 📱 PWA Installation
- Installable on Android devices and Chrome desktop.
- Manifest and Service Worker are configured with offline fallback support.

---

## 🏛️ Initial Geographic Scope
Addis Ababa, Ethiopia (all 11 sub-cities: Addis Ketema, Akaki Kality, Arada, Bole, Gullele, Kirkos, Kolfe Keranio, Lemi Kura, Lideta, Nifas Silk-Lafto, Yeka).
Timezone: `Africa/Addis_Ababa` (UTC+3).
