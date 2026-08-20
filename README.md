<div align="center">

# 🌅 Horizon Finance System

**A premium personal finance tracker — manage your cards, visualize spending, and stay in control.**

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div>

---

## ✨ Overview

**Horizon** is a full-stack personal finance application built with **Next.js 16 (App Router)**. It allows users to manage multiple banking cards, log income and expense transactions, and visualize their financial health through interactive SVG charts — all in a sleek, dark-themed UI.

> Built without a hosted database — Horizon uses a lightweight **JSON file-based storage** layer, making it completely zero-config to run locally.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🔐 **JWT Authentication** | Secure sign-up and login with bcrypt-hashed passwords and HttpOnly cookie sessions |
| 💳 **Multi-Card Management** | Add credit/debit cards with custom gradient designs and track real-time balances |
| 📊 **Income & Expense Tracking** | Log detailed transactions per card with categories, descriptions, and dates |
| 📈 **Interactive Analytics** | Custom SVG-based charts for spending by category and month-over-month comparisons |
| 💸 **Card-to-Card Transfers** | Move funds between your cards instantly |
| 🗄️ **Zero-Config Storage** | File-based JSON database — no PostgreSQL setup needed to get started |
| 🌗 **Dark UI** | Premium dark-mode interface with glassmorphism and smooth animations |

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Components)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS v4
- **Icons:** [Lucide React](https://lucide.dev/)
- **Auth:** JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`
- **Database:** File-based JSON (`data/sample-db.json`) — with an optional PostgreSQL (`pg`) adapter

---

## 📁 Project Structure

```
horizon/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing / marketing page
│   │   ├── login/                # Login page
│   │   ├── register/             # Registration page
│   │   ├── dashboard/            # Main authenticated dashboard
│   │   └── api/
│   │       ├── auth/             # /login, /register, /logout routes
│   │       ├── cards/            # CRUD for bank cards
│   │       ├── transactions/     # CRUD for transactions
│   │       └── transfers/        # Card-to-card transfers
│   ├── components/               # Reusable UI components
│   └── lib/
│       └── file-db.ts            # File-based JSON database adapter
├── data/
│   └── sample-db.json            # Local database (auto-created)
├── scripts/
│   └── db-setup.js               # Optional PostgreSQL setup script
├── .env.local.example            # Environment variable template
└── next.config.ts
```

---

## ⚡ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm, yarn, pnpm, or bun

### 1. Clone the repository

```bash
git clone https://github.com/your-username/horizon.git
cd horizon
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.local.example .env.local
```

Then edit `.env.local` with your values:

```env
# Only required if using PostgreSQL (optional)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/horizon

# Required — use a strong random string in production
JWT_SECRET=your_super_secret_key_here
```

> **Note:** The app uses a file-based database by default (`data/sample-db.json`). The `DATABASE_URL` is only needed if you switch to the PostgreSQL adapter.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Database Options

Horizon supports two storage modes:

### Option A — File-based (Default, Zero Config)

Data is stored in `data/sample-db.json`. Works out of the box with no additional setup.

### Option B — PostgreSQL

1. Ensure PostgreSQL is running and your `DATABASE_URL` is set in `.env.local`.
2. Run the setup script to create tables:

```bash
npm run db:setup
```

---

## 🔌 API Endpoints

All endpoints are under `/api/` and require a valid JWT cookie (except auth routes).

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create a new user account |
| `POST` | `/api/auth/login` | Sign in and receive a session cookie |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/cards` | List all cards for the current user |
| `POST` | `/api/cards` | Add a new card |
| `GET` | `/api/transactions` | List transactions (supports filters) |
| `POST` | `/api/transactions` | Log a new transaction |
| `DELETE` | `/api/transactions/[id]` | Delete a transaction |
| `POST` | `/api/transfers` | Transfer funds between cards |

---

## 📜 Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `npm run dev` | Start the local dev server at port 3000 |
| Build | `npm run build` | Build the production bundle |
| Start | `npm run start` | Run the production build |
| Lint | `npm run lint` | Run ESLint |
| DB Setup | `npm run db:setup` | Initialize PostgreSQL tables (optional) |

---

## 🔒 Security Notes

- Passwords are hashed using **bcryptjs** before storage — plain-text passwords are never saved.
- Sessions are stored in **HttpOnly cookies**, protecting against XSS attacks.
- JWT tokens are signed with `JWT_SECRET` — use a strong, random value in production.
- The `data/sample-db.json` file contains user data — ensure it is listed in `.gitignore` before pushing to a public repository.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  Made with ❤️ &nbsp;·&nbsp; © 2026 Horizon Finance System
</div>
