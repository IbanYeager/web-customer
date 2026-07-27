// ── GLOBAL PREMIUM FEATURES ──

// 1. Page Transition
document.addEventListener('DOMContentLoaded', () => {
    // Add page-loaded class after a tiny delay to trigger CSS fade-in
    document.body.classList.add('page-transitioning');
    setTimeout(() => {
        document.body.classList.add('page-loaded');
    }, 50);

    // Intercept clicks on links for fade-out effect
    const links = document.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetUrl = link.getAttribute('href');
            
            // Skip if it's a hash link, javascript:, target="_blank", or same page
            if (!targetUrl || 
                targetUrl.startsWith('#') || 
                targetUrl.startsWith('javascript:') ||
                link.getAttribute('target') === '_blank') {
                return;
            }

            e.preventDefault();
            
            // Fade out
            document.body.classList.remove('page-loaded');
            
            // Navigate after animation
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 300);
        });
    });
});

// 1b. Scroll Reveal (micro-animation saat elemen masuk viewport)
document.addEventListener('DOMContentLoaded', () => {
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length === 0) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('revealed'));
    }
});

// 2. Global Share Function
function sharePage(title = '', text = '') {
    const url = window.location.href;
    if (!title) title = document.title;
    
    if (navigator.share) {
        navigator.share({
            title: title,
            text: text,
            url: url
        }).then(() => {
            console.log('Thanks for sharing!');
        }).catch(console.error);
    } else {
        // Fallback for desktop/unsupported browsers
        navigator.clipboard.writeText(`${title} - ${url}`).then(() => {
            alert('Link berhasil disalin ke clipboard!');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            prompt("Salin link ini:", url);
        });
    }
}

// V5 — stagger children of [data-stagger]
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    [...parent.children].forEach((el, i) => el.style.setProperty('--si', i));
  });
});
