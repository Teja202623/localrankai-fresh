# System Requirements & Dependencies

**Project:** LocalRankAI - CRM & Local SEO Ranking Platform
**Last Updated:** 2025-11-17
**Status:** Production Ready

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Development Environment](#development-environment)
3. [Production Environment](#production-environment)
4. [Frontend Dependencies](#frontend-dependencies)
5. [Backend Dependencies](#backend-dependencies)
6. [DevDependencies](#devdependencies)
7. [Peer Dependencies](#peer-dependencies)
8. [Optional Dependencies](#optional-dependencies)
9. [Compatibility Matrix](#compatibility-matrix)
10. [Installation Guide](#installation-guide)
11. [Dependency Management](#dependency-management)
12. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements

#### Development Machine

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **OS** | macOS 10.14+, Windows 10, Linux (Ubuntu 18.04+) | macOS 12+, Windows 11, Ubuntu 22.04+ |
| **RAM** | 4 GB | 8 GB or more |
| **Disk Space** | 2 GB free | 5 GB free |
| **Processor** | Intel i5 or equivalent | Intel i7+ or M1/M2 Mac |
| **Node.js** | 18.0.0+ | 20.x LTS |
| **npm** | 9.0.0+ | 10.x+ |
| **Git** | 2.30+ | Latest |

#### Production Server

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **OS** | Ubuntu 20.04 LTS | Ubuntu 22.04 LTS |
| **RAM** | 2 GB | 4 GB or more |
| **Disk Space** | 5 GB | 20 GB+ (for logs and backups) |
| **CPU Cores** | 1 core | 2+ cores |
| **Node.js** | 18.x | 20.x LTS |
| **Database** | PostgreSQL 12 | PostgreSQL 15+ |
| **Web Server** | Nginx or Apache | Nginx (recommended) |

### Browser Support

#### Supported Browsers

| Browser | Desktop | Mobile |
|---------|---------|--------|
| **Chrome** | 90+ | 90+ |
| **Firefox** | 88+ | 88+ |
| **Safari** | 14+ | 14+ |
| **Edge** | 90+ | N/A |

#### Not Supported

- Internet Explorer (all versions)
- Opera (use Chromium core alternative)
- Very old mobile browsers

### Required Services

- **DataForSEO API**: For ranking data (requires credentials)
- **SMTP Server**: For email functionality (optional, for future)
- **Google Places API**: For business location data (future integration)

---

## Development Environment

### Operating System

#### macOS

```bash
# Check macOS version
sw_vers

# Minimum: macOS 10.14 Mojave
# Recommended: macOS 12 Monterey or newer
```

#### Windows

- Use Windows 10 (build 18362) or Windows 11
- Install Git Bash or Windows Subsystem for Linux (WSL 2) for better compatibility
- Use VS Code as IDE (better npm support)

#### Linux

```bash
# Ubuntu 18.04+
sudo apt-get update
sudo apt-get install build-essential

# Ubuntu 22.04+ (recommended)
sudo apt-get install build-essential curl wget
```

### Node.js

#### Installation

**macOS (using Homebrew):**

```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js 20 LTS
brew install node@20

# Link Node.js
brew link node@20

# Verify installation
node --version  # v20.x.x
npm --version   # 10.x.x
```

**Windows (using Installer):**

1. Download from https://nodejs.org/
2. Install Node.js 20 LTS
3. Verify in Command Prompt: `node --version`

**Linux (using NodeSource):**

```bash
# Ubuntu 22.04
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

#### Version Verification

```bash
# Check current versions
node --version     # Should be v18.0.0+
npm --version      # Should be 9.0.0+
npx --version      # Should be included with npm

# Check Node.js location
which node         # /usr/local/bin/node
which npm          # /usr/local/bin/npm
```

### Package Manager

#### npm

```bash
# Update npm to latest
npm install -g npm@latest

# Install monorepo dependencies
npm install

# Install specific workspace
npm install --workspace=frontend
npm install --workspace=backend
```

#### Alternative: pnpm

For faster dependency resolution (optional):

```bash
# Install pnpm globally
npm install -g pnpm

# Install dependencies
pnpm install

# Run commands
pnpm dev
```

### Git

```bash
# Install Git
# macOS: brew install git
# Windows: Download from https://git-scm.com/
# Linux: sudo apt-get install git

# Verify
git --version  # git version 2.30+

# Configure
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

### Code Editor (Recommended)

#### VS Code

```bash
# Install VS Code
# Download from https://code.visualstudio.com/

# Recommended Extensions:
# - ES7+ React/Redux/React-Native snippets
# - ESLint
# - Prettier - Code formatter
# - TypeScript Vue Plugin (Volar)
# - Tailwind CSS IntelliSense
# - REST Client
```

#### WebStorm

- Full IDE for web development
- Built-in terminal and debugging
- Better TypeScript support

---

## Production Environment

### Server Setup

#### Ubuntu 22.04 LTS

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib

# Install Nginx
sudo apt-get install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2

# Create application user
sudo useradd -m -s /bin/bash localrankai
```

### Database Setup

#### PostgreSQL Installation

```bash
# macOS
brew install postgresql
brew services start postgresql

# Linux
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql

# Verify
psql --version
```

#### Database Creation

```bash
# Create database
sudo -u postgres createdb localrankai

# Create user
sudo -u postgres createuser localrankai_user

# Set password
sudo -u postgres psql -c "ALTER USER localrankai_user WITH PASSWORD 'secure_password';"

# Grant privileges
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE localrankai TO localrankai_user;"
```

#### Prisma Database Setup

```bash
# Set connection string
export DATABASE_URL="postgresql://localrankai_user:password@localhost:5432/localrankai"

# Run migrations
npx prisma migrate deploy

# Verify
npx prisma db execute --stdin < check.sql
```

---

## Frontend Dependencies

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | 18.3.1 | UI framework |
| `react-dom` | 18.3.1 | React DOM renderer |
| `@vitejs/plugin-react` | 4.3.1 | Vite React plugin |
| `@tanstack/react-query` | 5.90.7 | Server state management |
| `axios` | 1.13.2 | HTTP client |
| `tailwindcss` | 3.4.18 | CSS framework |
| `@shopify/polaris` | 13.9.5 | UI component library |
| `leaflet` | 1.9.4 | Map library |
| `react-leaflet` | 4.2.1 | React Leaflet bindings |

### Dependency Details

#### React (18.3.1)

```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1"
}
```

- **Why:** Modern React with hooks, concurrent features
- **Alternatives:** Vue.js, Svelte
- **Breaking changes:** Requires Node 14+

#### TanStack React Query (5.90.7)

```json
{
  "@tanstack/react-query": "^5.90.7"
}
```

- **Why:** Server state management with caching and sync
- **Features:** Automatic caching, refetching, synchronization
- **Alternatives:** Redux, Zustand, Jotai

#### Axios (1.13.2)

```json
{
  "axios": "^1.13.2"
}
```

- **Why:** HTTP client with interceptors and promise support
- **Features:** Request/response interceptors, timeout, cancel
- **Alternatives:** Fetch API, React Query built-in

#### Tailwind CSS (3.4.18)

```json
{
  "tailwindcss": "^3.4.18",
  "postcss": "^8.4.38",
  "autoprefixer": "^10.4.18"
}
```

- **Why:** Utility-first CSS with excellent DX
- **Features:** Responsive design, dark mode, customization
- **Build size:** ~10KB minified and gzipped

#### Shopify Polaris (13.9.5)

```json
{
  "@shopify/polaris": "^13.9.5"
}
```

- **Why:** Battle-tested component library from Shopify
- **Features:** Accessible, beautiful, well-documented
- **Components:** Buttons, modals, forms, tables, etc.

#### Leaflet & React Leaflet (1.9.4 & 4.2.1)

```json
{
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1"
}
```

- **Why:** Popular open-source mapping library
- **Features:** Map tiles, markers, popups, drawing
- **Size:** ~40KB for Leaflet + ~5KB for React bindings

---

## Backend Dependencies

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `express` | 4.18.2 | Web framework |
| `prisma` | 6.19.0 | Database ORM |
| `@prisma/client` | 6.19.0 | Prisma client |
| `axios` | 1.6.2 | HTTP client |
| `cors` | 2.8.5 | CORS middleware |
| `dotenv` | 16.3.1 | Environment variables |
| `typescript` | 5.3.3 | TypeScript compiler |
| `tsx` | 4.7.0 | TypeScript executor |

### Dependency Details

#### Express (4.18.2)

```json
{
  "express": "^4.18.2"
}
```

- **Why:** Minimal and flexible web framework
- **Features:** Routing, middleware, error handling
- **Alternatives:** Fastify, Koa, NestJS

#### Prisma (6.19.0)

```json
{
  "prisma": "^6.19.0",
  "@prisma/client": "^6.19.0"
}
```

- **Why:** Type-safe ORM with excellent DX
- **Features:** Auto-generated types, migrations, queries
- **Databases:** PostgreSQL, MySQL, SQLite, MongoDB
- **Alternatives:** TypeORM, Sequelize, Drizzle

#### CORS (2.8.5)

```json
{
  "cors": "^2.8.5"
}
```

- **Why:** Enable cross-origin requests from frontend
- **Configuration:** Frontend URL configured in backend
- **Security:** Only allow specific origins

#### TypeScript (5.3.3)

```json
{
  "typescript": "^5.3.3"
}
```

- **Why:** Type safety and better IDE support
- **Features:** Strict mode, generics, decorators
- **Compilation:** TypeScript → JavaScript

---

## DevDependencies

### Frontend DevDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `typescript` | 5.9.3 | Type checking |
| `vite` | 7.1.7 | Build tool |
| `vitest` | 2.1.3 | Unit testing |
| `@vitest/ui` | 2.1.3 | Test UI |
| `@testing-library/react` | 16.0.0 | Component testing |
| `@testing-library/jest-dom` | 6.1.5 | DOM matchers |
| `cypress` | 14.0.0 | E2E testing |
| `eslint` | 9.36.0 | Linting |
| `prettier` | 3.1.0 | Code formatting |

### Backend DevDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `typescript` | 5.3.3 | Type checking |
| `tsx` | 4.7.0 | Run TypeScript |
| `vitest` | 2.1.3 | Unit testing |
| `supertest` | 6.3.4 | API testing |
| `@types/node` | 20.10.2 | Node.js types |
| `@types/express` | 4.17.21 | Express types |

### Testing Tools

#### Vitest (2.1.3)

```json
{
  "vitest": "^2.1.3",
  "@vitest/ui": "^2.1.3",
  "@vitest/coverage-v8": "^2.1.3"
}
```

- **Why:** Fast unit testing framework (Vite native)
- **Features:** HMR, coverage, UI, parallel execution
- **Configuration:** `vitest.config.ts`

#### Cypress (14.0.0)

```json
{
  "cypress": "^14.0.0"
}
```

- **Why:** User-centric E2E testing
- **Features:** Visual debugging, video recording, CI/CD
- **Configuration:** `cypress.config.ts`

#### React Testing Library (16.0.0)

```json
{
  "@testing-library/react": "^16.0.0",
  "@testing-library/jest-dom": "^6.1.5"
}
```

- **Why:** Test components as users interact with them
- **Features:** Query utilities, user events, accessibility
- **Best practice:** Avoid testing implementation details

#### Supertest (6.3.4)

```json
{
  "supertest": "^6.3.4"
}
```

- **Why:** Test HTTP endpoints
- **Features:** Fluent API, assertions, cookie handling
- **Usage:** Combined with Vitest for API testing

### Code Quality Tools

#### ESLint (9.36.0)

```json
{
  "eslint": "^9.36.0",
  "eslint-plugin-react": "^7.33.2",
  "eslint-plugin-react-hooks": "^4.6.0"
}
```

- **Configuration:** `.eslintrc.json`
- **Rules:** Catches errors and enforces style
- **Integration:** Run before commit with husky

#### Prettier (3.1.0)

```json
{
  "prettier": "^3.1.0"
}
```

- **Configuration:** `.prettierrc`
- **Features:** Automatic code formatting
- **Integration:** Pre-commit hook

---

## Peer Dependencies

Some packages require peer dependencies. These are already installed but listed for reference:

### Frontend

```json
{
  "react": ">=18.0.0",
  "react-dom": ">=18.0.0"
}
```

### None Currently Required in Backend

---

## Optional Dependencies

### For Enhanced Development

#### Husky (Git Hooks)

```bash
npm install husky --save-dev
npx husky install
```

Automatically run linting and tests before commit:

```bash
# pre-commit hook
npm run lint

# commit-msg hook
# Validate commit message format
```

#### Docker (For Containerization)

```bash
# Install Docker
# macOS: brew install docker
# Windows: Download Docker Desktop
# Linux: sudo apt-get install docker.io

# Verify
docker --version
docker-compose --version
```

**Benefits:**
- Consistent environment across machines
- Easy deployment
- Isolation from system dependencies

#### Redis (For Caching)

```bash
# Install Redis (optional, for production)
brew install redis
redis-server

# Or Docker
docker run -d -p 6379:6379 redis:latest
```

**Use cases:**
- Cache API responses
- Rate limiting
- Session management

#### Sentry (Error Tracking)

```bash
npm install @sentry/react @sentry/node
```

**Features:**
- Real-time error monitoring
- Performance tracking
- Release tracking

---

## Compatibility Matrix

### Node.js & npm Compatibility

| Node.js | npm | Supported | Notes |
|---------|-----|-----------|-------|
| 18.x | 9.x | ✅ Yes | Minimum recommended |
| 20.x LTS | 10.x | ✅ **Recommended** | Current LTS |
| 22.x | 10.x | ✅ Yes | Latest |
| 16.x | 8.x | ⚠️ Legacy | Not recommended |
| 14.x | 6.x | ❌ No | Not supported |

### React Version Compatibility

| React | Status | Notes |
|-------|--------|-------|
| 18.2+ | ✅ Recommended | Uses latest hooks |
| 18.0-18.1 | ✅ Supported | Older 18.x versions |
| 17.x | ❌ Incompatible | Missing features |
| 16.x | ❌ Incompatible | Old version |

### Vite Compatibility

| Vite | React | TypeScript | Notes |
|------|-------|-----------|-------|
| 7.x | 18+ | 5+ | ✅ Current |
| 6.x | 18+ | 4.8+ | ⚠️ Older |
| 5.x | 18+ | 4.5+ | ⚠️ Legacy |

### Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| React 18 | 91+ | 87+ | 15+ | 91+ |
| ES2020 | 80+ | 74+ | 14+ | 80+ |
| CSS Grid | 57+ | 52+ | 10.1+ | 16+ |
| Flexbox | 21+ | 18+ | 6.1+ | 11+ |

---

## Installation Guide

### Step-by-Step Setup

#### 1. Prerequisites Check

```bash
# Check Node.js version
node --version  # Should be v18.0.0+

# Check npm version
npm --version   # Should be 9.0.0+

# Check Git
git --version
```

#### 2. Clone Repository

```bash
git clone https://github.com/your-org/localrankai-fresh.git
cd localrankai-fresh
```

#### 3. Install Dependencies

```bash
# Install all dependencies (root + workspaces)
npm install

# Or install workspace-specific dependencies
npm install --workspace=frontend
npm install --workspace=backend
```

#### 4. Setup Environment Files

```bash
# Create frontend environment file
echo "VITE_API_BASE_URL=http://localhost:3001" > frontend/.env.local

# Create backend environment file
echo "DATABASE_URL=file:./dev.db" > backend/.env.local
echo "PORT=3001" >> backend/.env.local
```

#### 5. Initialize Database

```bash
# Run Prisma migrations
cd backend
npx prisma migrate dev --name init

# Seed database (optional)
npx prisma db seed
```

#### 6. Start Development Servers

```bash
# From root directory, start both
npm run dev

# Or start individually
npm run dev:frontend    # Port 5173
npm run dev:backend     # Port 3001
```

#### 7. Verify Installation

```bash
# Frontend health check
curl http://localhost:5173

# Backend health check
curl http://localhost:3001/health

# Should return 200 OK
```

---

## Dependency Management

### Checking for Updates

```bash
# Check for outdated packages
npm outdated

# Check security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
npm audit fix --force  # Use with caution
```

### Updating Dependencies

```bash
# Update minor/patch versions
npm update

# Update to latest major version
npm install package-name@latest

# Update specific workspace
npm update --workspace=frontend
npm update --workspace=backend

# Peer dependency check
npm ls
```

### Removing Dependencies

```bash
# Remove from package.json
npm uninstall package-name

# Remove from specific workspace
npm uninstall --workspace=frontend package-name
```

### Lock File Management

```bash
# package-lock.json is generated automatically
# Commit to version control for reproducible installs
git add package-lock.json
git commit -m "Update dependencies"

# Regenerate if corrupted
rm package-lock.json node_modules
npm install
```

---

## Troubleshooting

### Common Installation Issues

#### Issue: EACCES permission denied

```bash
# Solution 1: Fix npm permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH

# Solution 2: Use sudo (not recommended)
sudo npm install -g package-name
```

#### Issue: Node version mismatch

```bash
# Check current version
node --version

# Install NVM (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Use correct Node version
nvm use 20

# Or install specific version
nvm install 20.11.1
```

#### Issue: npm cache corruption

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### Issue: Prisma client generation failed

```bash
# Regenerate Prisma client
npx prisma generate

# Or from backend directory
cd backend
npx prisma generate
```

#### Issue: Port already in use

```bash
# macOS/Linux: Find process on port
lsof -i :3001

# Kill process
kill -9 <PID>

# Or use different port
PORT=3002 npm run dev
```

#### Issue: Module not found errors

```bash
# Make sure you're in correct directory
cd frontend  # or cd backend

# Reinstall workspace dependencies
npm install

# Check node_modules structure
ls node_modules | head -20
```

### Database Issues

#### Issue: Database connection failed

```bash
# Check if SQLite file exists
ls -la backend/dev.db

# Reset database
cd backend
rm dev.db
npx prisma migrate dev --name init
```

#### Issue: Migration conflicts

```bash
# Reset database to clean state
npx prisma migrate reset

# Or manually delete and reinitialize
rm dev.db
npx prisma migrate dev --name init
```

### Build Issues

#### Issue: Build fails with TypeScript errors

```bash
# Check TypeScript compilation
npm run build

# Fix all errors before building
npx tsc --noEmit

# Check tsconfig
cat frontend/tsconfig.json
```

#### Issue: Vite build too large

```bash
# Analyze bundle size
npm run build
npm run preview

# Check for unused dependencies
npm ls  # Look for red items
```

---

## System Checklist

### Before Starting Development

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] Git installed and configured
- [ ] Code editor installed (VS Code recommended)
- [ ] Terminal/Command prompt ready
- [ ] At least 2 GB free disk space
- [ ] At least 4 GB RAM available
- [ ] Internet connection (for downloading packages)

### Before Deploying to Production

- [ ] All dependencies installed and locked
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Security audit passed (`npm audit`)
- [ ] All tests passing (`npm test`)
- [ ] Build succeeds (`npm run build`)
- [ ] Performance optimized
- [ ] Monitoring/logging configured
- [ ] Backup strategy in place
- [ ] HTTPS enabled
- [ ] CORS properly configured

---

## Dependency License Overview

| Package | License | Type |
|---------|---------|------|
| React | MIT | Core |
| Express | MIT | Core |
| Prisma | Apache 2.0 | Core |
| Tailwind CSS | MIT | Development |
| Vite | MIT | Development |
| Vitest | MIT | Development |
| Cypress | MIT | Development |
| TypeScript | Apache 2.0 | Development |

All dependencies use permissive open-source licenses compatible with commercial use.

---

**Version:** 1.0
**Last Updated:** 2025-11-17
**Maintained By:** Development Team
