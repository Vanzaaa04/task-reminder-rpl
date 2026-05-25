# 📋 Task Reminder RPL

[![CI Pipeline](https://github.com/Vanzaaa04/task-reminder-rpl/actions/workflows/ci.yml/badge.svg)](https://github.com/Vanzaaa04/task-reminder-rpl/actions/workflows/ci.yml)
[![CD Pipeline](https://github.com/Vanzaaa04/task-reminder-rpl/actions/workflows/cd.yml/badge.svg)](https://github.com/Vanzaaa04/task-reminder-rpl/actions/workflows/cd.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)](https://nodejs.org)
[![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)](./Dockerfile)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

> **Rekayasa Perangkat Lunak — Studi Kasus Global Pay**  
> Implementasi pipeline CI/CD lengkap menggunakan GitHub Actions, Docker, dan Git Flow.  
> Terinspirasi dari transformasi digital Global Pay: dari deployment manual 2 mingguan → 85 deployment/minggu.

---

## 🏗️ Arsitektur Pipeline CI/CD

```
Developer → Push Code → GitHub
                          │
              ┌───────────▼───────────┐
              │      CI PIPELINE      │
              │  (Setiap push/PR)     │
              │                       │
              │  1. 🔍 Lint           │
              │  2. 🧪 Test + Coverage│
              │  3. 🔒 Security Gate  │
              │  4. 🐳 Docker Build   │
              └───────────┬───────────┘
                          │ (push ke staging/main)
              ┌───────────▼───────────┐
              │      CD PIPELINE      │
              │                       │
              │  ┌─────────────────┐  │
              │  │ 🚀 STAGING      │  │ ← Otomatis
              │  │  (auto deploy)  │  │
              │  └────────┬────────┘  │
              │           │           │
              │  ┌────────▼────────┐  │
              │  │ 🧑‍💼 UAT          │  │ ← Manual Gate (perlu approval)
              │  │ (manual gate)   │  │
              │  └────────┬────────┘  │
              │           │           │
              │  ┌────────▼────────┐  │
              │  │ 🏭 PRODUCTION   │  │ ← Otomatis setelah UAT disetujui
              │  │  (main only)    │  │
              │  └─────────────────┘  │
              └───────────────────────┘
```

---

## 🌿 Git Flow Strategy

```
main          ●────────────────────────────────●  (production-ready)
              │                                │
staging       ●──────────────────●─────────────●  (integration & UAT)
              │                  │
feature/...   ●──●──●            ●──●──●          (feature development)
```

| Branch | Tujuan | Deploy Target |
|--------|--------|---------------|
| `main` | Kode production-ready | Production (via UAT gate) |
| `staging` | Integrasi fitur, testing | Staging + UAT |
| `feature/*` | Pengembangan fitur baru | Hanya CI (tidak CD) |

### Alur Kerja Developer
```bash
# 1. Buat feature branch dari staging
git checkout staging
git checkout -b feature/tambah-notifikasi

# 2. Kerjakan fitur, commit
git add .
git commit -m "feat: tambah fitur notifikasi deadline"

# 3. Push → CI otomatis jalan (lint, test, security, docker build)
git push origin feature/tambah-notifikasi

# 4. Buat Pull Request ke staging → Review → Merge
# → CD jalan: auto deploy ke Staging → manual approval UAT → Production
```

---

## 🚀 Cara Menjalankan Lokal

### Prerequisites
- Node.js 20+
- Docker (opsional)

### Tanpa Docker
```bash
git clone https://github.com/Vanzaaa04/task-reminder-rpl.git
cd task-reminder-rpl
npm install
npm start
# → http://localhost:3000
```

### Dengan Docker
```bash
docker build --target production -t task-reminder-rpl .
docker run -p 3000:3000 task-reminder-rpl
# → http://localhost:3000
```

---

## 🧪 Testing

```bash
# Jalankan semua test
npm test

# Dengan coverage report
npm run test:ci

# Lint check
npm run lint
```

**Target coverage: ≥90%**

| Metric | Target | Status |
|--------|--------|--------|
| Lines | ≥90% | ✅ |
| Functions | ≥90% | ✅ |
| Branches | ≥80% | ✅ |
| Statements | ≥90% | ✅ |

---

## 📡 API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/health` | Health check |
| GET | `/` | API info |
| GET | `/tasks` | List semua task (filter: `?status=pending\|done`) |
| GET | `/tasks/stats` | Statistik task |
| GET | `/tasks/:id` | Detail task |
| POST | `/tasks` | Buat task baru |
| PATCH | `/tasks/:id` | Update task |
| PATCH | `/tasks/:id/complete` | Tandai selesai |
| DELETE | `/tasks/:id` | Hapus task |

### Contoh Request

```bash
# Buat task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Kerjakan tugas RPL", "dueDate": "2026-06-01"}'

# List semua task
curl http://localhost:3000/tasks

# Tandai selesai
curl -X PATCH http://localhost:3000/tasks/{id}/complete
```

---

## 🔒 Security Gate

Pipeline CI mencakup security gate otomatis:

1. **NPM Audit** — scan vulnerabilities di dependencies
   - Pipeline **gagal** jika ditemukan kerentanan `critical`
   - Warning untuk `high`, `moderate`, `low`
2. **Hardcoded Secrets Check** — scan pola credential di source code
3. **Non-root Docker** — container berjalan sebagai user non-root
4. **Multi-stage Build** — image produksi hanya berisi runtime, tanpa dev tools

---

## 🐳 Docker

Multi-stage Dockerfile:

| Stage | Tujuan |
|-------|--------|
| `deps` | Install production dependencies saja |
| `test` | Jalankan test (digunakan saat build CI) |
| `production` | Final image — minimal, non-root, dengan healthcheck |

```bash
# Build production image
docker build --target production -t task-reminder-rpl .

# Run dengan environment variable
docker run -p 3000:3000 -e NODE_ENV=production task-reminder-rpl
```

---

## 📊 DORA Metrics (Target)

| Metric | Before (Manual) | After (CI/CD) | Target |
|--------|----------------|---------------|--------|
| Deployment Frequency | 2x/bulan | 85x/minggu | Elite |
| Lead Time for Change | 2 minggu | 2 jam | Elite |
| Change Failure Rate | ~40% | <5% | Elite |
| MTTR | Tidak terukur | 30 menit | Elite |

---

## 📁 Struktur Proyek

```
task-reminder-rpl/
├── .github/
│   └── workflows/
│       ├── ci.yml          # CI: Lint → Test → Security → Docker Build
│       └── cd.yml          # CD: Staging → UAT (manual) → Production
├── src/
│   ├── app.js              # Entry point
│   ├── server.js           # Express app factory
│   ├── taskService.js      # Business logic (core)
│   └── routes/
│       └── tasks.js        # REST API routes
├── tests/
│   ├── taskService.test.js # Unit tests (≥90% coverage)
│   └── api.test.js         # Integration tests
├── Dockerfile              # Multi-stage containerization
├── .dockerignore
├── .eslintrc.json
├── .gitignore
├── package.json
└── README.md
```

---

## 👨‍💻 Dibuat untuk

**Mata Kuliah**: Rekayasa Perangkat Lunak  
**Studi Kasus**: Global Pay — CI/CD Transformation  
**Repository**: https://github.com/Vanzaaa04/task-reminder-rpl
