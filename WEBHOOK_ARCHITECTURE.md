# Webhook Architecture สำหรับ AI Chatbot

## 📐 สถาปัตยกรรมระบบ

```
┌─────────────┐
│   ลูกค้า     │
│ (LINE/FB/IG)│
└──────┬──────┘
       │ ส่งข้อความ
       ▼
┌─────────────────────────────────┐
│   Platform (LINE/Facebook/etc)   │
└──────┬───────────────────────────┘
       │ Webhook POST
       ▼
┌─────────────────────────────────┐
│      Backend Server              │
│  (Node.js + Express)             │
│                                  │
│  POST /webhook/line              │
│  POST /webhook/facebook          │
│  POST /webhook/instagram         │
│  POST /webhook/tiktok            │
└──────┬───────────────────────────┘
       │
       ├─► บันทึกข้อความ → Firestore
       │
       ├─► ส่งให้ AI (Claude API)
       │
       └─► AI ตอบกลับ → ส่งกลับไป Platform
```

## 🔄 Flow การทำงาน

### 1. ลูกค้าส่งข้อความ
- ลูกค้าส่งข้อความผ่าน LINE/Facebook/Instagram/TikTok
- Platform ส่ง webhook POST request มาที่ Backend

### 2. Backend รับข้อความ
```javascript
// Example: /webhook/line
app.post('/webhook/line', async (req, res) => {
  const { events } = req.body;
  
  for (const event of events) {
    if (event.type === 'message') {
      const userId = event.source.userId;
      const message = event.message.text;
      
      // 1. บันทึกข้อความใน Firestore
      await saveMessage(userId, message, 'user', 'line');
      
      // 2. ส่งให้ AI ตอบกลับ
      const aiResponse = await getAIResponse(message, userId);
      
      // 3. ส่งข้อความกลับไป LINE
      await sendLineMessage(userId, aiResponse);
      
      // 4. บันทึกข้อความ AI
      await saveMessage(userId, aiResponse, 'ai', 'line');
    }
  }
  
  res.status(200).send('OK');
});
```

### 3. AI ตอบกลับ
- ใช้ Claude API เพื่อสร้างข้อความตอบกลับ
- ใช้ Agent Config จาก Firestore (tone, context, etc.)
- ส่งข้อความกลับไปยัง Platform

### 4. บันทึกในระบบ
- ข้อความทั้งหมดถูกบันทึกใน Firestore
- Frontend (เว็บคลินิค) สามารถดูได้ทันที

## 🔧 Backend Implementation

### Required Endpoints

#### 1. LINE Webhook
```
POST /webhook/line
```
- รับ webhook จาก LINE
- Verify signature
- Process message events
- ส่งข้อความกลับ

#### 2. Facebook Webhook
```
GET /webhook/facebook?hub.verify_token=...
POST /webhook/facebook
```
- GET: Webhook verification
- POST: รับ messages

#### 3. Instagram Webhook
```
GET /webhook/instagram?hub.verify_token=...
POST /webhook/instagram
```
- GET: Webhook verification
- POST: รับ messages

#### 4. TikTok Webhook
```
POST /webhook/tiktok
```
- รับ webhook จาก TikTok

### Required Services

#### 1. Message Service
```javascript
// บันทึกข้อความใน Firestore
async function saveMessage(
  customerId: string,
  content: string,
  sender: 'user' | 'ai',
  channel: string,
  branchId: string
) {
  // สร้างหรืออัพเดท Conversation
  // สร้าง Message document
}
```

#### 2. AI Service
```javascript
// ส่งข้อความให้ Claude API
async function getAIResponse(
  userMessage: string,
  customerId: string,
  branchId: string
) {
  // ดึง Agent Config จาก Firestore
  // สร้าง prompt
  // เรียก Claude API
  // return response
}
```

#### 3. Platform Services
```javascript
// ส่งข้อความกลับไป LINE
async function sendLineMessage(userId: string, message: string) {
  // ใช้ LINE Messaging API
}

// ส่งข้อความกลับไป Facebook
async function sendFacebookMessage(psid: string, message: string) {
  // ใช้ Facebook Graph API
}
```

## 📋 Configuration ที่ต้องเก็บใน Firestore

### Webhook Config Collection
```typescript
interface WebhookConfig {
  branchId: string;
  channel: 'line' | 'facebook' | 'instagram' | 'tiktok';
  enabled: boolean;
  webhookUrl: string;
  accessToken?: string;
  secretKey?: string;
  verifyToken?: string;
  pageId?: string;
  status: 'connected' | 'disconnected';
}
```

## 🔐 Security

### 1. Webhook Verification
- LINE: Verify signature ด้วย Channel Secret
- Facebook: Verify token ใน GET request
- Instagram: Verify token ใน GET request

### 2. Access Token Storage
- เก็บใน Firestore (encrypted)
- หรือใช้ Firebase Secret Manager

## 📝 Next Steps

1. **สร้าง Backend Server**
   - Node.js + Express
   - Deploy บน Cloud Run / App Engine / VPS

2. **ตั้งค่า Webhook URLs**
   - LINE: ไปที่ LINE Developers Console
   - Facebook: ไปที่ Facebook Developers
   - Instagram: ไปที่ Facebook Developers (Instagram)

3. **ทดสอบ Webhook**
   - ใช้ ngrok สำหรับ local development
   - ทดสอบส่งข้อความจริง

4. **Integrate AI**
   - ใช้ Claude API
   - ใช้ Agent Config จาก Firestore

## 🔗 Resources

- [LINE Messaging API](https://developers.line.biz/en/docs/messaging-api/)
- [Facebook Messenger Platform](https://developers.facebook.com/docs/messenger-platform/)
- [Instagram Messaging](https://developers.facebook.com/docs/instagram-platform/)
- [Claude API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)


