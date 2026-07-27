
// Smooth Page Transitions
document.addEventListener("DOMContentLoaded", () => {
    // Animate in on load
    document.body.classList.add('page-enter');
    
    // Slight delay to ensure CSS has applied before adding active class to trigger transition
    setTimeout(() => {
        document.body.classList.add('page-enter-active');
    }, 10);

    // Intercept clicks on links for smooth fade out
    const links = document.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            // Ignore links that open in new tabs, download links, or anchor links
            if (this.target === '_blank' || this.hasAttribute('download') || this.href.includes('#')) {
                return;
            }
            
            // Ignore external links
            if (this.hostname !== window.location.hostname) {
                return;
            }

            e.preventDefault();
            const targetUrl = this.href;

            document.body.classList.remove('page-enter-active');
            document.body.classList.add('page-leave-to');

            setTimeout(() => {
                window.location.href = targetUrl;
            }, 300); // Matches CSS transition duration
        });
    });
});
