// Prisma akan di-setup setelah database ready
// Uncomment setelah menjalankan: npm install @prisma/client
// Dan setup DATABASE_SETUP.md

// import { PrismaClient } from '@prisma/client';
//
// const globalForPrisma = global as unknown as { prisma: PrismaClient };
//
// export const prisma =
//   globalForPrisma.prisma ||
//   new PrismaClient({
//     log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
//   });
//
// if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Placeholder untuk development tanpa database
export const prisma = null;
export default prisma;
