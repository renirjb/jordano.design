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

  // Remember the choice in every way the browser allows. Some embedded previews
  // block storage between pages; then the choice travels in the link (?theme=light).
  function saveTheme(t) {
    var kept = false;
    try { localStorage.setItem('rj-theme', t); kept = localStorage.getItem('rj-theme') === t; } catch (e) {}
    try { sessionStorage.setItem('rj-theme', t); } catch (e) {}
    try { document.cookie = 'rj-theme=' + t + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) {}
    return kept;
  }
  function carryThemeInLinks(t) {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (!href || /^(https?:|mailto:|#)/.test(href)) continue;
      var parts = href.split('#'), path = parts[0].replace(/([?&])theme=(light|dark)&?/, '$1').replace(/[?&]$/, '');
      links[i].setAttribute('href', path + (path.indexOf('?') < 0 ? '?' : '&') + 'theme=' + t + (parts[1] ? '#' + parts[1] : ''));
    }
  }
  var urlTheme = null;
  try { urlTheme = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  if (urlTheme === 'light' || urlTheme === 'dark') { if (!saveTheme(urlTheme)) carryThemeInLinks(urlTheme); }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      if (!saveTheme(next) || urlTheme) carryThemeInLinks(next);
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
    setTimeout(function () { splash.classList.add('leave'); if (hero) hero.classList.add('go'); }, 3000);
    setTimeout(function () { root.classList.remove('intro'); }, 3400);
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

  // Click to enlarge: case study screenshots and the About photos open full size in a dialog.
  // An image with data-full opens that larger file instead of the one on the page.
  var zoomImgs = document.querySelectorAll('.fig img, .photogrid img');
  if (zoomImgs.length && window.HTMLDialogElement) {
    var lb = document.createElement('dialog');
    lb.className = 'lightbox';
    lb.setAttribute('aria-label', 'Enlarged image');
    lb.innerHTML = '<button class="iconbtn lb-close" type="button" aria-label="Close"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('figcaption');
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbImg) lb.close(); });
    function openImg(img) {
      lbImg.src = img.getAttribute('data-full') || img.currentSrc || img.src;
      lbImg.alt = img.alt;
      var cap = img.closest('figure') && img.closest('figure').querySelector('figcaption');
      lbCap.textContent = cap ? cap.textContent : '';
      lbCap.hidden = !cap;
      lb.showModal();
    }
    zoomImgs.forEach(function (img) {
      img.classList.add('zoomable');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Enlarge: ' + img.alt);
      img.addEventListener('click', function () { openImg(img); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openImg(img); }
      });
    });
  }

  // About photos: pile the cards like a deck, then deal them out when the section
  // scrolls into view. Skipped for reduced motion; without JS they are simply laid out.
  var deck = document.querySelector('[data-deck]');
  if (deck && !reduce && 'IntersectionObserver' in window) {
    var cards = Array.prototype.slice.call(deck.children);
    var pile = function () {
      var cx = deck.offsetLeft + deck.offsetWidth / 2, cy = deck.offsetTop + deck.offsetHeight / 2;
      cards.forEach(function (li, i) {
        li.style.setProperty('--dx', (cx - li.offsetLeft - li.offsetWidth / 2) + 'px');
        li.style.setProperty('--dy', (cy - li.offsetTop - li.offsetHeight / 2) + 'px');
        li.style.setProperty('--n', cards.length - 1 - i); // top card leaves first
      });
    };
    deck.classList.add('piled');
    pile();
    window.addEventListener('resize', pile);
    var deckObserver = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      deckObserver.disconnect();
      window.removeEventListener('resize', pile);
      setTimeout(function () {
        deck.classList.add('opening');
        deck.classList.remove('piled');
        setTimeout(function () { deck.classList.remove('opening'); }, 1500);
      }, 350); // a short beat so the pile is seen first
    }, { threshold: 0.45 });
    deckObserver.observe(deck);
  }

  // About timeline: the line follows the scroll and each point appears as the line
  // reaches it. Its speed is capped, so points still arrive one by one on a fast scroll.
  var timeline = document.querySelector('[data-timeline]');
  if (timeline && !reduce) {
    var points = Array.prototype.slice.call(timeline.children);
    var tip = 0, lastTime = 0, ticking = false;
    var trackLength = function () { return timeline.offsetHeight - 16; };
    var tipTarget = function () {
      var len = trackLength();
      if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) return len;
      return Math.max(0, Math.min(len, window.innerHeight * 0.72 - timeline.getBoundingClientRect().top - 8));
    };
    var stepLine = function (now) {
      var dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      var gap = tipTarget() - tip;
      if (gap > 0) tip += gap < 0.5 ? gap : Math.min(gap, Math.max(gap * dt * 7, 0.3), 420 * dt);
      timeline.style.setProperty('--tip', tip + 'px');
      points.forEach(function (li) {
        if (tip + 8 >= li.offsetTop + 11) li.classList.add('on');
      });
      if (tip >= trackLength() - 1) {
        // Finished: let the line follow the list if the window is resized.
        timeline.classList.add('done');
        timeline.style.setProperty('--tip', '100%');
        window.removeEventListener('scroll', wakeLine);
        window.removeEventListener('resize', wakeLine);
        return;
      }
      if (gap >= 0.5) requestAnimationFrame(stepLine); else ticking = false;
    };
    var wakeLine = function () {
      if (ticking) return;
      ticking = true;
      lastTime = performance.now();
      requestAnimationFrame(stepLine);
    };
    timeline.classList.add('live');
    window.addEventListener('scroll', wakeLine, { passive: true });
    window.addEventListener('resize', wakeLine);
    wakeLine();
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

// Visitor counts with GoatCounter: no cookies. Runs only on the live domain, so
// the preview and local copies are never counted.
(function () {
  if (!/^(www\.)?jordano\.design$/.test(location.hostname)) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://nanjordano.goatcounter.com/count');
  document.head.appendChild(s);
})();
