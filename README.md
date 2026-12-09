# Portfolio ของ Fin (Sirunpat Boonma)

เว็บ portfolio หน้าเดียว สร้างด้วย Vite + React + TypeScript เนื้อหาอยู่ในสองไฟล์คือ `src/data.ts` (ภาษาไทย) และ `src/data.en.ts` (ภาษาอังกฤษ) เว็บเปิดมาเป็นอังกฤษ มีปุ่มสลับเป็นไทยที่เมนูบนสุด และจำภาษาที่เลือกไว้

## รันในเครื่อง

```bash
npm install
npm run dev        # เปิดเว็บสำหรับแก้ไข
npm test           # เทสต์ย่อย (vitest)
npm run build      # สร้างไฟล์สำหรับ deploy ลงโฟลเดอร์ dist
npm run test:e2e   # เทสต์ในเบราว์เซอร์ (Playwright + axe) ต้องรัน `npx playwright install chromium` ครั้งแรก
```

## แก้เนื้อหา

แก้ที่ `src/data.ts` และ `src/data.en.ts` ให้ตรงกัน แล้วรัน `npm test` ตัวตรวจจะเตือนถ้า

- ทักษะไม่มีโปรเจกต์ที่มา (ยกเว้นกลุ่ม "เรียนรู้เอง")
- โปรเจกต์ไม่มีทักษะโยงถึง
- ลิงก์ไม่ใช่ `https://` หรือ `mailto:`
- ข้อความตรงกับค่าที่ตกลงกันไว้ไม่ครบ (GPAX, ลิงก์ติดต่อ, ฯลฯ)
- สองภาษามีโปรเจกต์ ทักษะ ลิงก์ หรือข้อความหน้าเว็บไม่ตรงกัน

ทักษะ CI/CD (GitHub Actions) อยู่ในกลุ่ม DevOps และอ้างว่ามาจาก SignLearn ก่อน push เว็บ ให้แน่ใจว่า workflow ของ SignLearn รันผ่านบน GitHub จริงแล้ว ถ้ายังไม่ผ่าน ให้ลบทักษะ `github-actions` ออกจากทั้งสองไฟล์และจากเทสต์ใน `src/content.test.ts`

## ใส่รูปจริง

วางไฟล์ในโฟลเดอร์ `public/images/` (ถ้าไม่มีไฟล์ เว็บจะขึ้นกล่อง "รอรูปจริง")

| ไฟล์ | ใช้ที่ไหน |
|---|---|
| `public/images/fin.jpg` | รูปถ่ายบนหน้าแรก (สัดส่วน 4:5 สวยสุด) |
| `public/images/projects/signlearn.jpg` | รูปหน้าจอ SignLearn ในหัวข้องาน |

## ใส่ Resume

วางไฟล์ PDF ใน `public/` เช่น `public/resume.pdf` แล้วเพิ่มบรรทัด `resumeHref: 'resume.pdf',` ใน `src/data.ts` ปุ่ม Resume จะกลายเป็นลิงก์ดาวน์โหลดเอง

## Deploy ขึ้น GitHub Pages

1. สร้าง repo เปล่าบน GitHub ใต้บัญชี `sirunpat-colla` (เช่นชื่อ `sirunpat-colla.github.io`) ไม่ติ๊ก README / .gitignore / license
2. ในโฟลเดอร์นี้รัน

   ```bash
   git remote add origin https://github.com/sirunpat-colla/ชื่อrepo.git
   git push -u origin main
   ```

3. บน GitHub ไปที่ Settings → Pages → Source เลือก **GitHub Actions**
4. ดูแท็บ Actions ถ้า job `test` และ `deploy` เป็นสีเขียว เว็บขึ้นแล้ว ที่อยู่เว็บอยู่ในหน้า Settings → Pages

workflow อยู่ที่ `.github/workflows/deploy.yml` ทำงานเมื่อ push เข้า `main`: เช็กชนิดข้อมูล รันเทสต์ build และรันเทสต์เบราว์เซอร์ ผ่านทั้งหมดจึง deploy

## Credits

Skill logos come from [Simple Icons](https://simpleicons.org) (CC0), bundled into the build so the page makes no outside requests. Line icons for techniques without a logo are drawn by hand in `src/lib/skillIcons.ts`.
