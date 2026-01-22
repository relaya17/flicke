# 🎬 Flicke - פלטפורמת וידאו בטוחה

פלטפורמת וידאו קצר (Short-form video) חברתית, שנועדה להוות חלופה בטוחה, מוסרית וקהילתית לטיקטוק.

## ✨ מאפיינים עיקריים

- **🛡️ בטיחות מובנית** - כל תוכן עובר בדיקה לפני פרסום
- **💚 מרחב בטוח (SafeSpace)** - גישה מהירה לקווי עזרה ותמיכה נפשית
- **⏰ צפייה מודעת** - מעקב זמן צפייה ותזכורות הפסקה
- **💜 קהילה חיובית** - "פרגון" במקום לייק
- **🔒 No `any` Types** - TypeScript strict mode בכל הפרויקט

## 📂 מבנה הפרויקט

```
flicke-project/
├── apps/
│   ├── server/       # Fastify + Prisma (Backend)
│   ├── mobile/       # React Native Expo (Frontend)
│   └── web/          # Next.js + React 19 (Shop & Admin)
├── packages/
│   └── shared-types/ # TypeScript Types משותפים
└── package.json      # Monorepo configuration
```

## 🛠️ דרישות מקדימות

- Node.js 20+
- pnpm 9+

## 🚀 התקנה והרצה

### 1. התקנת Dependencies

```bash
pnpm install
```

### 2. סנכרון מסד נתונים

```bash
cd apps/server
npx prisma generate
npx prisma migrate dev --name init
```

### 3. הרצת הפרויקט

הרצה של כל האפליקציות במקביל:

```bash
pnpm run dev
```

או הרצה בנפרד:

```bash
# Server (פורט 7607)
cd apps/server && pnpm run dev

# Mobile (Expo)
cd apps/mobile && pnpm run dev

# Web (פורט 3000)
cd apps/web && pnpm run dev
```

## 📊 API Endpoints

### Auth
- `POST /api/auth/register` - הרשמה
- `POST /api/auth/login` - התחברות
- `POST /api/auth/refresh` - רענון טוקן
- `POST /api/auth/logout` - התנתקות

### Flicks
- `GET /api/flicks/feed` - פיד סרטונים
- `GET /api/flicks/:id` - סרטון בודד
- `POST /api/flicks` - יצירת סרטון חדש
- `POST /api/flicks/:id/appreciate` - פרגון
- `DELETE /api/flicks/:id/appreciate` - הסרת פרגון

### Reports
- `POST /api/reports` - דיווח על תוכן
- `GET /api/reports/my` - הדיווחים שלי

### Wellbeing
- `GET /api/wellbeing/settings` - הגדרות רווחה
- `PATCH /api/wellbeing/settings` - עדכון הגדרות
- `GET /api/wellbeing/safespace` - משאבי עזרה

### Admin
- `GET /api/admin/stats` - סטטיסטיקות
- `GET /api/admin/moderation` - תור מודרציה
- `PATCH /api/admin/reports/:id` - טיפול בדיווח
- `PATCH /api/admin/flicks/:id/moderate` - אישור/דחיית סרטון

## 🔐 משתני סביבה

### Server (`apps/server/.env`)

```env
PORT=7607
HOST=0.0.0.0
NODE_ENV=development
DATABASE_URL="file:./prisma/dev.db"
JWT_ACCESS_SECRET=your-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
```

### Mobile (`apps/mobile/.env`)

```env
EXPO_PUBLIC_API_URL=http://localhost:7607/api
```

## 📱 אפליקציית המובייל

### מסכים עיקריים
- **Home Feed** - פיד וידאו בסגנון TikTok
- **Discover** - גילוי לפי קטגוריות
- **Create** - יצירת תוכן חדש
- **Inbox** - הודעות והתראות
- **Profile** - פרופיל משתמש

### קומפוננטות מיוחדות
- **SafeSpaceButton** - כפתור הלב הירוק הצף
- **WellbeingBar** - סרגל צפייה מודעת
- **FlickCard** - כרטיס וידאו full-screen

## 🌐 אפליקציית הווב

### דפים
- **/** - דף הבית
- **/shop** - חנות
- **/admin** - דאשבורד ניהול

## 🧪 בדיקת טיפוסים

```bash
pnpm run type-check
```

## 📝 לינטינג

```bash
pnpm run lint
```

## 🔧 פיתוח

### הוספת Migration חדש

```bash
cd apps/server
npx prisma migrate dev --name your_migration_name
```

### צפייה ב-Database

```bash
cd apps/server
npx prisma studio
```

## 🤝 תרומה לפרויקט

1. Fork את ה-Repository
2. צור branch חדש (`git checkout -b feature/amazing-feature`)
3. Commit את השינויים (`git commit -m 'Add amazing feature'`)
4. Push ל-branch (`git push origin feature/amazing-feature`)
5. פתח Pull Request

## 📄 רישיון

MIT License - ראה קובץ LICENSE לפרטים.

---

💜 נבנה עם אהבה ודאגה לבטיחות הקהילה
