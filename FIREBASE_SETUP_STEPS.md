# 🔥 Firebase Setup Steps - คู่มือทีละขั้นตอน

## ✅ สิ่งที่ทำเสร็จแล้ว
- [x] สร้าง Firebase Project
- [x] Setup Google Analytics

## 📋 ขั้นตอนต่อไป (ทำตามลำดับ)

### Step 1: Enable Authentication (Email/Password)

1. ไปที่ Firebase Console
2. คลิก **Authentication** ในเมนูซ้าย
3. คลิก **Get started** (ถ้ายังไม่เคยเปิดใช้)
4. ไปที่แท็บ **Sign-in method**
5. คลิก **Email/Password**
6. เปิดใช้งาน:
   - ✅ Enable (Email/Password provider)
   - ✅ Enable (Email link - ถ้าต้องการ)
7. คลิก **Save**

### Step 2: Enable Firestore Database

1. ไปที่ **Firestore Database** ในเมนูซ้าย
2. คลิก **Create database**
3. เลือกโหมด:
   - **Start in test mode** (สำหรับ development)
   - หรือ **Start in production mode** (ถ้าต้องการ security rules ทันที)
4. เลือก **Location**: `asia-southeast1` (Singapore) หรือ `asia-southeast2` (Jakarta)
5. คลิก **Enable**

### Step 3: Get Firebase Config

1. ไปที่ **Project Settings** (ไอคอน ⚙️ ข้างชื่อโปรเจกต์)
2. เลื่อนลงไปที่ **Your apps**
3. คลิก **Web** (</> icon)
4. ตั้งชื่อ app: `ClinicAI Web`
5. คลิก **Register app**
6. **คัดลอก config** ที่แสดง (จะใช้ใน Step 4)

Config จะมีหน้าตาแบบนี้:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### Step 4: Setup Environment Variables

1. ในโปรเจกต์ frontend สร้างไฟล์ `.env` (ถ้ายังไม่มี)
2. ใส่ข้อมูลจาก Firebase config:

```env
VITE_FIREBASE_API_KEY=AIza... (จาก config)
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

3. **สำคัญ**: Restart dev server หลังจากสร้าง/แก้ไข `.env`

### Step 5: Install Firebase CLI (ถ้ายังไม่มี)

```bash
npm install -g firebase-tools
```

### Step 6: Login to Firebase

```bash
firebase login
```

จะเปิด browser ให้ login ด้วย Google account

### Step 7: Initialize Firebase Project

```bash
firebase init
```

เลือก:
- ✅ **Firestore**: Configure security rules and indexes files
- เลือก project ที่สร้างไว้
- ใช้ไฟล์ที่มีอยู่:
  - `firestore.rules` → **Yes**
  - `firestore.indexes.json` → **Yes**

### Step 8: Deploy Security Rules

```bash
firebase deploy --only firestore:rules
```

### Step 9: Deploy Indexes

```bash
firebase deploy --only firestore:indexes
```

**หมายเหตุ**: ถ้า Firebase บอกว่าต้องสร้าง index ให้:
1. คลิกลิงก์ที่ Firebase แสดง
2. Firebase จะสร้าง index ให้อัตโนมัติ
3. รอให้ index สร้างเสร็จ (ใช้เวลาสักครู่)

### Step 10: Seed Data (สร้างข้อมูลตัวอย่าง)

**วิธีที่ 1: ใช้หน้า Admin (แนะนำ)**
1. Start dev server: `npm run dev`
2. Login ด้วย account ที่สร้างใน Firebase Authentication
3. ไปที่ `/admin/seed`
4. คลิก "สร้างข้อมูลทั้งหมด"

**วิธีที่ 2: ใช้ Browser Console**
1. Start dev server: `npm run dev`
2. เปิด browser console (F12)
3. รัน: `initFirebase()`

### Step 11: Test Authentication

1. ไปที่ `/register`
2. สมัครสมาชิกใหม่
3. ตรวจสอบใน Firebase Console > Authentication ว่ามี user ใหม่
4. ตรวจสอบใน Firestore > users collection ว่ามี user document

## ✅ Checklist

- [ ] Enable Authentication (Email/Password)
- [ ] Enable Firestore Database
- [ ] Get Firebase Config
- [ ] Setup `.env` file
- [ ] Install Firebase CLI
- [ ] Login to Firebase
- [ ] Initialize Firebase project
- [ ] Deploy Security Rules
- [ ] Deploy Indexes
- [ ] Seed Data
- [ ] Test Authentication

## 🐛 Troubleshooting

### Error: Missing or insufficient permissions
- ตรวจสอบว่า Security Rules deploy แล้ว
- ตรวจสอบว่า user มี role ที่ถูกต้อง

### Error: Index not found
- Deploy indexes: `firebase deploy --only firestore:indexes`
- หรือสร้าง index ใน Firebase Console (คลิกลิงก์ที่ Firebase แสดง)

### Error: User not found
- ตรวจสอบว่า seed data รันแล้ว
- หรือสร้าง user ใหม่ผ่าน register

### Environment variables ไม่ทำงาน
- ตรวจสอบว่าไฟล์ชื่อ `.env` (ไม่ใช่ `.env.local` หรืออื่นๆ)
- Restart dev server หลังจากแก้ไข `.env`
- ตรวจสอบว่าใช้ `VITE_` prefix

## 📚 Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firestore Indexes](https://firebase.google.com/docs/firestore/query-data/indexing)


