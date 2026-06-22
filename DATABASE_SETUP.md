# Database Setup Guide untuk Kopay Owner Dashboard

## Status: READY FOR DATABASE INTEGRATION

Dashboard Next.js sudah siap untuk connect ke database. Mock data sudah dikosongkan dan API endpoint siap untuk query real database.

## Step-by-Step Setup

### 1. Install Prisma ORM

```bash
npm install prisma @prisma/client
npm install -D prisma
```

### 2. Initialize Prisma

```bash
npx prisma init
```

Ini akan membuat folder `prisma/` dan file `.env.local`

### 3. Setup Environment Variables

Edit `.env.local`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/kopay_db"
```

Contoh untuk Laragon:
```env
DATABASE_URL="mysql://root@localhost:3306/kopay_db"
```

### 4. Create Prisma Schema

Buat file `prisma/schema.prisma`:

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model Order {
  id              Int      @id @default(autoincrement())
  customer_name   String
  table_number    String?
  notes           String?  @db.Text
  total_price     Decimal  @db.Decimal(10, 2)
  status          String   @default("pending")
  payment_method  String?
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

### 5. Connect ke Database Existing

Jika sudah punya database dari Laravel project, jalankan:

```bash
npx prisma db pull
```

Ini akan auto-generate schema dari database existing.

### 6. Generate Prisma Client

```bash
npx prisma generate
```

### 7. Test Connection

```bash
npx prisma studio
```

Ini akan buka Prisma Studio di browser (http://localhost:5555) untuk lihat data.

## Update API Endpoint

File `/app/api/reports/route.ts` sudah siap. Uncomment bagian Prisma:

```typescript
// Di app/api/reports/route.ts

import prisma from '@/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    // ... request parsing ...

    // UNCOMMENT BAGIAN INI setelah database siap:
    const orders = await prisma.order.findMany({
      where: { status: 'completed' },
      include: { items: { include: { menu: true } } }
    });

    // COMMENT BAGIAN INI:
    // const orders = mockOrders;

    // ... rest of code ...
  }
}
```

## Struktur Data yang Diharapkan

### Orders Table
- `id` (INT) - Primary Key
- `customer_name` (VARCHAR) - Nama pelanggan
- `table_number` (VARCHAR, nullable) - Nomor meja
- `notes` (TEXT, nullable) - Catatan pesanan
- `total_price` (DECIMAL 10,2) - Total harga
- `status` (ENUM: pending, processing, completed, cancelled) - Status pesanan
- `payment_method` (ENUM: tunai, qris, nullable) - Metode pembayaran
- `created_at` (DATETIME) - Waktu dibuat
- `updated_at` (DATETIME) - Waktu diupdate

### OrderItems Table
- `id` (INT) - Primary Key
- `order_id` (INT) - Foreign Key ke Orders
- `menu_id` (INT) - Foreign Key ke Menus
- `quantity` (INT) - Jumlah item
- `price` (DECIMAL 10,2) - Harga per item
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### Menus Table
- `id` (INT) - Primary Key
- `name` (VARCHAR) - Nama menu
- `description` (TEXT, nullable) - Deskripsi
- `price` (DECIMAL 10,2) - Harga
- `image` (VARCHAR, nullable) - Path gambar
- `category` (VARCHAR) - Kategori menu
- `is_available` (BOOLEAN) - Status ketersediaan
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

## Dashboard Features Setelah Database Connected

✅ Real-time data dari database
✅ Filter by month/year - Query dari database
✅ Daily report view - Query dari database
✅ Top selling items - Aggregated query
✅ Revenue breakdown (Tunai/QRIS) - Grouped query
✅ Monthly breakdown chart - Monthly aggregation
✅ Export to CSV - Query all orders

## Quick Commands

```bash
# Check database connection
npx prisma studio

# View Prisma logs
npx prisma generate --watch

# Reset database (WARNING: DELETES ALL DATA)
npx prisma migrate reset

# Create migration
npx prisma migrate dev --name migration_name
```

## Troubleshooting

### Connection Error
```
Error connecting to database server:
- Check DATABASE_URL di .env.local
- Pastikan MySQL server running
- Check credentials (username/password)
```

### Type Errors
```bash
# Regenerate Prisma Client
npx prisma generate
```

### Database Mismatch
```bash
# Sync schema dengan database
npx prisma migrate deploy
```

## Data Integration dari Laravel Project

Jika mau migrate data dari Laravel project:

1. Export data dari Laravel database
2. Import ke database baru
3. Update DATABASE_URL di .env.local
4. Run `npx prisma db pull`
5. Ensure schema matches
6. Test dengan Prisma Studio

## Status: READY ✅

Dashboard siap untuk menerima data dari database kapan saja!
