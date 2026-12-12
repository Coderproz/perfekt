/* =========================================================
   PERFEKT Solutions — interactions
   GSAP + ScrollTrigger are self-hosted in /vendor.
   Progressive enhancement: without them (or with reduced
   motion) the page renders fully visible and static.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     Site configuration
     Add real contact details here when available — nothing else
     in the markup needs to change.
     --------------------------------------------------------- */
  var CONFIG = {
    contact: {
      email: 'hello@perfekt.solutions',
      url: ''      // optional: a contact page or scheduling link
    }
  };

  var doc = document;
  var root = doc.documentElement;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     0. Footer year
     --------------------------------------------------------- */
  var year = doc.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     1. Sticky header: compact state + active section
     --------------------------------------------------------- */
  var header = doc.getElementById('site-header');
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (link) { return doc.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-compact', y > 24);
    }

    var probe = y + (header ? header.offsetHeight : 92) + 80;
    var current = null;
    var best = -Infinity;

    // Pick the section closest above the probe line. Nav order and document
    // order differ here, so the last element in the nav is not the answer.
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + y;
      if (top <= probe && top > best) {
        best = top;
        current = sections[i];
      }
    }

    navLinks.forEach(function (link) {
      var active = !!current && link.getAttribute('href') === '#' + current.id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  /* ---------------------------------------------------------
     2. Mobile navigation
     --------------------------------------------------------- */
  var toggle = doc.querySelector('.nav-toggle');
  var mobileNav = doc.getElementById('mobile-nav');
  var closeTimer = null;

  function isOpen() {
    return !!mobileNav && mobileNav.classList.contains('is-open');
  }

  function openMenu(moveFocus) {
    if (!mobileNav || !toggle) return;
    window.clearTimeout(closeTimer);
    mobileNav.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    root.classList.add('is-locked');

    // next frame so the transition has a starting point
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        mobileNav.classList.add('is-open');
      });
    });

    var first = mobileNav.querySelector('a');
    if (first && moveFocus) window.setTimeout(function () { first.focus(); }, 60);
  }

  function closeMenu(restoreFocus) {
    if (!mobileNav || !toggle || !isOpen()) return;
    mobileNav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    root.classList.remove('is-locked');

    closeTimer = window.setTimeout(function () {
      if (!mobileNav.classList.contains('is-open')) mobileNav.hidden = true;
    }, prefersReduced ? 0 : 240);

    if (restoreFocus) toggle.focus();
  }

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function (event) {
      // event.detail === 0 means the button was activated from the keyboard
      if (isOpen()) {
        closeMenu(true);
      } else {
        openMenu(event.detail === 0);
      }
    });

    mobileNav.addEventListener('click', function (event) {
      var target = event.target;
      if (target && target.closest && target.closest('a')) closeMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (!isOpen()) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key === 'Tab') {
        var focusables = [toggle].concat(
          Array.prototype.slice.call(mobileNav.querySelectorAll('a[href]'))
        );
        var first = focusables[0];
        var last = focusables[focusables.length - 1];

        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && isOpen()) closeMenu(false);
    });
  }

  /* ---------------------------------------------------------
     3. Motion — GSAP + ScrollTrigger (self-hosted in /vendor)
     Cinematic, restrained: masked headline rise on load,
     staggered section entrances, scrubbed hairlines and
     gentle parallax while scrolling.

     Robustness contract:
     - html.has-motion is added only when GSAP is present and
       motion is allowed; the CSS hides nothing without it.
     - No JS / failed GSAP / reduced motion -> fully visible,
       static page.
     --------------------------------------------------------- */
  var EASE = 'power3.out';
  var heroBuilt = false;
  var scrollBuilt = false;

  /* motionForced — set by the ?debug panel button (explicit user
     consent) and kept for the browser session. */
  var motionForced = false;
  try { if (sessionStorage.getItem('perfekt-motion-force') === '1') motionForced = true; } catch (e) {}

  function gsapReady() {
    return (motionForced || !prefersReduced) && !!window.gsap && !!window.ScrollTrigger;
  }

  /* 3a. Hero entrance — slow and deliberate (~3.8s). Reusable: the
     ?debug panel can replay it on explicit user action. */
  function playIntro() {
    var gsap = window.gsap;

    root.classList.add('has-motion');

    gsap.set(['.hero__meta', '.hero__lead', '.hero__foot'], { opacity: 0, y: 0 });
    gsap.set('.hero__meta', { y: 14 });
    gsap.set('.hero__lead', { y: 26 });
    gsap.set('.hero__foot', { y: 10 });
    gsap.set('.hero__brand', { opacity: 0, scale: 0.94 });
    gsap.set('.line-mask > .display__line', { yPercent: 112 });

    gsap.timeline({ defaults: { ease: EASE } })
      .to('.hero__meta', { opacity: 1, y: 0, duration: 0.9 }, 0.15)
      .to('.line-mask > .display__line', { yPercent: 0, duration: 1.3, stagger: 0.28, ease: 'power3.out' }, 0.45)
      .to('.hero__lead', { opacity: 1, y: 0, duration: 1.1 }, 1.15)
      .to('.hero__brand', { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 1.35)
      .to('.hero__foot', { opacity: 1, y: 0, duration: 1.0 }, 1.8);
  }

  function buildHero() {
    if (heroBuilt || !gsapReady()) return;
    heroBuilt = true;
    playIntro();

    /* Ambient: a slow, barely-there float on the hero mark (yoyo).
       Sits on .plate so it never fights the scrub parallax on
       .brand__frame. */
    window.gsap.to('.hero__brand .plate', {
      y: -8,
      duration: 3.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 2.8
    });
  }

  /* 3b. Scroll choreography — after fonts, so positions measure true */
  function buildScroll() {
    if (scrollBuilt || !heroBuilt) return;
    scrollBuilt = true;
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;

    gsap.registerPlugin(ST);

    /* Scroll progress hairline */
    gsap.to('.scroll-progress__bar', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: doc.body, start: 'top top', end: 'bottom bottom', scrub: 0.4 }
    });

    /* Section rules draw in as each section enters */
    gsap.utils.toArray('.section-rule').forEach(function (rule) {
      gsap.fromTo(rule, { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: rule.parentNode,
          start: 'top 90%',
          end: 'top 45%',
          scrub: true
        }
      });
    });

    /* Headings and copy rise in, once */
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.fromTo(el,
        { opacity: 0, y: 44 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: EASE,
          scrollTrigger: { trigger: el, start: 'top 84%', once: true }
        }
      );
    });

    /* Principles — staggered rows */
    gsap.fromTo('.principle', { opacity: 0, y: 48 }, {
      opacity: 1,
      y: 0,
      duration: 1.0,
      stagger: 0.18,
      ease: EASE,
      scrollTrigger: { trigger: '.principles', start: 'top 82%', once: true }
    });

    /* Project card settles in; its mark drifts on scroll (see below) */
    gsap.fromTo('.project', { opacity: 0, y: 56, scale: 0.985 }, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.2,
      ease: EASE,
      scrollTrigger: { trigger: '.project', start: 'top 84%', once: true }
    });

    /* Hero recedes: the whole hero drifts up and fades as you leave it.
       (desktop) — the signature "cinematic" moment. */
    if (window.matchMedia('(min-width: 900px)').matches) {
      gsap.to('.hero__inner', {
        y: -90,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: 0.5 }
      });
      gsap.to('.hero__brand .brand__frame', {
        y: 46,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    /* Infinite keyword ticker — a continuous, seamless horizontal loop.
       Moves one group-width (50% of the doubled track) then repeats. */
    var track = doc.querySelector('.ticker__track');
    if (track) {
      gsap.to(track, {
        xPercent: -50,
        ease: 'none',
        duration: 22,
        repeat: -1
      });
    }

    /* Deeper parallax on the Lisan mark as its card scrolls */
    gsap.to('.project__mark', {
      y: -40,
      ease: 'none',
      scrollTrigger: { trigger: '.project', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* Facts + manifesto copy: gentle parallax drift for depth */
    gsap.utils.toArray('.facts > div').forEach(function (col, i) {
      gsap.fromTo(col, { y: 24 }, {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.facts',
          start: 'top 88%',
          end: 'top 40%',
          scrub: true
        }
      });
    });

    buildCursor();
    buildMagnetic();

    ST.refresh();
  }

  /* 3e. Custom cursor — a 1:1 vermilion dot plus a lagging ring that
     swells over interactive targets. Desktop pointer:fine only. */
  function buildCursor() {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    var gsap = window.gsap;
    var dot = doc.createElement('span');
    dot.className = 'cursor-dot';
    var ring = doc.createElement('span');
    ring.className = 'cursor-ring';
    doc.body.appendChild(dot);
    doc.body.appendChild(ring);

    var x = window.innerWidth / 2, y = window.innerHeight / 2;
    var rx = x, ry = y;
    window.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; }, { passive: true });

    (function follow() {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      gsap.set(dot, { x: x, y: y });
      gsap.set(ring, { x: rx, y: ry });
      requestAnimationFrame(follow);
    })();

    var hoverables = 'a, button, .project, .facts > div';
    doc.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverables)) ring.classList.add('is-hover');
    });
    doc.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverables)) ring.classList.remove('is-hover');
    });

    cursorCleanup = function () {
      dot.remove();
      ring.remove();
    };
  }

  /* 3f. Magnetic CTA — the two hero buttons lean gently toward the
     pointer and spring back on leave. Subtle, not gimmicky. */
  function buildMagnetic() {
    var gsap = window.gsap;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    gsap.utils.toArray('.hero__actions .btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        gsap.to(btn, { x: dx * 0.18, y: dy * 0.28, duration: 0.5, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  var cursorCleanup = null;

  function teardownMotion() {
    if (!window.gsap) return;
    heroBuilt = false;
    scrollBuilt = false;
    window.ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
    window.gsap.killTweensOf('*');
    /* killTweensOf does not clear inline styles — restore visibility */
    window.gsap.set('.line-mask > .display__line', { yPercent: 0 });
    window.gsap.set(['.hero__meta', '.hero__lead', '.hero__foot'], { opacity: 1, y: 0 });
    window.gsap.set('.hero__brand', { opacity: 1, scale: 1 });
    window.gsap.set('.reveal', { opacity: 1, y: 0 });
    window.gsap.set('.principle', { opacity: 1, y: 0 });
    window.gsap.set('.project', { opacity: 1, y: 0, scale: 1 });
    window.gsap.set('.section-rule', { scaleX: 1 });
    window.gsap.set('.project__mark', { y: 0 });
    window.gsap.set('.hero__brand .plate', { y: 0 });
    window.gsap.set('.hero__inner', { y: 0, opacity: 1 });
    window.gsap.set('.facts > div', { y: 0 });
    window.gsap.set('.hero__actions .btn', { x: 0, y: 0 });
    if (cursorCleanup) cursorCleanup();
    root.classList.remove('has-motion');
  }

  buildHero();

  /* Wait for webfonts so scroll positions measure correctly (capped at 1.2s). */
  if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
    doc.fonts.ready.then(function () { setTimeout(buildScroll, 0); });
    setTimeout(buildScroll, 1200);
  } else {
    buildScroll();
  }

  /* Respect a runtime change of the reduced-motion preference. */
  var motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var onMotionPref = function () {
    if (motionMq.matches) {
      teardownMotion();
    } else {
      buildHero();
      buildScroll();
    }
  };
  if (motionMq.addEventListener) motionMq.addEventListener('change', onMotionPref);
  else if (motionMq.addListener) motionMq.addListener(onMotionPref);

  /* 3c. ?tour — automatic guided scroll through the whole page.
     Open /?tour to watch every animation fire, section by section. */
  if (/[?&]tour\b/.test(window.location.search) && (motionForced || !prefersReduced)) {
    (function tour() {
      var ids = ['studio', 'approach', 'projects', 'philosophy', 'contact'];
      var i = 0;
      function next() {
        if (i >= ids.length) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        var el = doc.getElementById(ids[i++]);
        if (!el) { next(); return; }
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(next, 2400);
      }
      /* wait for the hero entrance to finish first */
      setTimeout(next, 4600);
    })();
  }

  /* ---------------------------------------------------------
     3d. ?debug — on-page diagnostics + manual motion triggers.
     Open /?debug to see why (or not why) motion runs, and to
     replay the intro / start the tour on explicit user action.
     --------------------------------------------------------- */
  function buildDebugPanel() {
    var host = doc.createElement('div');
    host.id = 'debug-panel';
    host.style.cssText =
      'position:fixed;right:12px;bottom:12px;z-index:9999;max-width:320px;' +
      'background:#17191A;color:#F4F2EC;font:12px/1.5 monospace;padding:12px 14px;' +
      'border:1px solid #E3482F;box-shadow:0 8px 24px rgba(0,0,0,.35);';
    host.innerHTML =
      '<div style="font-weight:700;letter-spacing:.08em;margin-bottom:8px;color:#E3482F">PERFEKT MOTION DEBUG</div>' +
      '<div id="dp-state" style="white-space:pre-wrap;margin-bottom:10px"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button id="dp-force" style="font:inherit;padding:6px 10px;border:1px solid #E3482F;background:#E3482F;color:#fff;font-weight:700;cursor:pointer">Force motion ON</button>' +
      '<button id="dp-replay" style="font:inherit;padding:6px 10px;border:1px solid #F4F2EC;background:none;color:#F4F2EC;cursor:pointer">Replay intro</button>' +
      '<button id="dp-tour" style="font:inherit;padding:6px 10px;border:1px solid #F4F2EC;background:none;color:#F4F2EC;cursor:pointer">Start tour</button>' +
      '</div>';
    doc.body.appendChild(host);

    function whyNotRunning() {
      if (root.classList.contains('has-motion')) return 'RUNNING';
      if (!window.gsap) return 'GSAP file not loaded (ad-blocker or stale cache)';
      if (!window.ScrollTrigger) return 'ScrollTrigger not loaded';
      if (prefersReduced) return 'browser/device "reduce motion" is ON';
      return 'unknown';
    }

    function refresh() {
      var lines = [];
      lines.push('GSAP:             ' + (window.gsap ? 'gsap ' + (window.gsap.version || 'loaded') : 'MISSING'));
      lines.push('ScrollTrigger:    ' + (window.ScrollTrigger ? 'loaded' : 'MISSING'));
      lines.push('reduced-motion:   ' + prefersReduced);
      lines.push('forced by user:   ' + motionForced);
      lines.push('has-motion class: ' + root.classList.contains('has-motion'));
      var st = window.ScrollTrigger ? window.ScrollTrigger.getAll().length : 0;
      lines.push('active triggers:  ' + st);
      lines.push('contact (new?):   ' + (doc.querySelector('[data-contact-status]') && /@perfekt/.test(doc.querySelector('[data-contact-status]').textContent) ? 'YES (fresh code)' : 'OLD CACHED COPY'));
      lines.push('STATUS:           ' + whyNotRunning());
      document.getElementById('dp-state').textContent = lines.join('\n');
    }
    refresh();
    setInterval(refresh, 800);

    document.getElementById('dp-force').addEventListener('click', function () {
      if (!window.gsap || !window.ScrollTrigger) {
        alert('The GSAP files are not loaded. Open this page with ad-blockers disabled and hard-reload (Ctrl+Shift+R).');
        return;
      }
      motionForced = true;
      try { sessionStorage.setItem('perfekt-motion-force', '1'); } catch (e) {}
      refresh();
      if (!heroBuilt) buildHero();
      if (!scrollBuilt) buildScroll();
    });

    document.getElementById('dp-replay').addEventListener('click', function () {
      if (!window.gsap) { alert('GSAP is not loaded — hard-reload (Ctrl+Shift+R) first.'); return; }
      refresh();
      playIntro();
    });
    document.getElementById('dp-tour').addEventListener('click', function () {
      if (!window.gsap) { alert('GSAP is not loaded — hard-reload (Ctrl+Shift+R) first.'); return; }
      var ids = ['studio', 'approach', 'projects', 'philosophy', 'contact'];
      var i = 0;
      (function next() {
        if (i >= ids.length) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        var el = doc.getElementById(ids[i++]);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(next, 2400);
      })();
    });
  }

  if (/[?&]debug\b/.test(window.location.search)) buildDebugPanel();

  /* ---------------------------------------------------------
     4. Contact details (configurable)
     --------------------------------------------------------- */
  var status = doc.querySelector('[data-contact-status]');
  var action = doc.querySelector('[data-contact-action]');
  var contact = CONFIG.contact || {};

  if (status && action) {
    if (contact.email) {
      status.textContent = contact.email;
      status.setAttribute('dir', 'ltr');
      action.href = 'mailto:' + contact.email;
      action.removeAttribute('hidden');
    } else if (contact.url) {
      status.textContent = 'Start a conversation';
      action.href = contact.url;
      action.target = '_blank';
      action.rel = 'noopener noreferrer';
      action.removeAttribute('hidden');
    }
  }
})();
