# ClinicAI Frontend

AI Chatbot SaaS สำหรับธุรกิจคลินิคความงาม, ทันตกรรม และสปา ในประเทศไทย

## 🚀 Tech Stack

- **React 19** + **TypeScript**
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Recharts** - Charts
- **Firebase** - Authentication & Firestore
- **Axios** - HTTP client

## 📁 โครงสร้างโปรเจกต์

```
src/
├── components/          # Reusable components
│   ├── Layout/         # Layout components (PublicLayout, AppLayout)
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── pages/              # Page components
│   ├── Public/        # Public pages (Landing, Features, Pricing, Login, Register)
│   ├── App/           # App pages (Dashboard, Conversations, Agents, Branches, Clinics)
│   └── Admin/         # Admin pages
├── services/           # API services
│   └── api.ts         # API contracts
├── types/              # TypeScript types
│   └── index.ts
├── utils/              # Utility functions
│   └── constants.ts
└── config/             # Configuration
    └── firebase.ts
```

## 🏗️ Architecture

### Multi-tenant Structure
- **Franchise** → **Clinic** → **Branch**
- ข้อมูลแยกกันชัดเจนตาม Branch
- รองรับโครงสร้างแฟรนไชส์

### User Roles
- **Super Admin** - ผู้ดูแลระบบ SaaS
- **Franchise Owner** - เจ้าของแฟรนไชส์
- **Branch Admin** - ผู้ดูแลสาขา

### Routing
- `/` - Landing Page
- `/features` - Features Page
- `/pricing` - Pricing Page
- `/login` - Login
- `/register` - Register
- `/app/*` - Protected app routes (require subscription)
- `/admin/*` - Admin routes

## 🔧 Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_API_BASE_URL=http://localhost:3000/api
```

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## 📝 Features

### Public Website
- ✅ Landing Page
- ✅ Features Page
- ✅ Pricing Page
- ✅ Login/Register

### Web App (หลัง Login)
- ✅ Dashboard with charts
- ✅ Conversation Management
- ✅ AI Agent Settings
- ✅ Branch/Clinic Management

### Admin Panel
- ✅ Admin Dashboard
- ✅ Clinic Management

## 🔐 Security

- Protected routes with authentication
- Multi-tenant data isolation
- Role-based access control
- Firebase Security Rules (to be implemented in backend)

## 📊 API Contracts

API contracts are defined in `src/services/api.ts`. These are interfaces that the backend should implement.

## 🎨 UI/UX

- Modern, clean design
- Responsive (mobile-first)
- Thai language support
- Accessible components

## 🚧 TODO

- [ ] Connect to actual Firebase backend
- [ ] Implement real API calls
- [ ] Add error handling
- [ ] Add loading states
- [ ] Add form validation
- [ ] Add unit tests
- [ ] Add E2E tests

## 📄 License

Proprietary
