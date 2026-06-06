# 📊 Report Card Generator For ClassKeeper

> 成绩单生成器 — 生成适配班级小管家导入格式的 Excel 成绩单

A modern web application for generating Excel grade reports compatible with **ClassKeeper (班级小管家)**. Teachers can register accounts, manage classes, record scores, and export beautifully formatted `.xlsx` files with automatic ranking — all with a polished UI and silky-smooth animations.

---

## ✨ Features

- 🔐 **Multi-Teacher Accounts** — Register and login with bcrypt-hashed passwords + JWT authentication
- 📝 **Grade Report Wizard** — 4-step guided process: Class Info → Subjects → Scores → Preview & Export
- 🎓 **Full Subject Coverage** — 12 elementary + 15 middle school subjects pre-configured
- 🏆 **Automatic Ranking** — Dual ranking modes (dense / competition), per-subject and total rankings
- 🏫 **Class Management** — Create classes, manage student rosters, load directly into reports
- 📈 **Student Analytics** — Per-student performance analysis with exam history and trend visualization
- 📥 **Excel Export** — Generates `.xlsx` files fully compatible with ClassKeeper's import format
- 🕐 **History** — Search, filter, view, edit, re-download all past reports
- 🎨 **Premium UI** — ClassKeeper-inspired blue/white design, Framer Motion animations on every interaction
- 💾 **Local Storage** — SQLite database, zero external dependencies, runs entirely on your machine

---

## 📸 Screenshots

| Dashboard | Report Wizard | Student Analytics |
|:---:|:---:|:---:|
| *Statistics & quick actions* | *4-step guided flow* | *Per-student exam history* |

> Screenshots coming soon — check back or submit your own!

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/Report-Card-Generator-For-ClassKeeper.git
cd Report-Card-Generator-For-ClassKeeper/grade-report

# Install dependencies
npm install

# Build production
npm run build

# Start the server
npm start
```

The app will be available at **http://localhost:3000**.

> **Note:** Use the production build (`npm run build` + `npm start`) for the best experience. The dev server (`npm run dev`) uses Turbopack which may have compatibility issues with the native better-sqlite3 module.

### Development

```bash
npm run dev    # Start dev server (may require Webpack mode)
npm run build  # Production build
npm run lint   # Lint code
```

---

## 📋 Excel Format

The generated Excel file follows the ClassKeeper (班级小管家) import format:

```
| 学号 | 姓名 | 语文 | 数学 | 英语 | 总分 | 排名 |
|------|------|------|------|------|------|------|
| 1    | 张三 | 120  | 120  | 120  | 360  | 1    |
| 2    | 李四 | 119  | 119  | 119  | 357  | 2    |
```

- **学号** and **姓名** columns are dynamic — if both are provided, both are included
- **排名** column supports two modes: dense ranking (1,1,2,2,3) and competition ranking (1,1,3,3,5)

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Icons | Lucide Icons |
| Animation | Framer Motion |
| Database | SQLite (better-sqlite3) |
| Auth | bcryptjs + jose (JWT) |
| Excel | SheetJS (xlsx) |
| Forms | react-hook-form + zod |

---

## 📁 Project Structure

```
grade-report/
├── app/
│   ├── (main)/           # Protected routes (dashboard, classes, etc.)
│   ├── api/              # API endpoints (auth, reports, classes, rosters)
│   ├── register/         # Registration page
│   ├── layout.tsx        # Root layout with auth & tooltip providers
│   └── page.tsx          # Login page
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── auth/             # Login/Register forms, AuthGuard
│   └── layout/           # AppLayout, Sidebar
├── hooks/                # useAuth, useApi
├── lib/                  # Core logic (db, auth, excel, reports, classes, ranking)
├── data/                 # Subject presets
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT-based authentication with configurable expiration (24h / 7 days)
- User data isolated per account
- No external network calls — all data stays on your machine

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👥 Credits

- **YCLuran 工作室** · Adver_Lina
- Server provided by **Adver_Yaling**

---

<p align="center">Made with ❤️ for teachers everywhere</p>
