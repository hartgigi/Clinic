# Google Maps API Setup

## ขั้นตอนการตั้งค่า Google Maps API

### 1. สร้าง Google Cloud Project
1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. สร้างโปรเจกต์ใหม่หรือเลือกโปรเจกต์ที่มีอยู่
3. เปิดใช้งาน **Maps JavaScript API** และ **Places API**

### 2. สร้าง API Key
1. ไปที่ **APIs & Services** > **Credentials**
2. คลิก **Create Credentials** > **API Key**
3. คัดลอก API Key ที่ได้

### 3. ตั้งค่า API Key ใน .env
เพิ่ม API Key ในไฟล์ `.env`:

```env
VITE_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
```

### 4. ตั้งค่า API Restrictions (แนะนำ)
1. ไปที่ **APIs & Services** > **Credentials**
2. คลิกที่ API Key ที่สร้าง
3. ตั้งค่า **Application restrictions**:
   - เลือก **HTTP referrers (web sites)**
   - เพิ่ม referrer: `http://localhost:*` (สำหรับ development)
   - เพิ่ม referrer: `https://yourdomain.com/*` (สำหรับ production)
4. ตั้งค่า **API restrictions**:
   - เลือก **Restrict key**
   - เลือก **Maps JavaScript API** และ **Places API**

### 5. ตรวจสอบการใช้งาน
- หน้า Register จะโหลด Google Maps script อัตโนมัติเมื่อเข้าสู่ Step 2
- ฟิลด์ที่อยู่จะแสดง Google Places Autocomplete
- พิมพ์ที่อยู่แล้วเลือกจาก suggestions

## หมายเหตุ
- Google Maps API มี free tier (200 USD credit ต่อเดือน)
- สำหรับ production ควรตั้งค่า billing และ restrictions ให้เหมาะสม
- API Key ควรเก็บเป็นความลับและไม่ commit ลง git


