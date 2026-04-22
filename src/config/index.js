// ============================================================
// config/index.js
// Saari environment variables ek jagah — config object se lo
// Kabhi bhi process.env.SOMETHING directly use mat karo
// Yahan se export karo — baaki files import karein
// ============================================================

const config = {
  // ─────────────────────────────────────────
  // Server
  // ─────────────────────────────────────────
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  isDev: (process.env.NODE_ENV || "development") === "development",
  isProd: process.env.NODE_ENV === "production",

  // ─────────────────────────────────────────
  // Database
  // ─────────────────────────────────────────
  databaseUrl: process.env.DATABASE_URL,

  // ─────────────────────────────────────────
  // JWT — Access Token
  // Short-lived — 15 minutes
  // Har API request mein bhejenge
  // ─────────────────────────────────────────
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",

  // ─────────────────────────────────────────
  // JWT — Refresh Token
  // Long-lived — 30 days
  // Sirf /refresh-token endpoint pe bhejenge
  // IMPORTANT: Access token se ALAG secret use karo
  // ─────────────────────────────────────────
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",

  // ─────────────────────────────────────────
  // OTP
  // ─────────────────────────────────────────
  otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES, 10) || 10,

  // ─────────────────────────────────────────
  // SMS (Twilio / MSG91)
  // TODO: Production pe fill karo
  // ─────────────────────────────────────────
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
  twilioPhone: process.env.TWILIO_PHONE,

  // ─────────────────────────────────────────
  // Firebase (Push Notifications)
  // ─────────────────────────────────────────
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),

  // ─────────────────────────────────────────
  // Maps
  // ─────────────────────────────────────────
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
  olaMapsApiKey: process.env.OLA_MAPS_API_KEY,

  // ─────────────────────────────────────────
  // Razorpay
  // ─────────────────────────────────────────
  razorpayKeyId: process.env.RAZORPAY_KEY_ID,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,

  // ─────────────────────────────────────────
  // File Upload (Cloudinary)
  // ─────────────────────────────────────────
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
};

// ─────────────────────────────────────────────
// Startup validation
// Production mein agar koi zaroori env var missing hai
// toh server start hi mat hone do
// ─────────────────────────────────────────────
const requiredInProduction = [
  "DATABASE_URL",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
];

if (config.isProd) {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[CONFIG ERROR] Missing required env vars: ${missing.join(", ")}`);
    process.exit(1); // Server band karo — incomplete config se mat chalao
  }
}

module.exports = config;