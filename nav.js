// Mobile navigation: toggle the hamburger dropdown.
// Delegated so it works no matter when the DOM finishes loading, and
// alongside page-transition.js (which handles the actual link navigation).
document.addEventListener('click', function (e) {
    const burger = e.target.closest('.nav-hamburger');
    if (burger) {
        const nav = burger.closest('nav');
        if (nav) {
            const open = nav.classList.toggle('nav-open');
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        return;
    }
    // Close the menu after a nav link is chosen.
    const link = e.target.closest('.nav-links a');
    if (link) {
        const nav = link.closest('nav');
        if (nav) {
            nav.classList.remove('nav-open');
            const b = nav.querySelector('.nav-hamburger');
            if (b) b.setAttribute('aria-expanded', 'false');
        }
    }
});

// Marginalia contents: start collapsed on narrow screens so the entries are
// not pushed a full screen down; it stays open on desktop.
(function () {
    const toc = document.querySelector('.marg-toc-details');
    if (toc && window.matchMedia('(max-width: 820px)').matches) toc.removeAttribute('open');
}());
