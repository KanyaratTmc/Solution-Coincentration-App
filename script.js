const cameraInput = document.getElementById('cameraInput');
const processingCanvas = document.getElementById('processingCanvas');
const ctx = processingCanvas.getContext('2d');
const chemicalSelect = document.getElementById('chemicalType');
const resultsTable = document.getElementById('resultsTable');

// ตัวแปรเก็บข้อมูลสำหรับกราฟ
let chartInstance = null;
let dataPoints = []; // เก็บค่า { label: 'Time 1', y: concentration }

// เริ่มต้นกราฟว่างๆ
initChart();

cameraInput.addEventListener('change', async function(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // วนลูปประมวลผลทีละรูป
    for (let i = 0; i < files.length; i++) {
        await processSingleImage(files[i], dataPoints.length + 1);
    }
    
    // อัปเดตกราฟหลังจากประมวลผลเสร็จ
    updateChart();
    // เคลียร์ input เพื่อให้เลือกไฟล์เดิมซ้ำได้ถ้าต้องการ
    cameraInput.value = '';
});

function processSingleImage(file, index) {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        img.onload = () => {
            // 1. วาดลง Canvas
            const scale = Math.min(500 / img.width, 1);
            processingCanvas.width = img.width * scale;
            processingCanvas.height = img.height * scale;
            ctx.drawImage(img, 0, 0, processingCanvas.width, processingCanvas.height);

            // 2. วิเคราะห์ HSV (Logic เดิม)
            const hsv = getAverageHSV();
            
            // 3. คำนวณความเข้มข้น (Calibration Formula)
            // *** ต้องแก้สมการตรงนี้ตามผลการทดลองจริง ***
            let concentration = 0;
            if (chemicalSelect.value === 'MB') {
                // ตัวอย่างสมการ MB: Conc = (Sat * 20)
                concentration = (hsv.s * 100) * 0.2; 
            } else {
                // ตัวอย่างสมการ RhB: Conc = (Hue * 0.5)
                concentration = hsv.h * 0.1;
            }

            // 4. บันทึกข้อมูล
            const resultData = {
                time: `Time ${index}`,
                conc: parseFloat(concentration.toFixed(2)),
                hue: hsv.h.toFixed(1),
                sat: (hsv.s * 100).toFixed(1)
            };
            
            dataPoints.push(resultData);
            addResultToTable(resultData, img.src);
            
            resolve(); // บอกว่ารูปนี้เสร็จแล้ว ไปรูปต่อไปได้
        };
    });
}

function getAverageHSV() {
    // ตัด ROI 20% ตรงกลาง
    const w = processingCanvas.width;
    const h = processingCanvas.height;
    const roiSize = Math.min(w, h) * 0.2;
    const startX = (w - roiSize) / 2;
    const startY = (h - roiSize) / 2;

    const imageData = ctx.getImageData(startX, startY, roiSize, roiSize);
    const data = imageData.data;
    
    let totalHue = 0, totalSat = 0, count = 0;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i+1], b = data[i+2];
        const hsv = rgbToHsv(r, g, b);
        totalHue += hsv.h;
        totalSat += hsv.s;
        count++;
    }
    return { h: totalHue / count, s: totalSat / count };
}

// ฟังก์ชันแปลง RGB -> HSV
function rgbToHsv(r, g, b) {
    r /= 255, g /= 255, b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, v = max;
    const d = max - min;
    s = max === 0 ? 0 : d / max;
    if (max === min) { h = 0; } 
    else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: h * 360, s: s, v: v };
}

// --- ส่วนจัดการกราฟ (Chart.js) ---
function initChart() {
    const ctxChart = document.getElementById('concentrationChart').getContext('2d');
    chartInstance = new Chart(ctxChart, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'ความเข้มข้น (ppm)',
                data: [],
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.2)',
                borderWidth: 2,
                tension: 0.3, // ทำให้เส้นโค้งมนสวยงาม
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Concentration (ppm)' }
                },
                x: {
                    title: { display: true, text: 'Timepoint (Sequence)' }
                }
            }
        }
    });
}

function updateChart() {
    // อัปเดตข้อมูลในกราฟ
    chartInstance.data.labels = dataPoints.map(d => d.time);
    chartInstance.data.datasets[0].data = dataPoints.map(d => d.conc);
    chartInstance.update();
}

// --- ส่วนจัดการ UI ---
function addResultToTable(data, imgSrc) {
    const item = document.createElement('div');
    item.className = 'result-item';
    item.innerHTML = `
        <img src="${imgSrc}" class="thumb">
        <div class="info">
            <strong>${data.time}</strong><br>
            <span class="badge">Conc: ${data.conc} ppm</span><br>
            <small>H:${data.hue}, S:${data.sat}%</small>
        </div>
    `;
    resultsTable.appendChild(item);
}

function resetData() {
    dataPoints = [];
    resultsTable.innerHTML = '';
    updateChart();
}