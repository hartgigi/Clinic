# 🎯 วิธีเปิดโปรเจกต์ใน Cursor

## ✅ ใช้ Workspace File (เหมือน VSCode)

Cursor รองรับ VSCode workspace format 100%! 

### วิธีเปิด:

1. **เปิด Cursor**
2. **File → Open Workspace from File...**
   - หรือ `Ctrl+K Ctrl+O` (Windows/Linux)
   - หรือ `Cmd+K Cmd+O` (Mac)
3. **เลือกไฟล์ `clinic-ai.code-workspace`**
   - อยู่ใน folder `clinic-ai-frontend`
4. **จะเห็นทั้ง Frontend และ Backend ใน sidebar!**

### หรือ Double-click:

1. ไปที่ folder `clinic-ai-frontend`
2. Double-click ไฟล์ `clinic-ai.code-workspace`
3. Cursor จะเปิด workspace อัตโนมัติ

## 🚀 วิธีรัน Development Servers

### ใช้ Terminal ใน Cursor:

1. **Terminal 1 (Frontend):**
   - กด `` Ctrl+` `` (backtick) เพื่อเปิด Terminal
   - หรือ Terminal → New Terminal
   - เลือก folder "Frontend" จาก dropdown
   - รัน: `npm run dev`

2. **Terminal 2 (Backend):**
   - Terminal → New Terminal (อีกตัว)
   - หรือกด `` Ctrl+Shift+` ``
   - เลือก folder "Backend" จาก dropdown
   - รัน: `cd ../clinic-ai-backend` แล้ว `npm run dev`

### ใช้ Tasks (อัตโนมัติ):

1. กด `Ctrl+Shift+P` (หรือ `Cmd+Shift+P` บน Mac)
2. พิมพ์: `Tasks: Run Task`
3. เลือก: `Start All (Frontend + Backend)`
4. จะรันทั้งสองพร้อมกัน!

## 📁 สิ่งที่เห็นใน Cursor

```
EXPLORER
├── Frontend
│   ├── src/
│   ├── package.json
│   └── ...
└── Backend
    ├── src/
    ├── package.json
    └── ...
```

## 💡 Tips สำหรับ Cursor

### 1. ใช้ Cursor AI กับทั้งสองโปรเจกต์
- Cursor AI ทำงานได้กับทั้ง Frontend และ Backend
- สามารถถามเกี่ยวกับ code ในทั้งสองโปรเจกต์ได้

### 2. ใช้ Composer Mode
- กด `Ctrl+I` เพื่อเปิด Composer
- สามารถแก้ไข code ในทั้ง Frontend และ Backend พร้อมกัน

### 3. ใช้ Chat
- กด `Ctrl+L` เพื่อเปิด Chat
- ถามเกี่ยวกับ code ในทั้งสองโปรเจกต์

### 4. Multi-terminal
- เปิดได้หลาย terminal
- แต่ละ terminal สามารถเลือก folder ได้
- Split terminal: คลิกขวาที่ terminal tab → Split Terminal

## ✅ Checklist

- [ ] เปิด `clinic-ai.code-workspace` ใน Cursor
- [ ] เห็นทั้ง Frontend และ Backend ใน sidebar
- [ ] เปิด Terminal สำหรับ Frontend
- [ ] เปิด Terminal สำหรับ Backend
- [ ] รัน `npm run dev` ในทั้งสอง terminal
- [ ] ตรวจสอบว่า frontend รันที่ `http://localhost:5173`
- [ ] ตรวจสอบว่า backend รันที่ `http://localhost:3000`

## 🎨 Cursor Features ที่ใช้ได้

### 1. AI Chat (`Ctrl+L`)
- ถามเกี่ยวกับ code ในทั้ง Frontend และ Backend
- Cursor จะเข้าใจ context จากทั้งสองโปรเจกต์

### 2. Composer (`Ctrl+I`)
- แก้ไข code ในทั้งสองโปรเจกต์พร้อมกัน
- สร้าง features ใหม่ที่ต้องใช้ทั้ง Frontend และ Backend

### 3. Inline Edit (`Ctrl+K`)
- แก้ไข code แบบ inline
- ทำงานได้กับทั้ง Frontend และ Backend

### 4. Codebase Indexing
- Cursor จะ index code ทั้ง Frontend และ Backend
- ทำให้ AI เข้าใจ context ได้ดีขึ้น

## 🔧 Keyboard Shortcuts

| Action | Windows/Linux | Mac |
|--------|---------------|-----|
| Open Workspace | `Ctrl+K Ctrl+O` | `Cmd+K Cmd+O` |
| New Terminal | `` Ctrl+` `` | `` Cmd+` `` |
| Split Terminal | `Ctrl+\` | `Cmd+\` |
| Open Chat | `Ctrl+L` | `Cmd+L` |
| Open Composer | `Ctrl+I` | `Cmd+I` |
| Inline Edit | `Ctrl+K` | `Cmd+K` |

## 🐛 Troubleshooting

### Workspace ไม่โหลด
- ปิด Cursor
- เปิดใหม่ด้วย workspace file

### Terminal ไม่เห็น folder
- Terminal → New Terminal
- เลือก folder จาก dropdown (ด้านบน terminal)

### Port ถูกใช้แล้ว
- หยุด process ที่ใช้ port นั้น
- หรือเปลี่ยน port ใน config

## 📝 หมายเหตุ

- ✅ Cursor ใช้ format เดียวกับ VSCode
- ✅ Workspace file ใช้ได้ทั้ง VSCode และ Cursor
- ✅ Tasks ทำงานเหมือนกัน
- ✅ Extensions ที่ใช้ได้กับ VSCode ใช้ได้กับ Cursor ด้วย

## 🎉 พร้อมใช้งาน!

ตอนนี้คุณสามารถ:
- เปิดทั้ง Frontend และ Backend ใน Cursor เดียว
- ใช้ Cursor AI กับทั้งสองโปรเจกต์
- รัน development servers พร้อมกัน
- แก้ไข code ในทั้งสองโปรเจกต์ได้เลย!


