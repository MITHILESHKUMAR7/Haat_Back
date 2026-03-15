// src/config/prismaClient.js
// Singleton Prisma Client — import this everywhere you need DB access

const { PrismaClient } = require('@prisma/client');

// Global singleton to avoid creating multiple connections in dev (hot reload)
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // In dev, reuse existing instance stored on global to prevent
  // too-many-connections warnings with nodemon restarts
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['warn', 'error'], // Uncomment 'query' to log all SQL
    });
  }
  prisma = global.__prisma;
}

module.exports = prisma;
