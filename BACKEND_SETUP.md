# Firebase Backend Setup Guide

## 📋 สิ่งที่สร้างเสร็จแล้ว

### 1. Firestore Services
- ✅ `src/services/firestore/users.ts` - User CRUD
- ✅ `src/services/firestore/franchises.ts` - Franchise CRUD
- ✅ `src/services/firestore/clinics.ts` - Clinic CRUD
- ✅ `src/services/firestore/branches.ts` - Branch CRUD
- ✅ `src/services/firestore/conversations.ts` - Conversation CRUD
- ✅ `src/services/firestore/messages.ts` - Message CRUD
- ✅ `src/services/firestore/customers.ts` - Customer CRUD
- ✅ `src/services/firestore/agents.ts` - Agent CRUD
- ✅ `src/services/firestore/subscriptions.ts` - Subscription CRUD

### 2. Security Rules
- ✅ `firestore.rules` - Multi-tenant isolation และ role-based access

### 3. Indexes
- ✅ `firestore.indexes.json` - Firestore indexes สำหรับ queries

### 4. Seed Data
- ✅ `src/utils/seedData.ts` - ข้อมูลตัวอย่างทั้งหมด
- ✅ `src/utils/initFirebase.ts` - Function สำหรับ seed data

### 5. AuthContext Integration
- ✅ อัพเดท AuthContext ให้ใช้ Firestore จริง
- ✅ Fetch user data และ subscription จาก Firestore

## 🚀 วิธี Setup

### Step 1: Setup Firebase Project

1. ไปที่ [Firebase Console](https://console.firebase.google.com/)
2. สร้างโปรเจกต์ใหม่
3. Enable Authentication:
   - ไปที่ Authentication > Sign-in method
   - Enable Email/Password
4. Enable Firestore:
   - ไปที่ Firestore Database
   - Create database (เริ่มต้นใน test mode)
   - เลือก location (แนะนำ: asia-southeast1 สำหรับไทย)

### Step 2: Deploy Security Rules

1. ติดตั้ง Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login:
```bash
firebase login
```

3. Initialize Firebase:
```bash
firebase init firestore
```

4. Deploy rules:
```bash
firebase deploy --only firestore:rules
```

5. Deploy indexes:
```bash
firebase deploy --only firestore:indexes
```

### Step 3: Setup Environment Variables

สร้างไฟล์ `.env`:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

หา config ได้ที่: Firebase Console > Project Settings > Your apps > Web app

### Step 4: Seed Data

1. เปิด browser console
2. รันคำสั่ง:
```javascript
initFirebase()
```

หรือสร้างหน้า admin เพื่อ seed data

## 📊 Collections Structure

```
users/
  {userId}/
    - email, displayName, role
    - franchiseId, clinicId, branchId
    - createdAt, lastLoginAt

franchises/
  {franchiseId}/
    - name, ownerId, status
    - createdAt, updatedAt

clinics/
  {clinicId}/
    - franchiseId, name, address, phone, email
    - status, createdAt, updatedAt

branches/
  {branchId}/
    - clinicId, name, address, phone, email
    - officeHours, services[]
    - status, createdAt, updatedAt

conversations/
  {conversationId}/
    - branchId, customerId, status, channel
    - lastMessageAt, createdAt

messages/
  {messageId}/
    - conversationId, sender, content
    - agentType, timestamp, metadata

customers/
  {customerId}/
    - branchId, name, phone, email, channel
    - tags[], createdAt, lastContactAt

agents/
  {agentId}/
    - branchId, agentType, enabled, tone
    - officeHours, settings, customPrompt

subscriptions/
  {subscriptionId}/
    - franchiseId, planId, status
    - startDate, endDate, createdAt
```

## 🔐 Security Rules Features

- ✅ Multi-tenant isolation (Branch A ไม่เห็น Branch B)
- ✅ Role-based access control
- ✅ Super Admin เข้าถึงได้ทั้งหมด
- ✅ Franchise Owner เห็นเฉพาะของตัวเอง
- ✅ Branch Admin เห็นเฉพาะสาขาของตัวเอง

## 📝 Seed Data ที่สร้าง

1. **Super Admin**
   - Email: `admin@clinicai.com`
   - Role: `super_admin`

2. **Franchise Owner**
   - Email: `owner@beautyclinic.com`
   - Role: `franchise_owner`

3. **Franchise**
   - Name: `Beauty Clinic Group`

4. **Clinic**
   - Name: `คลินิคความงาม ABC สาขาเซ็นทรัล`

5. **Branch**
   - Name: `สาขาสีลม`
   - Services: ทำเล็บ, ทำหน้า, นวดตัว

6. **Branch Admin**
   - Email: `admin@silom.beautyclinic.com`
   - Role: `branch_admin`

7. **Subscription**
   - Plan: `pro`
   - Status: `active`

8. **AI Agents**
   - 6 agents (general, followup, postcare, promotion, summary, insight)

9. **Customers**
   - 3 customers พร้อมข้อมูล

10. **Conversations & Messages**
    - 3 conversations พร้อม messages

## 🎯 Next Steps

1. ✅ Deploy Security Rules
2. ✅ Deploy Indexes
3. ✅ Seed Data
4. ✅ Test Authentication Flow
5. ✅ Test CRUD Operations
6. ⏳ Implement Real-time Listeners
7. ⏳ Implement Dashboard Stats Queries
8. ⏳ Implement Search & Filter

## 🐛 Troubleshooting

### Error: Missing or insufficient permissions
- ตรวจสอบ Security Rules ว่า deploy แล้ว
- ตรวจสอบว่า user มี role ที่ถูกต้อง

### Error: Index not found
- Deploy indexes: `firebase deploy --only firestore:indexes`
- หรือสร้าง index ใน Firebase Console

### Error: User not found
- ตรวจสอบว่า seed data รันแล้ว
- หรือสร้าง user ใหม่ผ่าน register

## 📚 Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firestore Indexes](https://firebase.google.com/docs/firestore/query-data/indexing)


