// src/server.js
// Entry point — boots the HTTP server and connects Prisma

require('dotenv').config();

const app    = require('./app');
const config = require('./config');
const prisma = require('./config/prismaClient');
const logger = require('./common/logger');

const PORT = config.port;

async function startServer() {
  try {
    // Verify DB connection before accepting traffic
    await prisma.$connect();
    logger.info('✅ Database connected successfully');

    app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`   Environment : ${config.nodeEnv}`);
      logger.info(`   Health check: http://localhost:${PORT}/health`);
    });
  } catch (err) {
    logger.error('❌ Failed to start server', err);
    process.exit(1);
  }
}

// Graceful shutdown on SIGINT / SIGTERM
async function shutdown(signal) {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  await prisma.$disconnect();
  logger.info('Database disconnected. Bye!');
  process.exit(0);
}

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
