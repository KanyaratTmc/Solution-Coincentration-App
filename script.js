const cameraInput = document.getElementById('cameraInput');
const canvas = document.getElementById('imageCanvas');
const ctx = canvas.getContext('2d');
const chemicalSelect = document.getElementById('chemicalType');

cameraInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
        // 1. วาดภาพลง Canvas (ย่อขนาดเพื่อลดภาระเครื่อง)
        const scale = Math.min(500 / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // 2. เรียกฟังก์ชันประมวลผล
        processImage();
    };
});

function processImage() {
    // กำหนดพื้นที่สนใจ (ROI) ตรงกลางภาพ 20%
    const w = canvas.width;
    const h = canvas.height;
    const roiSize = Math.min(w, h) * 0.2; 
    const startX = (w - roiSize) / 2;
    const startY = (h - roiSize) / 2;

    // วาดกรอบสีเขียวแสดง ROI ให้ผู้ใช้เห็น
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 3;
    ctx.strokeRect(startX, startY, roiSize, roiSize);

    // ดึงข้อมูลพิกเซลใน ROI
    const imageData = ctx.getImageData(startX, startY, roiSize, roiSize);
    const data = imageData.data;
    
    let totalHue = 0;
    let totalSat = 0;
    let pixelCount = 0;

    // 3. วนลูปทุกพิกเซลเพื่อแปลง RGB -> HSV
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const hsv = rgbToHsv(r, g, b);
        totalHue += hsv.h;
        totalSat += hsv.s;
        pixelCount++;
    }

    // 4. หาค่าเฉลี่ย
    const avgHue = totalHue / pixelCount;
    const avgSat = totalSat / pixelCount;

    // 5. คำนวณความเข้มข้น (Calibration)
    // *** ตรงนี้คุณต้องเอาสมการ y = mx + c จากกราฟมาตรฐานมาใส่ ***
    let concentration = 0;
    const chemType = chemicalSelect.value;
    let rawValue = 0;

    if (chemType === 'MB') {
        // Methylene Blue: ความเข้มข้นสัมพันธ์กับ Hue หรือ Saturation
        // สมมติสมการ: Conc = (Saturation * 10) - 2 (ตัวอย่าง)
        rawValue = avgSat; 
        concentration = (avgSat * 100) * 0.5 + 1; // ใส่สูตรจริงที่นี่
    } else {
        // Rhodamine B
        rawValue = avgHue;
        concentration = (avgHue * 0.8) + 0.5; // ใส่สูตรจริงที่นี่
    }

    // แสดงผล
    document.getElementById('resultArea').classList.remove('hidden');
    document.getElementById('rawColor').innerText = `H: ${avgHue.toFixed(1)}, S: ${(avgSat*100).toFixed(1)}%`;
    document.getElementById('concentration').innerText = concentration.toFixed(2);
}

// ฟังก์ชันแปลง RGB เป็น HSV (สูตรมาตรฐานทางคอมพิวเตอร์กราฟิก)
function rgbToHsv(r, g, b) {
    r /= 255, g /= 255, b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, v = max;
    const d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max === min) {
        h = 0; 
    } else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: h * 360, s: s, v: v };
}