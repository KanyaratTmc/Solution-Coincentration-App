self.addEventListener('fetch', function(event) {
    // อนุญาตให้แอปทำงานได้แม้ไม่มีเน็ต (ดึงไฟล์จาก Cache ถ้ามี)
    event.respondWith(
        caches.match(event.request).then(function(response) {
            return response || fetch(event.request);
        })
    );
});