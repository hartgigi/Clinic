# Backend Setup Guide

## 📁 โครงสร้าง Backend

```
clinic-ai-backend/
├── src/
│   ├── config/
│   │   ├── firebase.ts      # Firebase Admin SDK
│   │   └── claude.ts         # Claude API client
│   ├── services/
│   │   ├── aiService.ts      # AI response service
│   │   └── messageService.ts # Message & conversation management
│   ├── webhooks/
│   │   ├── line.ts           # LINE webhook handler
│   │   ├── facebook.ts       # Facebook webhook handler
│   │   └── web.ts            # Web chat API
│   ├── routes/
│   │   └── webhooks.ts       # Webhook routes
│   └── index.ts              # Main server file
├── .env.example
├── tsconfig.json
├── package.json
└── README.md
```

## 🚀 Setup Steps

### 1. Install Dependencies

```bash
cd clinic-ai-backend
npm install
```

### 2. Setup Environment Variables

สร้างไฟล์ `.env` จาก `.env.example`:

```env
PORT=3000
NODE_ENV=development

# Firebase Admin SDK
FIREBASE_PROJECT_ID=clinic-ai-system
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@clinic-ai-system.iam.gserviceaccount.com"

# Claude API
ANTHROPIC_API_KEY="sk-ant-..."

# LINE
LINE_CHANNEL_SECRET="..."
LINE_CHANNEL_ACCESS_TOKEN="..."

# Facebook
FACEBOOK_VERIFY_TOKEN="your-verify-token"
FACEBOOK_PAGE_ACCESS_TOKEN="..."
```

### 3. Get Firebase Service Account

1. ไปที่ [Firebase Console](https://console.firebase.google.com/)
2. เลือก project `clinic-ai-system`
3. ไปที่ Project Settings → Service Accounts
4. คลิก "Generate new private key"
5. Download JSON file
6. Copy `private_key` และ `client_email` ไปใส่ใน `.env`

### 4. Get Claude API Key

1. ไปที่ [Anthropic Console](https://console.anthropic.com/)
2. สร้าง API key
3. Copy ไปใส่ใน `.env`

### 5. Get LINE Credentials

1. ไปที่ [LINE Developers Console](https://developers.line.biz/)
2. สร้าง Provider และ Channel
3. Copy Channel Secret และ Channel Access Token

### 6. Get Facebook Credentials

1. ไปที่ [Facebook Developers](https://developers.facebook.com/)
2. สร้าง App และ Page
3. Generate Page Access Token
4. ตั้งค่า Verify Token

### 7. Run Development Server

```bash
npm run dev
```

Server จะรันที่ `http://localhost:3000`

### 8. Test with ngrok (สำหรับ local development)

```bash
# Install ngrok
npm install -g ngrok

# Expose local server
ngrok http 3000
```

ใช้ ngrok URL สำหรับตั้งค่า webhook ใน LINE/Facebook

## 📡 Webhook Endpoints

### LINE
- **POST** `https://your-domain.com/webhook/line`
- ตั้งค่าใน LINE Developers Console → Webhook URL

### Facebook
- **GET/POST** `https://your-domain.com/webhook/facebook`
- ตั้งค่าใน Facebook Developers → Webhooks

### Instagram
- **GET/POST** `https://your-domain.com/webhook/instagram`
- ตั้งค่าใน Facebook Developers → Instagram Messaging

### Web Chat
- **POST** `https://your-domain.com/webhook/web`
- Body: `{ message, branchId, customerId?, conversationId? }`

## 🚀 Deployment

### Deploy to Cloud Run (Recommended)

```bash
# Build
npm run build

# Deploy
gcloud run deploy clinic-ai-backend \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars "FIREBASE_PROJECT_ID=clinic-ai-system,..."
```

### Deploy to VPS

```bash
# Build
npm run build

# Use PM2
pm2 start dist/index.js --name clinic-ai-backend
pm2 save
```

## ✅ Checklist

- [ ] Install dependencies
- [ ] Setup `.env` file
- [ ] Get Firebase Service Account
- [ ] Get Claude API Key
- [ ] Get LINE credentials
- [ ] Get Facebook credentials
- [ ] Test locally with ngrok
- [ ] Deploy to production
- [ ] Configure webhooks in platforms

## 🔧 Troubleshooting

### Firebase Admin SDK Error
- ตรวจสอบว่า `FIREBASE_PRIVATE_KEY` มี `\n` ถูกต้อง
- ตรวจสอบว่า `FIREBASE_CLIENT_EMAIL` ถูกต้อง

### Claude API Error
- ตรวจสอบว่า API key ถูกต้อง
- ตรวจสอบว่า account มี credit

### Webhook Not Receiving
- ตรวจสอบว่า URL เป็น HTTPS (webhook ต้องใช้ HTTPS)
- ตรวจสอบ signature verification
- ดู logs ใน console

## 📚 Next Steps

1. ตั้งค่า webhook URLs ในแต่ละ platform
2. ทดสอบส่งข้อความจริง
3. Monitor logs และ errors
4. Optimize AI prompts
5. Add analytics tracking


