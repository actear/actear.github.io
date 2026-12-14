(function () {
    'use strict';
    var hero = document.querySelector('.edition-grid[data-enter]');
    var gsap = window.gsap;
    if (!hero || !gsap || location.hash || window.scrollY > 40) return;

    var media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', function () {
        // The headline and photograph are already visible if the script arrives late.
        var paint = performance.getEntriesByName('first-contentful-paint')[0];
        if (paint && performance.now() - paint.startTime > 120) return;
        var items = hero.querySelectorAll('[data-enter-title], .edition-read, .campus-teaser');
        gsap.from(items, { y: 8, opacity: .45, duration: .4, stagger: .045,
            ease: 'power2.out', clearProps: 'transform,opacity' });
    });
})();
