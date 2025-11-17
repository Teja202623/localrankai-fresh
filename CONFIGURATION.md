# Configuration Files Documentation

**Project:** LocalRankAI - CRM & Local SEO Ranking Platform
**Last Updated:** 2025-11-17
**Purpose:** Reference guide for all configuration files and environment setup

---

## Table of Contents

1. [Environment Variables](#environment-variables)
2. [Build Configuration](#build-configuration)
3. [Testing Configuration](#testing-configuration)
4. [TypeScript Configuration](#typescript-configuration)
5. [Database Configuration](#database-configuration)
6. [Git Configuration](#git-configuration)
7. [Project Configuration](#project-configuration)
8. [Development Setup](#development-setup)
9. [Production Setup](#production-setup)

---

## Environment Variables

### Frontend Environment Variables

**File:** `frontend/.env.local` (create this file in development)

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001
VITE_API_TIMEOUT=30000

# Application Settings
VITE_APP_NAME=LocalRankAI
VITE_APP_VERSION=1.0.0

# Default Query Parameters
VITE_DEFAULT_KEYWORD=plumber werribee
VITE_DEFAULT_LOCATION=2840
VITE_DEFAULT_DEVICE=desktop

# Default Geo-Grid Parameters
VITE_DEFAULT_LAT=-37.905
VITE_DEFAULT_LNG=144.661
VITE_DEFAULT_GRID_SIZE=3
VITE_DEFAULT_RADIUS_KM=5

# Default Target Business
VITE_DEFAULT_TENANT_ID=demo-tenant
VITE_DEFAULT_TARGET_NAME=
VITE_DEFAULT_TARGET_PLACE_ID=

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG_MODE=false
```

### Backend Environment Variables

**File:** `backend/.env.local` (create this file in development)

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DATABASE_URL=file:./dev.db

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
CORS_CREDENTIALS=true

# DataForSEO Configuration
DATAFORSEO_API_USERNAME=your_username
DATAFORSEO_API_PASSWORD=your_password
DATAFORSEO_API_BASE_URL=https://api.dataforseo.com

# Logging
LOG_LEVEL=info
ENABLE_REQUEST_LOGGING=true

# Tenant Configuration
DEFAULT_TENANT_ID=demo-tenant

# API Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Session/Auth (if implemented)
SESSION_SECRET=your-secret-key-here
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRY=24h
```

### Environment Variable Usage

**In Frontend:**
```typescript
// src/api/client.ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT ?? 30000;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
});
```

**In Backend:**
```typescript
// src/index.ts
const PORT = process.env.PORT ?? 3001;
const NODE_ENV = process.env.NODE_ENV ?? 'development';
const DATABASE_URL = process.env.DATABASE_URL ?? 'file:./dev.db';
```

---

## Build Configuration

### Frontend Vite Configuration

**File:** `frontend/vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  server: {
    // Development server
    port: 5173,
    open: true,

    // Proxy API requests to backend
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    },
  },

  build: {
    // Production build settings
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console logs in production
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Code splitting strategy
          'react': ['react', 'react-dom'],
          'react-query': ['@tanstack/react-query'],
          'leaflet': ['leaflet', 'react-leaflet'],
        },
      },
    },
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Backend Build Configuration

**File:** `backend/package.json`

```json
{
  "name": "localrankai-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js",
    "build": "tsc",
    "test": "vitest",
    "test:coverage": "vitest --coverage"
  },
  "dependencies": {
    "express": "^4.18.2",
    "prisma": "^6.19.0",
    "axios": "^1.6.2",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "tsx": "^4.7.0",
    "vitest": "^2.1.3",
    "supertest": "^6.3.4"
  }
}
```

---

## Testing Configuration

### Frontend Testing - Vitest

**File:** `frontend/vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  test: {
    // Test environment
    environment: 'jsdom',

    // Setup files
    setupFiles: ['./src/test/setup.ts'],

    // Global test timeout
    testTimeout: 10000,

    // Coverage settings
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/dist/**',
      ],
      lines: 80,
      functions: 80,
      branches: 75,
      statements: 80,
    },

    // Include/exclude patterns
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['node_modules', 'dist'],
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Backend Testing - Vitest

**File:** `backend/vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // Test environment
    environment: 'node',

    // Setup files
    setupFiles: ['./src/test/setup.ts'],

    // Global test timeout
    testTimeout: 10000,

    // Coverage settings
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/**/*.d.ts',
        '**/dist/**',
      ],
      lines: 80,
      functions: 80,
      branches: 75,
      statements: 80,
    },

    // Include/exclude patterns
    include: ['src/**/*.test.ts'],
    exclude: ['node_modules', 'dist'],
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Cypress E2E Testing

**File:** `cypress.config.ts`

```typescript
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',

    // Timeouts
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,

    // Video and screenshots
    video: true,
    videoOnlyForFailedSpecs: true,
    screenshotOnRunFailure: true,

    // API mocking
    apiUrl: 'http://localhost:3001',

    // Test isolation
    testIsolation: true,

    // Browser configuration
    chromeWebSecurity: false,

    // Viewport
    viewportWidth: 1280,
    viewportHeight: 720,
  },

  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
  },
});
```

---

## TypeScript Configuration

### Frontend TypeScript

**File:** `frontend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Type Checking */
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,

    /* Path Mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

### Backend TypeScript

**File:** `backend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Database Configuration

### Prisma Schema

**File:** `backend/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"  // Use "postgresql" for production
  url      = env("DATABASE_URL")
}

// Core Models
model Company {
  id        String   @id @default(cuid())
  name      String
  website   String?
  email     String?
  phone     String?
  tenantId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  prospects Prospect[]
  keywords  Keyword[]

  @@index([tenantId])
}

// ... (other models follow same pattern)
```

### Development Database

**File:** `backend/.env.local`

```env
DATABASE_URL=file:./dev.db
```

- SQLite file-based database located at `backend/dev.db`
- Automatically created on first Prisma migration
- Includes all schema and seed data

### Production Database Setup

**PostgreSQL Configuration:**

```env
DATABASE_URL=postgresql://user:password@host:5432/localrankai
```

**Migration steps:**
```bash
# Generate migration files
npx prisma migrate dev --name init

# Apply migrations to production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

---

## Git Configuration

### .gitignore

**File:** `.gitignore`

```
# Dependencies
node_modules/
/.pnp
.pnp.js

# Environment variables
.env
.env.local
.env.*.local

# Build outputs
dist/
build/
.vite/

# Database
*.db
*.sqlite
*.sqlite3

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Logs
*.log
logs/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Testing
coverage/
.nyc_output/
cypress/screenshots/
cypress/videos/

# Misc
.cache/
.turbo/
dist-ssr/
*.local
```

### Git Hooks (Husky)

**File:** `.husky/pre-commit`

```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npm run lint
npm run type-check
```

---

## Project Configuration

### Root Package.json Configuration

**File:** `package.json` (Root)

```json
{
  "name": "localrankai",
  "version": "1.0.0",
  "description": "CRM & Local SEO Ranking Platform",
  "private": true,
  "workspaces": [
    "frontend",
    "backend"
  ],
  "scripts": {
    "dev": "npm run dev --workspace=frontend & npm run dev --workspace=backend",
    "dev:frontend": "npm run dev --workspace=frontend",
    "dev:backend": "npm run dev --workspace=backend",
    "build": "npm run build --workspaces",
    "build:frontend": "npm run build --workspace=frontend",
    "build:backend": "npm run build --workspace=backend",
    "test": "npm run test --workspaces",
    "test:frontend": "npm test --workspace=frontend",
    "test:backend": "npm test --workspace=backend",
    "test:coverage": "npm run test:coverage --workspaces",
    "e2e": "npm run e2e --workspace=frontend",
    "lint": "npm run lint --workspaces",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\""
  }
}
```

### ESLint Configuration

**File:** `.eslintrc.json`

```json
{
  "root": true,
  "env": {
    "browser": true,
    "es2021": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "ecmaFeatures": {
      "jsx": true
    }
  },
  "plugins": ["@typescript-eslint", "react", "react-hooks"],
  "rules": {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unused-vars": [
      "error",
      { "argsIgnorePattern": "^_" }
    ]
  }
}
```

### Prettier Configuration

**File:** `.prettierrc`

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

---

## Development Setup

### Prerequisites

- Node.js 18+ or 20+
- npm 9+
- Git
- A code editor (VS Code recommended)

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd localrankai-fresh

# Install dependencies
npm install

# Setup environment files
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env.local

# Update .env.local files with your values
```

### Frontend Development Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "VITE_API_BASE_URL=http://localhost:3001" > .env.local

# Start development server
npm run dev

# Access at http://localhost:5173
```

### Backend Development Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env.local
echo "DATABASE_URL=file:./dev.db" > .env.local
echo "PORT=3001" >> .env.local

# Initialize database
npx prisma migrate dev --name init

# Start development server
npm run dev

# Server runs on http://localhost:3001
```

### Running Both Simultaneously

```bash
# From root directory
npm run dev

# This starts both frontend (port 5173) and backend (port 3001)
```

---

## Production Setup

### Environment Variables for Production

**Frontend (.env.production):**
```env
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_API_TIMEOUT=30000
VITE_ENABLE_DEBUG_MODE=false
```

**Backend (.env.production):**
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://user:password@prod-db:5432/localrankai
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=warn
```

### Production Build

```bash
# Build both workspaces
npm run build

# Or build individually
npm run build:frontend  # Creates frontend/dist/
npm run build:backend   # Creates backend/dist/

# Backend distribution contains:
# - Compiled JavaScript files
# - Source maps (optional, remove for smaller size)
# - node_modules (dependencies)
```

### Production Deployment

```bash
# Copy built artifacts to server
scp -r frontend/dist user@server:/app/frontend
scp -r backend/dist user@server:/app/backend

# On server:
cd /app/backend
npm install --production
npx prisma migrate deploy
npm start
```

### Docker Configuration (Optional)

**File:** `Dockerfile.frontend`

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend .
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

**File:** `Dockerfile.backend`

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/dist ./dist
COPY backend/prisma ./prisma
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

---

## Configuration Checklist

### Development Setup

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] Repository cloned
- [ ] Dependencies installed (`npm install`)
- [ ] Frontend `.env.local` created
- [ ] Backend `.env.local` created
- [ ] Database initialized (`npx prisma migrate dev`)
- [ ] Both servers started successfully
- [ ] Frontend accessible at http://localhost:5173
- [ ] Backend accessible at http://localhost:3001

### Before Committing

- [ ] No `.env.local` files committed (check .gitignore)
- [ ] No `node_modules/` directories committed
- [ ] No build artifacts (`dist/`, `build/`) committed
- [ ] No database files (`.db`) committed (dev only)
- [ ] Tests pass (`npm test`)
- [ ] No console errors or warnings
- [ ] Code formatted with Prettier
- [ ] Types checked with TypeScript

### Production Deployment

- [ ] Environment variables set correctly
- [ ] Database migrations applied
- [ ] Build successful (`npm run build`)
- [ ] All tests passing
- [ ] Performance optimizations applied
- [ ] Security headers configured
- [ ] HTTPS enabled
- [ ] Monitoring/logging configured
- [ ] Backup strategy in place

---

## Troubleshooting Configuration Issues

### Common Issues

**Issue:** Port 3001 already in use
```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>

# Or use different port
PORT=3002 npm run dev --workspace=backend
```

**Issue:** Database migration fails
```bash
# Reset database (development only)
npx prisma migrate reset

# Or manually reset
rm backend/dev.db
npx prisma migrate dev
```

**Issue:** Frontend can't connect to backend
```bash
# Check VITE_API_BASE_URL in .env.local
# Verify backend is running on port 3001
# Check CORS configuration in backend
```

**Issue:** Dependencies installation fails
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

---

## Configuration File Summary

| File | Purpose | Location |
|------|---------|----------|
| `.env.local` | Environment variables | Frontend & Backend |
| `vite.config.ts` | Vite build configuration | Frontend |
| `vitest.config.ts` | Vitest testing setup | Frontend & Backend |
| `cypress.config.ts` | Cypress E2E testing | Root |
| `tsconfig.json` | TypeScript configuration | Frontend & Backend |
| `prisma/schema.prisma` | Database schema | Backend |
| `.eslintrc.json` | ESLint rules | Root |
| `.prettierrc` | Code formatting | Root |
| `.gitignore` | Git ignore rules | Root |
| `package.json` | Project dependencies | Frontend, Backend, Root |

---

**Version:** 1.0
**Last Updated:** 2025-11-17
**Maintained By:** Development Team
