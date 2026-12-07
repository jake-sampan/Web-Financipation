(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var mobileQuery = window.matchMedia('(max-width: 1024px)');

  // ---------- Mobile navigation ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function focusables() {
    return [toggle].concat(Array.prototype.slice.call(
      nav.querySelectorAll('a[href], button:not([disabled]), input')
    )).filter(function (el) { return el.offsetParent !== null || el === toggle; });
  }

  function setNav(open, returnFocus, focusFirst) {
    if (!toggle || !nav) return;
    var wasOpen = nav.classList.contains('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (open && !wasOpen) nav.scrollTop = 0;
    if (open && !wasOpen && focusFirst) {
      setTimeout(function () {
        var first = nav.querySelector('.nav-list a, .nav-list button');
        if (first) first.focus({ preventScroll: true });
      }, 350);
    }
    if (!open && wasOpen && returnFocus) toggle.focus();
  }

  if (toggle && nav) {
    // Stagger order for the entrance animation
    var staggered = nav.querySelectorAll('.nav-list > li, .nav-actions, .nav-meta');
    staggered.forEach(function (el, i) { el.style.setProperty('--i', i); });

    toggle.addEventListener('click', function (e) {
      // Move focus into the menu only for keyboard users (e.detail is 0 for keyboard-triggered clicks)
      setNav(toggle.getAttribute('aria-expanded') !== 'true', true, e.detail === 0);
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && mobileQuery.matches) setNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var menuOpen = nav.classList.contains('is-open');
        setNav(false, menuOpen);
        closeDropdowns();
        return;
      }
      // Keep keyboard focus inside the open mobile menu
      if (e.key === 'Tab' && nav.classList.contains('is-open') && mobileQuery.matches) {
        var items = focusables();
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    mobileQuery.addEventListener('change', function () { setNav(false); closeDropdowns(); });
  }

  // ---------- Dropdowns (click / keyboard; hover handled in CSS on desktop) ----------
  var dropdownItems = document.querySelectorAll('.has-dropdown');

  function closeDropdowns(except) {
    dropdownItems.forEach(function (item) {
      if (item === except) return;
      item.classList.remove('is-open');
      item.querySelector('.dropdown-toggle').setAttribute('aria-expanded', 'false');
    });
  }

  dropdownItems.forEach(function (item) {
    var btn = item.querySelector('.dropdown-toggle');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !item.classList.contains('is-open');
      closeDropdowns(item);
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) closeDropdowns();
  });

  // ---------- Newsletter form ----------
  var form = document.querySelector('.newsletter-form');
  if (form) {
    var input = form.querySelector('input[type="email"]');
    var msg = form.querySelector('.form-msg');
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim();
      msg.classList.remove('is-error', 'is-success');

      if (!emailPattern.test(value)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.classList.add('is-error');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }

      input.removeAttribute('aria-invalid');
      // TODO: connect to the email marketing provider (e.g. Mailchimp, ConvertKit).
      msg.textContent = 'Thank you for subscribing! Check your inbox to confirm.';
      msg.classList.add('is-success');
      form.reset();
    });
  }

  // ---------- Footer year ----------
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Reveal on scroll ----------
  var revealTargets = document.querySelectorAll(
    '.services-content, .services-media, .insights-intro, .episode, .scholarship-inner, .newsletter-panel, .stat, .cta-inner'
  );

  if ('IntersectionObserver' in window) {
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  }
})();
