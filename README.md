# ระบบตรวจวัดความเข้มข้นของสารละลายด้วย Image Processing (Smart Colorimeter PWA)
**Development of a Solution Concentration Measurement System using Image Processing**

> **กรณีศึกษา:** คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏอุตรดิตถ์  
> **จัดทำโดย:** นางสาวกัญญารัตน์ ธรรมโชติ (รหัสนักศึกษา 65042380103)

---

## 📖 เกี่ยวกับโครงงาน (About The Project)

โปรเจกต์นี้เป็น **เว็บแอปพลิเคชันแบบ PWA (Progressive Web Application)** ที่พัฒนาขึ้นเพื่อใช้ตรวจวัดความเข้มข้นของสารละลายทางเคมีด้วยเทคนิคการประมวลผลภาพ (Image Processing) ผ่านกล้องสมาร์ตโฟน โดยระบบจะทำการวิเคราะห์ค่าสี (Colorimetric Analysis) ในระบบ **HSV (Hue, Saturation, Value)** เพื่อคำนวณหาความเข้มข้นของสารละลายเป้าหมาย ทดแทนการใช้เครื่องมือราคาสูงในห้องปฏิบัติการ

### 🧪 สารเคมีที่รองรับ (Target Chemicals)
1.  **Methylene Blue:** วิเคราะห์ผ่านค่าความอิ่มตัวสี (Saturation) หรือค่า Hue ในช่องสีแดง/น้ำเงิน
2.  **Rhodamine B:** วิเคราะห์ผ่านค่า Hue หรือค่าความเข้มในช่องสีเขียว (Green Channel)

---

## ✨ ฟีเจอร์หลัก (Key Features)

* **PWA Support:** สามารถติดตั้งลงบนสมาร์ตโฟน (Android/iOS) ได้เหมือนแอปพลิเคชันพื้นฐาน และทำงานได้แม้ไม่มีอินเทอร์เน็ต (Offline Mode)
* **Real-time Image Processing:** ประมวลผลภาพถ่ายทันทีด้วย JavaScript (Client-side) ไม่ต้องส่งข้อมูลขึ้น Server
* **Auto ROI & Noise Reduction:** มีระบบตัดพื้นที่สนใจกึ่งกลางภาพ (Region of Interest) และลดสัญญาณรบกวนด้วย Gaussian Blur
* **HSV Color Space:** แปลงค่าสีจาก RGB เป็น HSV เพื่อความแม่นยำในการวัดค่าสีที่ทนทานต่อสภาพแสง
* **Responsive Design:** ออกแบบหน้าจอให้รองรับการใช้งานบนมือถือ (Mobile First)

---

## 🛠️ เทคโนโลยีที่ใช้ (Technology Stack)

* **Frontend:** HTML5, CSS3, JavaScript (Vanilla ES6+)
* **Image Processing:** Canvas API, Custom Algorithm for RGB to HSV Conversion
* **PWA Core:** Web App Manifest, Service Worker
* **Version Control:** Git & GitHub

---

## ⚙️ การติดตั้งและใช้งาน (Installation & Usage)

เนื่องจากเป็น Web Application คุณสามารถรันได้ทันทีโดยไม่ต้อง Compile โค้ดที่ซับซ้อน

### 1. การรันในเครื่อง (Local Development)
1.  Clone repository นี้ลงในเครื่อง
    ```sh
    git clone [https://github.com/yourusername/smart-colorimeter.git](https://github.com/yourusername/smart-colorimeter.git)
    ```
2.  เปิดโฟลเดอร์ด้วย **Visual Studio Code**
3.  ติดตั้ง Extension **"Live Server"**
4.  คลิกขวาที่ไฟล์ `index.html` แล้วเลือก **Open with Live Server**

### 2. การนำไปใช้จริง (Deployment)
แนะนำให้ใช้ **GitHub Pages** เพื่อให้รองรับ HTTPS (จำเป็นสำหรับการเปิดกล้องบนมือถือ)
1.  อัปโหลดไฟล์ขึ้น GitHub Repository
2.  ไปที่ Settings -> Pages
3.  เลือก Branch เป็น `main` -> กด Save
4.  นำลิงก์ที่ได้ไปเปิดบนสมาร์ตโฟน

---

## 📐 หลักการทำงานของอัลกอริทึม (Algorithm Workflow)

1.  **Image Acquisition:** รับภาพจากกล้องหรือไฟล์อัปโหลด
2.  **Pre-processing:**
    * ย่อขนาดภาพ (Resize) เพื่อลดภาระการประมวลผล
    * ตัดภาพเฉพาะจุดกึ่งกลาง (Crop ROI 20%) เพื่อตัดขอบแก้วและเงาสะท้อน
3.  **Color Space Conversion:** แปลงค่าสีพิกเซลใน ROI จาก RGB -> HSV
4.  **Analysis:** คำนวณค่าเฉลี่ยของ Hue (H) และ Saturation (S)
5.  **Quantification:** นำค่าเฉลี่ยเข้าสมการ Linear Regression ($y = mx + c$) เพื่อหาความเข้มข้น (ppm)

---

## ⚠️ การสอบเทียบ (Calibration)

**สำคัญ:** สูตรการคำนวณในไฟล์ `script.js` เป็นเพียงสูตรตัวอย่าง คุณต้องทำการสอบเทียบ (Calibration) กับสารละลายจริงก่อนใช้งาน
1.  เตรียมสารละลายมาตรฐาน (เช่น 1, 3, 5, 7, 10 ppm)
2.  ใช้แอปฯ วัดค่า Raw Data (Hue/Saturation) ของแต่ละความเข้มข้น
3.  นำข้อมูลไปสร้างกราฟมาตรฐานและหาสมการเส้นแนวโน้มใน Excel
4.  นำค่า Slope ($m$) และ Intercept ($c$) มาแก้ไขในฟังก์ชัน `processImage()` ในไฟล์ `script.js`

```javascript
// ตัวอย่างการแก้ไขสูตรใน script.js
if (chemType === 'MB') {
    // แก้ไขสูตรตามกราฟมาตรฐานที่คุณทดลองได้
    concentration = (avgSat * [ค่า slope]) + [ค่า intercept];
}