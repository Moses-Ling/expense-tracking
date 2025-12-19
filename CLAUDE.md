# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 expense tracking application using React 19 with TypeScript and Tailwind CSS. The app now uses PostgreSQL database with Prisma ORM, running in Docker containers for both development and production environments.

## Development Commands

```bash
# Development with Docker (recommended)
docker-compose up -d              # Start dev environment
docker-compose down               # Stop dev environment
docker-compose logs -f app        # View app logs
docker-compose exec postgres psql -U postgres -d expense_tracker  # Access DB

# Local development (requires PostgreSQL running)
npm run dev                       # Start Next.js dev server
npm run build                     # Build for production
npm start                         # Start production server
npm run lint                      # Run linter

# Database operations
npx prisma generate               # Generate Prisma Client
npx prisma migrate dev            # Run migrations in development
npx prisma migrate deploy         # Run migrations in production
npx prisma db seed                # Seed database (dev only)
npx prisma studio                 # Open Prisma Studio GUI

# Production deployment
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d
```

## Architecture

### Application Structure

The app uses Next.js 16 App Router with server-side database integration:

- **src/app/** - Next.js App Router pages and layouts
  - **page.tsx** - Main dashboard (client component with 'use client')
  - **expenses/** - Expense management routes (add, edit pages)
  - **layout.tsx** - Root layout with metadata and Inter font

- **src/components/** - React components (ExpenseForm, ExpenseList, SummaryCards)

- **src/lib/** - Core business logic
  - **types.ts** - TypeScript interfaces (Expense, ExpenseFormData, SummaryData)
  - **utils.ts** - Utility functions (e.g., formatCurrency)
  - **actions/** - Next.js Server Actions for CRUD operations
    - **expenses.ts** - Server actions (addExpenseAction, updateExpenseAction, deleteExpenseAction, etc.)
  - **db/** - Database layer
    - **client.ts** - Prisma Client singleton with PrismaPg adapter
    - **repositories/expense-repository.ts** - Repository pattern for data access

- **prisma/** - Database schema and migrations
  - **schema.prisma** - Prisma schema definition
  - **migrations/** - Database migration files
  - **seed.ts** - Database seed file (development only)

- **prisma.config.ts** - Prisma 7 configuration file

### Data Flow

1. **Database Storage**: All data persists in PostgreSQL database
2. **ORM Layer**: Prisma 7 with PrismaPg adapter and connection pooling (pg)
3. **Repository Pattern**: ExpenseRepository abstracts Prisma operations
4. **Server Actions**: Next.js server actions provide API layer with validation
5. **Type Conversions**: Automatic conversion between Prisma types (Decimal, Date) and app types (number, string)
6. **State Management**: Component-level useState/useEffect for UI state
7. **Data Loading**: Async server actions called from client components

### Key Patterns

- **Server Actions**: All CRUD operations use Next.js server actions (not API routes)
- **Repository Pattern**: Database operations isolated in repository layer
- **Type Safety**: Full type safety from database to UI via Prisma Client
- **UUID Support**: Hybrid ID strategy (SERIAL for DB, UUID exposed to app)
- **Client Components**: Main page uses 'use client' for interactivity
- **Category System**: Fixed categories (Food, Transportation, Entertainment, Shopping, Bills, Other)
- **Summary Calculations**: Aggregated in repository layer using Prisma queries
- **Cache Revalidation**: Server actions use `revalidatePath('/')` for cache updates

### Database Schema

```prisma
model Expense {
  id          Int      @id @default(autoincrement())
  uuid        String   @unique @default(uuid()) @db.Uuid
  date        DateTime @db.Date
  amount      Decimal  @db.Decimal(10, 2)
  category    String   @db.VarChar(50)
  description String   @db.Text
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz
  // userId   String?  @db.Uuid  // Reserved for future multi-user support

  @@index([date(sort: Desc)])
  @@index([category])
  @@index([date(sort: Desc), category])
  @@map("expenses")
}
```

### Configuration

- **TypeScript**: Strict mode enabled, path alias `@/*` maps to `./src/*`
- **React Compiler**: Enabled in next.config.ts (experimental optimization)
- **Tailwind CSS**: v4 with PostCSS plugin
- **ESLint**: Next.js config with TypeScript support
- **Prisma**: Version 7 with PostgreSQL adapter (@prisma/adapter-pg)
- **PostgreSQL**: Version 16 Alpine

### Docker Setup

**Development Environment (docker-compose.yml):**
- PostgreSQL 16 Alpine container with named volume
- Next.js dev container with hot reload support
- Bridge network for container communication
- Automatic Prisma migrations on startup
- Volume mounts for live code updates

**Production Environment (docker-compose.prod.yml):**
- Multi-stage optimized Dockerfile (1.23GB image)
- Resource limits (App: 1GB RAM, DB: 512MB RAM)
- Health checks for both containers
- Non-root user (nextjs) for security
- Automatic Prisma migrations on deployment
- Named volume for persistent data
- Restart policy: unless-stopped

**Files:**
- **Dockerfile** - Production multi-stage build
- **Dockerfile.dev** - Development build with hot reload
- **docker-compose.yml** - Development stack configuration
- **docker-compose.prod.yml** - Production stack configuration
- **.env.example** - Environment variable template
- **.env** / **.env.local** - Local development configuration
- **.env.production** - Production configuration (not committed)

### Environment Variables

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `POSTGRES_USER` - Database user (default: postgres)
- `POSTGRES_PASSWORD` - Database password
- `POSTGRES_DB` - Database name (default: expense_tracker)
- `NODE_ENV` - Environment (development/production)
- `APP_PORT` - Application port (default: 3000)

## Important Notes

- **Database Backend**: Uses PostgreSQL with Prisma ORM (not localStorage)
- **Single User**: Currently single-user app, multi-user support reserved in schema
- **UUID IDs**: Expenses use UUID for external IDs (SERIAL internally)
- **Prisma 7**: Requires adapter pattern (PrismaPg) and prisma.config.ts
- **Docker Networking**: Containers communicate via bridge network (postgres:5432)
- **Data Persistence**: PostgreSQL data stored in Docker named volume
- **Seeding**: Development only (ts-node required, not in production)
- **CSV Export**: Stubbed for future implementation
- **Production Ready**: Optimized Docker images with resource limits and health checks
- **Deployment**: Ready for Dokploy or similar Docker-based platforms

## Deployment Notes

For production deployment (Dokploy/similar):
1. Set environment variables in platform (POSTGRES_PASSWORD, DATABASE_URL)
2. Use docker-compose.prod.yml for stack configuration
3. Ensure volume persistence is configured for postgres_data_prod
4. Run migrations automatically via CMD in Dockerfile
5. Use strong passwords (not defaults from .env.example)
6. Monitor resource usage (current: App ~67MB, DB ~21MB RAM)
