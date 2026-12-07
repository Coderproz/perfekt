/* =========================================================
   PERFEKT Solutions — interactions
   No dependencies. Progressive enhancement only.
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
      email: '',   // e.g. 'hello@perfekt.solutions'
      url: ''      // optional: a contact page or scheduling link
    }
  };

  var doc = document;
  var root = doc.documentElement;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        link.setAttribute('aria-current', 'true');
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
     3. Section reveals
     --------------------------------------------------------- */
  var revealItems = doc.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !prefersReduced) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    Array.prototype.forEach.call(revealItems, function (item) {
      observer.observe(item);
    });
  } else {
    Array.prototype.forEach.call(revealItems, function (item) {
      item.classList.add('is-visible');
    });
  }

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
