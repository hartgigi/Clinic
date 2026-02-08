# ClinicAI Frontend - Architecture Documentation

## 📐 โครงสร้างระบบ

### Multi-tenant Architecture

```
Franchise (แบรนด์/เครือ)
  └── Clinic (คลินิค)
      └── Branch (สาขา)
          ├── Conversations (แชท)
          ├── Customers (ลูกค้า)
          ├── Agents (AI Agents)
          └── Services (บริการ)
```

### Data Isolation

- **ข้อมูลแยกกันชัดเจน** ตาม Branch
- Branch A ไม่เห็นข้อมูล Branch B
- Franchise Owner เห็นภาพรวมทุกสาขา
- Branch Admin เห็นเฉพาะสาขาของตัวเอง

## 🔐 Authentication & Authorization

### User Roles

1. **Super Admin**
   - ดูคลินิคทั้งหมด
   - เปิด/ปิด subscription
   - ดู usage และค่าใช้จ่าย AI

2. **Franchise Owner**
   - จัดการ Franchise, Clinic, Branch
   - ดูภาพรวมทุกสาขา
   - ตั้งค่า AI Agents

3. **Branch Admin**
   - จัดการเฉพาะ Branch ของตัวเอง
   - ดูแชทและลูกค้า
   - ตั้งค่า AI Agents ของสาขา

### Authentication Flow

```
1. User registers → Firebase Auth
2. Check subscription status
3. If no subscription → Redirect to /pricing
4. If has subscription → Redirect to /app/dashboard
```

## 🎨 Frontend Structure

### Public Website (ไม่ต้อง Login)

- `/` - Landing Page
- `/features` - Features Page
- `/pricing` - Pricing Page
- `/login` - Login
- `/register` - Register

### Web App (หลัง Login, ต้องมี Subscription)

- `/app/dashboard` - Dashboard พร้อมกราฟ
- `/app/conversations` - จัดการแชท
- `/app/agents` - ตั้งค่า AI Agents
- `/app/branches` - จัดการสาขา
- `/app/clinics` - จัดการคลินิค

### Admin Panel

- `/admin/dashboard` - Admin Dashboard
- `/admin/clinics` - จัดการคลินิคทั้งหมด

## 🤖 AI Agents

### Agent Types

1. **General** - ตอบคำถามทั่วไป
2. **Follow-up** - ติดตามลูกค้าที่ยังไม่ได้จอง
3. **Post-care** - ติดตามหลังทำบริการ
4. **Promotion** - ส่งโปรโมชัน
5. **Summary** - สรุปรายวัน
6. **Insight** - Market Insight

### Agent Configuration

- **Enabled/Disabled** - เปิด/ปิด Agent
- **Tone** - เป็นกันเอง, สุภาพ, สบาย ๆ
- **Office Hours** - เวลาทำงาน
- **Auto Reply** - ตอบอัตโนมัติ
- **Follow-up Delay** - หน่วงเวลาก่อน Follow-up

## 📊 Dashboard Features

### Stats Cards

- แชททั้งหมด
- แชทใหม่วันนี้
- แชทที่กำลังติดตาม
- นัดหมายที่จองแล้ว
- ลูกค้าใหม่
- Follow-up ค้าง

### Charts

- Line Chart: แชทและลูกค้า (รายวัน/สัปดาห์/เดือน)
- Bar Chart: นัดหมายที่จอง

### Filters

- เลือกดูตาม: Franchise / Clinic / Branch
- เลือกช่วงเวลา: รายวัน / รายสัปดาห์ / รายเดือน

## 💬 Conversation Management

### Status

- **new** - แชทใหม่
- **following** - กำลังติดตาม
- **booked** - จองแล้ว
- **done** - เสร็จสิ้น

### Channels

- Web Chat
- LINE
- Facebook Messenger
- Instagram
- TikTok

## 🏢 Branch/Clinic Management

### Branch

- เพิ่ม/แก้ไข/ลบสาขา
- ตั้งค่า Office Hours
- จัดการ Services
- Assign ผู้ใช้

### Clinic

- เพิ่ม/แก้ไข/ลบคลินิค
- ดูสาขาทั้งหมด
- จัดการข้อมูลคลินิค

## 🔌 API Contracts

API contracts ถูกกำหนดไว้ใน `src/services/api.ts`

### Endpoints Structure

```
/franchises
/clinics
/branches
/conversations
/agents
/dashboard/stats
/dashboard/chart
/subscriptions
/admin/clinics
/admin/usage
```

## 🎯 Next Steps (Backend)

1. **Firebase Setup**
   - Firestore collections
   - Security Rules
   - Cloud Functions

2. **API Implementation**
   - Express.js backend
   - RESTful API
   - Authentication middleware

3. **AI Integration**
   - Claude API integration
   - Prompt engineering
   - Agent logic

4. **Webhook Integration**
   - LINE Webhook
   - Facebook Webhook
   - Instagram Webhook
   - TikTok Webhook

## 📝 Code Quality

- ✅ TypeScript strict mode
- ✅ Type-safe API contracts
- ✅ Component-based architecture
- ✅ Reusable components
- ✅ Clean code structure
- ✅ No hardcoded business logic

## 🚀 Performance

- Code splitting (to be implemented)
- Lazy loading (to be implemented)
- Image optimization (to be implemented)
- Caching strategy (to be implemented)

