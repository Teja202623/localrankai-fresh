# LocalRankAI Fresh

A minimal full-stack monorepo with Express.js backend and React frontend.

## Project Structure

```
localrankai-fresh/
├── backend/                 # Express.js + TypeScript backend
│   ├── src/
│   │   └── index.ts        # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/               # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── App.tsx         # Main app component
│   │   ├── App.css
│   │   ├── main.tsx        # Entry point
│   │   ├── index.css
│   │   └── vite-env.d.ts
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── package.json            # Root workspace config
├── .gitignore
└── README.md
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

This will install dependencies for all workspaces (root, backend, and frontend).

### 2. Start Development Servers

**Option A: Start both servers simultaneously**
```bash
npm run dev
```

**Option B: Start servers individually**

Terminal 1 - Backend:
```bash
npm run dev:backend
```

Terminal 2 - Frontend:
```bash
npm run dev:frontend
```

### 3. Access the Applications

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Available Scripts

### Root Level
- `npm run dev` - Start both backend and frontend
- `npm run dev:backend` - Start backend only
- `npm run dev:frontend` - Start frontend only
- `npm run build` - Build both projects
- `npm run build:backend` - Build backend only
- `npm run build:frontend` - Build frontend only

### Backend
- `npm run dev --workspace=backend` - Start dev server with hot reload
- `npm run build --workspace=backend` - Compile TypeScript to JavaScript
- `npm run start --workspace=backend` - Run compiled JavaScript

### Frontend
- `npm run dev --workspace=frontend` - Start Vite dev server
- `npm run build --workspace=frontend` - Build for production
- `npm run preview --workspace=frontend` - Preview production build

## Technology Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **tsx** - TypeScript execution and hot reload
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **CSS** - Styling

## Features

- Monorepo workspace setup with npm workspaces
- TypeScript configuration for both frontend and backend
- CORS enabled for cross-origin requests
- Vite proxy configuration for API calls
- Health check endpoint
- Hot module replacement (HMR) for both apps
- Production-ready build scripts

## Next Steps

1. Add environment variables (copy `.env.example` to `.env` in backend)
2. Add database integration (Prisma, TypeORM, etc.)
3. Add authentication
4. Add API routes
5. Add UI components
6. Add testing setup (Jest, Vitest, etc.)
