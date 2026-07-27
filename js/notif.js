document.addEventListener('DOMContentLoaded', () => {
    // Inject notification HTML
    const notifHTML = `
        <div class="notification-overlay" id="notifOverlay">
            <div class="notification-panel" onclick="event.stopPropagation()">
                <div class="notif-header">
                    <div class="notif-title">Notifikasi</div>
                    <button class="notif-close" id="closeNotif">&times;</button>
                </div>
                <div class="notif-body">
                    <div class="notif-item">
                        <div class="notif-icon promo"><i class="fa-solid fa-percent"></i></div>
                        <div class="notif-content">
                            <h4>Promo Akhir Tahun!</h4>
                            <p>Dapatkan diskon spesial dan DP ringan untuk pembelian Avanza bulan ini.</p>
                            <span class="notif-time">Baru saja</span>
                        </div>
                    </div>
                    <div class="notif-item">
                        <div class="notif-icon system"><i class="fa-solid fa-file-invoice-dollar"></i></div>
                        <div class="notif-content">
                            <h4>Cek Pricelist Terbaru</h4>
                            <p>Harga OTR wilayah Jawa Barat sudah diupdate per bulan ini.</p>
                            <span class="notif-time">2 jam yang lalu</span>
                        </div>
                    </div>
                    <div class="notif-item">
                        <div class="notif-icon system"><i class="fa-solid fa-car"></i></div>
                        <div class="notif-content">
                            <h4>Selamat Datang!</h4>
                            <p>Silakan gunakan fitur pencarian untuk menemukan mobil impian Anda.</p>
                            <span class="notif-time">1 hari yang lalu</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', notifHTML);

    const overlay = document.getElementById('notifOverlay');
    const closeBtn = document.getElementById('closeNotif');
    
    // Select all bell icons except the dark mode toggle
    const bells = document.querySelectorAll('.header-customer .bell-icon:not(.dark-mode-toggle)');
    
    bells.forEach(bell => {
        bell.addEventListener('click', () => {
            overlay.classList.add('show');
            // Menghilangkan dot merah setelah diklik (opsional/visual saja)
            bell.style.setProperty('--after-display', 'none');
            // But we actually control pseudo element via adding a class.
            bell.classList.add('read');
        });
    });

    closeBtn.addEventListener('click', () => {
        overlay.classList.remove('show');
    });

    overlay.addEventListener('click', () => {
        overlay.classList.remove('show');
    });
});
