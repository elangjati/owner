# Database Integration Guide

## Setup Database Connection

Untuk connect ke database (MySQL/MariaDB), follow langkah berikut:

### 1. Install dependencies

```bash
npm install prisma @prisma/client
npm install -D prisma
```

### 2. Setup Prisma

```bash
npx prisma init
```

### 3. Update `.env.local`

```env
DATABASE_URL="mysql://username:password@localhost:3306/kopay_db"
```

### 4. Define Models

Create `prisma/schema.prisma` dengan models dari Laravel project:

```prisma
model Order {
  id              Int      @id @default(autoincrement())
  customer_name   String
  table_number    String?
  notes           String?  @db.Text
  total_price     Decimal  @db.Decimal(10, 2)
  status          String   @default("pending") // pending, processing, completed, cancelled
  payment_method  String?  // tunai, qris
  created_at      DateTime @default(now())
  updated_at      DateTime @updatedAt
  items           OrderItem[]

  @@index([status])
  @@index([created_at])
}

model OrderItem {
  id        Int     @id @default(autoincrement())
  order_id  Int
  menu_id   Int
  quantity  Int
  price     Decimal @db.Decimal(10, 2)
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt
  
  order Order @relation(fields: [order_id], references: [id], onDelete: Cascade)
  menu  Menu  @relation(fields: [menu_id], references: [id], onDelete: Cascade)

  @@index([order_id])
  @@index([menu_id])
}

model Menu {
  id           Int     @id @default(autoincrement())
  name         String
  description  String? @db.Text
  price        Decimal @db.Decimal(10, 2)
  image        String?
  category     String  @default("kopi")
  is_available Boolean @default(true)
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt
  
  order_items OrderItem[]

  @@index([is_available])
}
```

### 5. Run Migrations

```bash
npx prisma migrate dev --name init
```

### 6. Generate Prisma Client

```bash
npx prisma generate
```

## Database Connection File

File `lib/db/prisma.ts` sudah siap untuk digunakan:

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

## API Endpoints

Setelah database siap, update `/api/reports/route.ts` untuk query dari database:

```typescript
// Instead of using mockOrders
const orders = await prisma.order.findMany({
  where: { status: 'completed' },
  include: { items: { include: { menu: true } } }
});
```

## Testing Connection

Setelah setup, test connection dengan command:

```bash
npx prisma studio
```

Ini akan buka Prisma Studio di browser untuk lihat dan manage data.
