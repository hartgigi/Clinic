# 🛠️ Development Guide

## 📂 วิธีเปิดโปรเจกต์ใน VSCode

### วิธีที่ 1: ใช้ Workspace (แนะนำ) ⭐

1. **เปิด Workspace File:**
   - เปิด VSCode
   - File → Open Workspace from File...
   - เลือกไฟล์ `clinic-ai.code-workspace`
   - หรือ double-click ไฟล์ `clinic-ai.code-workspace`

2. **ผลลัพธ์:**
   - จะเห็นทั้ง Frontend และ Backend ใน sidebar
   - สามารถสลับไปมาระหว่างโปรเจกต์ได้ง่าย
   - Terminal สามารถรันได้หลายตัว

### วิธีที่ 2: เปิดแยก VSCode Windows

1. **Frontend:**
   ```bash
   cd clinic-ai-frontend
   code .
   ```

2. **Backend:**
   ```bash
   cd clinic-ai-backend
   code .
   ```

### วิธีที่ 3: เปิดใน VSCode เดียว (Add Folder)

1. เปิด VSCode
2. File → Add Folder to Workspace...
3. เลือก folder `clinic-ai-frontend`
4. File → Add Folder to Workspace...
5. เลือก folder `clinic-ai-backend`

## 🚀 วิธีรัน Development Servers

### ใช้ Workspace (แนะนำ)

1. **เปิด Terminal 1 (Frontend):**
   - คลิกขวาที่ `clinic-ai-frontend` → Open in Integrated Terminal
   - หรือ Terminal → New Terminal → เลือก folder `clinic-ai-frontend`
   - รัน: `npm run dev`

2. **เปิด Terminal 2 (Backend):**
   - Terminal → New Terminal → เลือก folder `clinic-ai-backend`
   - รัน: `npm run dev`

### ใช้ VSCode Tasks (อัตโนมัติ)

สร้างไฟล์ `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start Frontend",
      "type": "shell",
      "command": "npm run dev",
      "options": {
        "cwd": "${workspaceFolder:Frontend}"
      },
      "problemMatcher": []
    },
    {
      "label": "Start Backend",
      "type": "shell",
      "command": "npm run dev",
      "options": {
        "cwd": "${workspaceFolder:Backend}"
      },
      "problemMatcher": []
    },
    {
      "label": "Start All",
      "dependsOn": ["Start Frontend", "Start Backend"],
      "problemMatcher": []
    }
  ]
}
```

รันด้วย: Terminal → Run Task → Start All

## 📁 โครงสร้าง Workspace

```
VSCode Workspace
├── Frontend (clinic-ai-frontend/)
│   ├── src/
│   ├── package.json
│   └── ...
└── Backend (clinic-ai-backend/)
    ├── src/
    ├── package.json
    └── ...
```

## 💡 Tips

### 1. ใช้ Integrated Terminal
- Terminal → New Terminal
- สามารถเปิดได้หลาย terminal
- แต่ละ terminal สามารถเลือก folder ได้

### 2. ใช้ VSCode Multi-root Workspace
- เปิดทั้งสองโปรเจกต์พร้อมกัน
- Search, Find/Replace ทำงานข้ามโปรเจกต์
- Git ทำงานแยกกัน

### 3. ใช้ Terminal Split
- คลิกขวาที่ terminal tab → Split Terminal
- รัน frontend และ backend พร้อมกัน

### 4. ใช้ VSCode Tasks
- สร้าง task สำหรับรันทั้งสอง
- กด F5 หรือ Ctrl+Shift+P → Run Task

## 🔧 Configuration

### Frontend Port
- Default: `http://localhost:5173`
- เปลี่ยนใน `vite.config.ts`

### Backend Port
- Default: `http://localhost:3000`
- เปลี่ยนใน `.env` (PORT=3000)

## ✅ Checklist

- [ ] เปิด Workspace file (`clinic-ai.code-workspace`)
- [ ] ดูทั้ง Frontend และ Backend ใน sidebar
- [ ] เปิด Terminal สำหรับ Frontend
- [ ] เปิด Terminal สำหรับ Backend
- [ ] รัน `npm run dev` ในทั้งสอง terminal
- [ ] ตรวจสอบว่า frontend รันที่ port 5173
- [ ] ตรวจสอบว่า backend รันที่ port 3000

## 🐛 Troubleshooting

### Terminal ไม่เห็น folder
- Terminal → New Terminal
- เลือก folder จาก dropdown

### Port ถูกใช้แล้ว
- หยุด process ที่ใช้ port นั้น
- หรือเปลี่ยน port ใน config

### Workspace ไม่โหลด
- ปิด VSCode
- เปิดใหม่ด้วย workspace file


