(function () {
    'use strict';
    var header = document.getElementById('menu');
    var nav = document.getElementById('desktop-menu');
    var viewport = document.getElementById('nav-preview');
    if (!header || !nav || !viewport) return;

    var frame = viewport.querySelector('.nav-preview-frame');
    var desktop = window.matchMedia('(min-width: 900px)');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var triggers = Array.from(nav.querySelectorAll('[data-nav-preview]'));
    var navLinks = Array.from(nav.querySelectorAll('a'));
    var panels = Array.from(frame.querySelectorAll('[data-nav-panel]'));
    var active = null;
    var current = null;
    var closeTimer;
    var restoringFocus = false;

    panels.forEach(function (panel) { panel.style.setProperty('--panel-width', panel.dataset.width + 'px'); });

    function cancelClose() { clearTimeout(closeTimer); }
    function stop(element) {
        if (element.getAnimations) element.getAnimations().forEach(function (animation) { animation.cancel(); });
    }
    function animate(element, from, to, duration, done) {
        stop(element);
        if (reduced.matches || !element.animate) {
            if (done) done();
            return;
        }
        var animation = element.animate([from, to], {
            duration: duration, easing: 'cubic-bezier(.28,.05,.24,1)', fill: 'both'
        });
        animation.onfinish = function () {
            animation.cancel();
            if (done) done();
        };
    }
    function layer(element) {
        var style = getComputedStyle(element);
        return { opacity: style.opacity, transform: style.transform };
    }
    var rest = { opacity: 1, transform: 'none' };
    function box(x, width, height) {
        return { transform: 'translateX(' + x + 'px)', width: width + 'px', height: height + 'px' };
    }
    function resetFrame() {
        stop(viewport); stop(frame);
        viewport.hidden = true;
        viewport.inert = true;
        current = null;
        panels.forEach(function (panel) { stop(panel); panel.hidden = true; panel.inert = true; });
    }
    function measure(trigger, panel) {
        var rect = trigger.getBoundingClientRect();
        var top = Math.ceil(header.getBoundingClientRect().bottom + 8);
        var room = Math.max(1, window.innerHeight - top - 12);
        var width = Number(panel.dataset.width);
        viewport.style.top = top + 'px';
        viewport.style.setProperty('--preview-room', Math.max(1, room - 2) + 'px');
        var height = Math.min(room, panel.offsetHeight + 2);
        var x = Math.max(16, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 16));
        return box(x, width, height);
    }
    function refresh() {
        if (!active) { resetFrame(); return; }
        stop(viewport); stop(frame);
        panels.forEach(function (panel) { stop(panel); panel.hidden = panel !== current; });
        Object.assign(viewport.style, measure(active, current));
    }
    function close(restore, immediate) {
        cancelClose();
        if (!active) {
            if (immediate) resetFrame();
            return;
        }
        var previous = active;
        active = null;
        previous.setAttribute('aria-expanded', 'false');
        viewport.classList.remove('is-open');
        viewport.inert = true;
        panels.forEach(function (panel) { panel.inert = true; });
        if (restore) {
            restoringFocus = true;
            previous.focus();
            restoringFocus = false;
        }
        if (immediate) resetFrame();
        else animate(frame, layer(frame), { transform: 'translateY(-4px)', opacity: 0 }, 120, function () {
            if (!active) resetFrame();
        });
    }
    function scheduleClose() {
        cancelClose();
        closeTimer = setTimeout(function () {
            if (!viewport.contains(document.activeElement)) close(false);
        }, 160);
    }

    function open(trigger) {
        if (!desktop.matches) return;
        cancelClose();
        if (active === trigger) return;
        var next = panels.find(function (panel) { return panel.dataset.navPanel === trigger.dataset.navPreview; });
        if (!next) return;
        var outgoing = current;
        // On a quick reversal, start again from what's actually on screen.
        var bounds = !viewport.hidden && viewport.getBoundingClientRect();
        var oldLayer = outgoing && layer(outgoing);
        var nextLayer = !next.hidden && layer(next);
        var frameLayer = bounds && layer(frame);
        var direction = panels.indexOf(next) > panels.indexOf(outgoing) ? 1 : -1;
        var transferFocus = outgoing && outgoing !== next && outgoing.contains(document.activeElement);
        if (active) active.setAttribute('aria-expanded', 'false');

        active = trigger;
        current = next;
        if (transferFocus) trigger.focus({ preventScroll: true });
        stop(viewport); stop(frame);
        panels.forEach(function (panel) {
            stop(panel);
            panel.classList.toggle('is-current', panel === next);
            panel.inert = panel !== next;
            panel.hidden = panel !== next && panel !== outgoing;
        });
        viewport.hidden = false;
        var geometry = measure(trigger, next);
        Object.assign(viewport.style, geometry);
        trigger.setAttribute('aria-expanded', 'true');
        viewport.inert = false;
        viewport.classList.add('is-open');

        if (!bounds) {
            animate(frame, { transform: 'translateY(-5px)', opacity: .35 }, rest, 180);
            return;
        }
        animate(viewport, box(bounds.left, bounds.width, bounds.height), geometry, 320);
        if (frameLayer.opacity !== '1' || frameLayer.transform !== 'none') animate(frame, frameLayer, rest, 160);
        if (outgoing && outgoing !== next) {
            animate(outgoing, oldLayer, { transform: 'translateX(' + (-direction * 20) + 'px)', opacity: 0 }, 135, function () {
                if (outgoing !== current) outgoing.hidden = true;
            });
        }
        animate(next, nextLayer || { transform: 'translateX(' + (direction * 24) + 'px)', opacity: 0 }, rest, 260);
    }

    triggers.forEach(function (trigger) {
        var panel = panels.find(function (item) { return item.dataset.navPanel === trigger.dataset.navPreview; });
        if (!panel) return;
        trigger.setAttribute('aria-controls', panel.id);
        trigger.setAttribute('aria-expanded', 'false');
        trigger.addEventListener('pointerenter', function (event) {
            if (event.pointerType !== 'touch') open(trigger);
        });
        trigger.addEventListener('focus', function () { if (!restoringFocus) open(trigger); });
        trigger.addEventListener('keydown', function (event) {
            if (!desktop.matches) return;
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey && active === trigger)) {
                open(trigger);
                var link = current && current.querySelector('a');
                if (link) { event.preventDefault(); link.focus(); }
            }
        });
    });
    navLinks.forEach(function (link, index) {
        link.addEventListener('keydown', function (event) {
            if (!desktop.matches || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
            event.preventDefault();
            var delta = event.key === 'ArrowRight' ? 1 : -1;
            navLinks[(index + delta + navLinks.length) % navLinks.length].focus();
        });
    });

    nav.addEventListener('pointerenter', cancelClose);
    nav.addEventListener('pointerleave', scheduleClose);
    viewport.addEventListener('pointerenter', cancelClose);
    viewport.addEventListener('pointerleave', scheduleClose);
    nav.querySelectorAll('a:not([data-nav-preview])').forEach(function (item) {
        item.addEventListener('pointerenter', function (event) {
            if (event.pointerType === 'touch') return;
            if (viewport.contains(document.activeElement)) item.focus({ preventScroll: true });
            close(false);
        });
        item.addEventListener('focus', function () { close(false); });
    });
    viewport.addEventListener('keydown', function (event) {
        if (event.key !== 'Tab' || !current) return;
        var links = Array.from(current.querySelectorAll('a'));
        if (event.shiftKey && event.target === links[0]) {
            event.preventDefault();
            active.focus();
        } else if (!event.shiftKey && event.target === links[links.length - 1]) {
            event.preventDefault();
            var next = active.nextElementSibling || document.querySelector('.archive-shortcut');
            if (next) next.focus();
        }
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && active) { event.preventDefault(); close(true); }
    });
    document.addEventListener('focusin', function (event) {
        if (!nav.contains(event.target) && !viewport.contains(event.target)) close(false);
    });
    document.addEventListener('pointerdown', function (event) {
        if (!nav.contains(event.target) && !viewport.contains(event.target)) close(false);
    });
    viewport.addEventListener('click', function (event) { if (event.target.closest('a')) close(false); });
    window.addEventListener('resize', function () { if (desktop.matches) refresh(); else close(false, true); });
    window.addEventListener('blur', function () { close(false); });
    reduced.addEventListener('change', refresh);
    var hovered = triggers.find(function (trigger) { return trigger.matches(':hover'); });
    if (hovered && window.matchMedia('(hover: hover)').matches) open(hovered);
})();
