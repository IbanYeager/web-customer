(function() {

    function getRandomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    // Inject CSS
    const style = document.createElement('style');
    style.innerHTML = `
        .fomo-toast {
            position: fixed;
            bottom: 80px;
            left: 20px;
            right: 20px;
            background: var(--glass-bg, rgba(255, 255, 255, 0.95));
            backdrop-filter: blur(10px);
            border: 1px solid rgba(239, 68, 68, 0.25);
            border-left: 4px solid var(--primary-red, #ef4444);
            border-radius: 12px;
            padding: 12px 16px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            transform: translateY(150%);
            opacity: 0;
            transition: all 0.5s cubic-bezier(0.68, -0.55, 0.27, 1.55);
            z-index: 9999;
            pointer-events: none;
        }
        .fomo-toast.show {
            transform: translateY(0);
            opacity: 1;
        }
        .fomo-icon {
            width: 32px;
            height: 32px;
            background: rgba(37, 211, 102, 0.1);
            color: #25d366;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            flex-shrink: 0;
        }
        .fomo-content {
            font-size: 12px;
            line-height: 1.4;
            color: var(--text-body, #333);
        }
        .fomo-content strong {
            color: var(--text-dark, #111);
            font-weight: 800;
        }
        .fomo-time {
            font-size: 10px;
            color: var(--text-muted, #888);
            margin-top: 2px;
        }
    `;
    document.head.appendChild(style);

    // Create DOM
    const toast = document.createElement('div');
    toast.className = 'fomo-toast';
    toast.innerHTML = `
        <div class="fomo-icon"><i class="fa-solid fa-check"></i></div>
        <div class="fomo-content">
            <span id="fomo-msg"></span>
            <div class="fomo-time">Beberapa detik yang lalu</div>
        </div>
    `;
    document.body.appendChild(toast);

    function showToast() {
        let listings = [];
        try {
            listings = JSON.parse(localStorage.getItem('olx_listings')) || [];
        } catch (e) {}

        if (listings.length === 0) {
            scheduleNextToast();
            return;
        }

        const item = getRandomItem(listings);
        const loc = item.location ? item.location : 'Bandung';
        const car = item.name;

        document.getElementById('fomo-msg').innerHTML = `Seseorang di <strong>${loc}</strong> baru saja mengunggah <strong>${car}</strong> ke bursa Mobil Bekas`;
        
        toast.classList.add('show');

        // Hide after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            // Schedule next toast
            scheduleNextToast();
        }, 5000);
    }

    function scheduleNextToast() {
        // Random time between 10s and 25s
        const nextTime = Math.floor(Math.random() * (25000 - 10000 + 1)) + 10000;
        setTimeout(showToast, nextTime);
    }

    // Initial show
    setTimeout(showToast, 4000);
})();
