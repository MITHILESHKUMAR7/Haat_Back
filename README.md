# 🌾 Farmer-Buyer Marketplace Backend — Phase 1

Node.js + Express + Prisma + PostgreSQL backend with OTP-based auth for Farmers and Buyers.

---

## 📁 Project Structure

```
farmer-marketplace/
├── prisma/
│   └── schema.prisma          # DB schema (User, Farmer, Buyer)
├── src/
│   ├── config/
│   │   ├── prismaClient.js    # Prisma singleton
│   │   └── index.js           # App config from .env
│   ├── common/
│   │   ├── logger.js          # Console logger wrapper
│   │   ├── middleware.js      # JWT auth + error handlers
│   │   └── utils.js           # OTP, JWT, response helpers
│   ├── modules/
│   │   ├── auth/              # OTP send + verify
│   │   ├── farmer/            # Farmer register + profile
│   │   └── buyer/             # Buyer register + profile
│   ├── app.js                 # Express app setup
│   └── server.js              # HTTP server entry point
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Setup — Step by Step

### Step 1 — Prerequisites

Make sure you have installed:
- **Node.js** v18 or higher → check with `node -v`
- **PostgreSQL** running locally (or use a cloud DB like Supabase / Railway / Neon)

---

### Step 2 — Clone & Install Dependencies

```bash
# Go into project folder
cd farmer-marketplace

# Install all npm packages
npm install
```

---

### Step 3 — Create your .env file

```bash
# Copy the example file
cp .env.example .env
```

Now open `.env` and fill in your values:

```env
# Your PostgreSQL connection string
# Format: postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME?schema=public

# LOCAL example (PostgreSQL running on your machine):
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/farmer_marketplace?schema=public"

# Supabase example:
# DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres"

# Railway example:
# DATABASE_URL="postgresql://postgres:xxxx@containers-us-west-xxx.railway.app:5432/railway"

JWT_SECRET="replace_this_with_a_long_random_string_minimum_32_chars"
NODE_ENV="development"
PORT=3000
```

> ⚠️ **Important:** Change `JWT_SECRET` to a long random string before going to production.
> You can generate one with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

### Step 4 — Create the PostgreSQL Database

If running PostgreSQL locally, open psql and run:

```sql
CREATE DATABASE farmer_marketplace;
```

---

### Step 5 — Generate Prisma Client

This reads `prisma/schema.prisma` and generates the type-safe DB client:

```bash
npx prisma generate
```

---

### Step 6 — Run Migrations (creates tables in DB)

```bash
npx prisma migrate dev --name init
```

This will:
- Create tables: `User`, `Farmer`, `Buyer`
- Apply all constraints and relations

To see your tables visually, open Prisma Studio:
```bash
npx prisma studio
```

---

### Step 7 — Start the Server

**Development** (auto-restarts on file change):
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server starts at: `http://localhost:3000`

Health check: `http://localhost:3000/health`

---

## 🔌 API Endpoints

### Auth Module

#### POST /auth/send-otp
Request an OTP. In development, OTP is returned in the response.

**Request Body:**
```json
{
  "phone": "9876543210",
  "role": "farmer",
  "name": "Ramesh Kumar"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "phone": "9876543210",
    "otp": "4782"
  }
}
```
> Note: `otp` field only appears in `development` mode. In production it is never returned.

---

#### POST /auth/verify-otp
Verify OTP and receive a JWT token.

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp": "4782",
  "role": "farmer"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "phone": "9876543210",
      "firstName": "Ramesh Kumar",
      "role": "farmer"
    }
  }
}
```

> Use this `token` as `Authorization: Bearer <token>` in all protected routes.

---

### Farmer Module

#### POST /farmer/register *(Protected)*
Save or update farmer profile.

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Request Body:**
```json
{
  "fullName": "Ramesh Kumar",
  "addressLine1": "House No 12, Main Road",
  "village": "Sundarpur",
  "district": "Varanasi",
  "state": "Uttar Pradesh",
  "pincode": "221001",
  "latitude": 25.3176,
  "longitude": 82.9739,
  "bankAccountNumber": "1234567890123456",
  "bankIfscCode": "SBIN0001234",
  "upiId": "ramesh@upi"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Farmer profile saved successfully",
  "data": {
    "id": 1,
    "userId": 1,
    "fullName": "Ramesh Kumar",
    "village": "Sundarpur",
    "district": "Varanasi",
    "state": "Uttar Pradesh",
    "pincode": "221001",
    "bankAccountNumber": "************3456",
    "bankIfscCode": "SBIN0001234",
    "upiId": "ramesh@upi",
    "isProfileComplete": true
  }
}
```

---

#### GET /farmer/profile *(Protected)*
Get farmer profile.

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

---

### Buyer Module

#### POST /buyer/register *(Protected)*

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Request Body:**
```json
{
  "businessName": "Sharma Agro Traders",
  "gstNumber": "27AAPFU0939F1ZV",
  "panNumber": "AAPFU0939F",
  "addressLine1": "Shop No 5, Mandi Road",
  "city": "Lucknow",
  "state": "Uttar Pradesh",
  "pincode": "226001",
  "bankAccountNumber": "9876543210",
  "upiId": "sharma@upi"
}
```

---

#### GET /buyer/profile *(Protected)*

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

---

## 🧪 Quick Test with cURL

```bash
# 1. Send OTP (Farmer)
curl -X POST http://localhost:3000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","role":"farmer","name":"Ramesh Kumar"}'

# 2. Verify OTP (copy otp from above response)
curl -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","otp":"XXXX","role":"farmer"}'

# 3. Save Farmer Profile (copy token from above response)
curl -X POST http://localhost:3000/farmer/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"fullName":"Ramesh Kumar","village":"Sundarpur","district":"Varanasi","state":"Uttar Pradesh","pincode":"221001","bankIfscCode":"SBIN0001234","upiId":"ramesh@upi"}'

# 4. Get Farmer Profile
curl http://localhost:3000/farmer/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 5. Send OTP (Buyer)
curl -X POST http://localhost:3000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9123456780","role":"buyer","name":"Suresh Sharma"}'

# 6. Verify OTP (Buyer)
curl -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9123456780","otp":"XXXX","role":"buyer"}'

# 7. Save Buyer Profile
curl -X POST http://localhost:3000/buyer/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_BUYER_TOKEN_HERE" \
  -d '{"businessName":"Sharma Agro","city":"Lucknow","state":"Uttar Pradesh","pincode":"226001","upiId":"sharma@upi"}'
```

---

## 🔧 npm Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start server with nodemon (auto-restart) |
| `npm start` | Start server for production |
| `npm run prisma:generate` | Generate Prisma Client from schema |
| `npm run prisma:migrate` | Run migrations and create tables |

---

## 🔒 Plugging in a Real SMS Gateway

In `src/modules/auth/service.js`, find this comment block:

```js
// ─── MOCK SMS GATEWAY ───────────────────────────────────────────────────────
// TODO: Replace the logger.otp() call below with a real SMS gateway call.
```

Replace with your preferred provider:

**Fast2SMS (popular for India):**
```js
const axios = require('axios');
await axios.get('https://www.fast2sms.com/dev/bulkV2', {
  params: {
    authorization: process.env.FAST2SMS_KEY,
    variables_values: otp,
    route: 'otp',
    numbers: phone,
  }
});
```

**Twilio:**
```js
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH);
await client.messages.create({
  body: `Your OTP is: ${otp}`,
  from: process.env.TWILIO_PHONE,
  to: `+91${phone}`,
});
```

---

## 🚀 Deployment Checklist

- [ ] Set `NODE_ENV=production` in your hosting env
- [ ] Use a strong random `JWT_SECRET` (32+ chars)
- [ ] Set `DATABASE_URL` to your production PostgreSQL URL
- [ ] Run `npx prisma migrate deploy` (not `migrate dev`) in production
- [ ] Never expose OTP in production API responses
- [ ] Add rate limiting (e.g. `express-rate-limit`) on `/auth/send-otp`
