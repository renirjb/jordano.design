// Renan Jordano portfolio: the small amount of JavaScript the site needs.
// Everything works without it; this only adds the theme toggle, the contact menu,
// the intro, the reveal animations and the chapter highlight.
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle. Dark is the default; the choice is remembered in this browser.
  var themeBtn = document.querySelector('[data-theme-toggle]');
  function setThemeLabel() {
    if (!themeBtn) return;
    var light = root.getAttribute('data-theme') === 'light';
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  }
  setThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('rj-theme', next); } catch (e) {}
      setThemeLabel();
    });
  }

  // "Let's work together" menu: a disclosure button with two links.
  var menuBtn = document.querySelector('[data-menu-button]');
  var menu = document.getElementById('contact-menu');
  function closeMenu(focusButton) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    if (focusButton) menuBtn.focus();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var first = menu.querySelector('a'); if (first) first.focus(); }
    });
    menu.parentElement.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
    document.addEventListener('click', function (e) { if (!menu.parentElement.contains(e.target)) closeMenu(false); });
  }

  // Intro splash (home page only, first visit in this browser session).
  var hero = document.querySelector('[data-hero]');
  var splash = document.querySelector('.splash');
  if (root.classList.contains('intro') && splash) {
    try { sessionStorage.setItem('rj-intro-seen', '1'); } catch (e) {}
    setTimeout(function () { splash.classList.add('leave'); if (hero) hero.classList.add('go'); }, 1000);
    setTimeout(function () { root.classList.remove('intro'); }, 1400);
  } else if (hero && !reduce) {
    hero.classList.add('go');
  }

  // Scroll reveal: sections fade up 24 px the first time they enter the viewport.
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.rv').forEach(function (el) {
      // Anything already on screen when the page loads stays as it is.
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) ro.observe(el);
    });
  }

  // Chapter navigation: mark the chapter being read.
  var links = Array.prototype.slice.call(document.querySelectorAll('.chnav a'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = byId[en.target.id];
        if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    document.querySelectorAll('.chap').forEach(function (s) { co.observe(s); });
  }
})();
