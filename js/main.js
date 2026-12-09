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

      if (value && !emailPattern.test(value)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.classList.add('is-error');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }

      // Every Subscribe button leads to the Subscribe page; carry the email
      // over (without putting it in the URL) so it doesn't need retyping.
      try { if (value) sessionStorage.setItem('fp-subscribe-email', value); } catch (err) {}
      window.location.href = form.getAttribute('action') || 'subscribe.html';
    });
  }

  // ---------- Password show/hide ----------
  document.querySelectorAll('.auth-eye').forEach(function (btn) {
    var field = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var show = field.type === 'password';
      field.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  // ---------- Sign in form ----------
  var signinForm = document.getElementById('signin-form');
  if (signinForm) {
    var siEmail = signinForm.querySelector('#si-email');
    var siPass = signinForm.querySelector('#si-password');
    var siStatus = signinForm.querySelector('.form-status');
    var setSiError = function (input, text) {
      document.getElementById(input.id + '-error').textContent = text;
      if (text) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      return !text;
    };
    [siEmail, siPass].forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid')) setSiError(input, '');
      });
    });
    signinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      siStatus.textContent = '';
      siStatus.className = 'form-status';
      var emailOk = setSiError(siEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siEmail.value.trim()) ? '' : 'Please enter a valid email address.');
      var passOk = setSiError(siPass, siPass.value ? '' : 'Please enter your password.');
      if (!emailOk) { siEmail.focus(); return; }
      if (!passOk) { siPass.focus(); return; }

      // TODO: connect to the authentication backend.
      siStatus.textContent = 'Member sign-in is coming soon. Please contact us if you need help with your account.';
      siStatus.classList.add('is-error');
    });
  }

  // ---------- Subscribe page form ----------
  var subForm = document.getElementById('subscribe-form');
  if (subForm) {
    var subName = subForm.querySelector('#sf-name');
    var subEmail = subForm.querySelector('#sf-email');
    var subStatus = subForm.querySelector('.form-status');
    var subEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    try {
      var carried = sessionStorage.getItem('fp-subscribe-email');
      if (carried) {
        sessionStorage.removeItem('fp-subscribe-email');
        subEmail.value = carried;
        subName.focus();
      }
    } catch (err) {}

    var setSubError = function (input, text) {
      var err = document.getElementById(input.id + '-error');
      err.textContent = text;
      if (text) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      return !text;
    };

    [subName, subEmail].forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid')) setSubError(input, '');
      });
    });

    subForm.addEventListener('submit', function (e) {
      e.preventDefault();
      subStatus.textContent = '';
      subStatus.className = 'form-status';

      var nameOk = setSubError(subName, subName.value.trim().length >= 2 ? '' : 'Please enter your full name.');
      var emailOk = setSubError(subEmail, subEmailPattern.test(subEmail.value.trim()) ? '' : 'Please enter a valid email address.');
      if (!nameOk) { subName.focus(); return; }
      if (!emailOk) { subEmail.focus(); return; }

      // TODO: connect to the email marketing provider (e.g. Mailchimp, ConvertKit).
      var first = subName.value.trim().split(/\s+/)[0];
      subStatus.textContent = 'Thanks, ' + first + '! You’re on the list. Check your inbox to confirm your subscription.';
      subStatus.classList.add('is-success');
      subForm.reset();
    });
  }

  // ---------- Testimonial slider ----------
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var slides = slider.querySelectorAll('.slide');
    var dotsWrap = slider.querySelector('.slider-dots');
    var current = 0;
    var timer = null;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (slides.length < 2) { slider.classList.add('is-single'); return; }

    var dots = Array.prototype.map.call(slides, function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
      dot.addEventListener('click', function () { go(i); restart(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function go(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === current); });
      dots.forEach(function (d, n) { d.setAttribute('aria-current', String(n === current)); });
    }
    function restart() {
      if (reduceMotion) return;
      clearInterval(timer);
      timer = setInterval(function () { go(current + 1); }, 7000);
    }

    slider.querySelector('[data-prev]').addEventListener('click', function () { go(current - 1); restart(); });
    slider.querySelector('[data-next]').addEventListener('click', function () { go(current + 1); restart(); });
    slider.addEventListener('mouseenter', function () { clearInterval(timer); });
    slider.addEventListener('mouseleave', restart);
    slider.addEventListener('focusin', function () { clearInterval(timer); });

    // Swipe on touch screens
    var startX = null;
    slider.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(current + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    });

    go(0);
    restart();
  });

  // ---------- Contact form ----------
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var fields = {
      name: { el: contactForm.querySelector('#cf-name'), msg: 'Please enter your full name.', test: function (v) { return v.length >= 2; } },
      email: { el: contactForm.querySelector('#cf-email'), msg: 'Please enter a valid email address, like name@example.com.', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } },
      phone: { el: contactForm.querySelector('#cf-phone'), msg: 'Please enter a valid phone number (at least 7 digits).', test: function (v) { return /^[+()\d\s.-]+$/.test(v) && v.replace(/\D/g, '').length >= 7; } },
      service: { el: contactForm.querySelector('#cf-service'), msg: 'Please choose the service you need.', test: function (v) { return !!v; } },
      message: { el: contactForm.querySelector('#cf-message'), msg: 'Please tell us a little about how we can help (at least 10 characters).', test: function (v) { return v.length >= 10; } }
    };
    var statusBox = contactForm.querySelector('.form-status');
    var counter = contactForm.querySelector('[data-count]');

    function check(key, show) {
      var f = fields[key];
      var value = f.el.value.trim();
      var ok = f.test(value);
      var err = document.getElementById(f.el.id + '-error');
      var wrap = f.el.closest('.field');
      if (show) {
        err.textContent = ok ? '' : f.msg;
        if (ok) f.el.removeAttribute('aria-invalid'); else f.el.setAttribute('aria-invalid', 'true');
        f.el.setAttribute('aria-describedby', err.id);
      }
      wrap.classList.toggle('is-valid', ok && show);
      return ok;
    }

    Object.keys(fields).forEach(function (key) {
      var el = fields[key].el;
      el.addEventListener('blur', function () { if (el.value.trim() || el.dataset.touched) { el.dataset.touched = '1'; check(key, true); } });
      el.addEventListener('input', function () { if (el.dataset.touched) check(key, true); });
      el.addEventListener('change', function () { el.dataset.touched = '1'; check(key, true); });
    });

    fields.message.el.addEventListener('input', function () { counter.textContent = fields.message.el.value.length; });

    // Pre-select a service from ?service=... or from the service cards
    function pickService(name, flash) {
      var select = fields.service.el;
      var match = Array.prototype.some.call(select.options, function (o) { return o.value === name; });
      if (!match) return;
      select.value = name;
      select.dataset.touched = '1';
      check('service', true);
      if (flash) {
        var wrap = select.closest('.select-wrap');
        wrap.classList.remove('is-flash'); void wrap.offsetWidth; wrap.classList.add('is-flash');
      }
    }
    var params = new URLSearchParams(window.location.search);
    if (params.get('service')) pickService(params.get('service'), false);
    document.querySelectorAll('[data-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        pickService(link.getAttribute('data-service'), true);
        setTimeout(function () { fields.name.el.focus({ preventScroll: true }); }, 600);
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      statusBox.className = 'form-status';
      statusBox.textContent = '';
      var firstBad = null;
      Object.keys(fields).forEach(function (key) {
        fields[key].el.dataset.touched = '1';
        if (!check(key, true) && !firstBad) firstBad = fields[key].el;
      });
      if (firstBad) {
        statusBox.classList.add('is-error');
        statusBox.textContent = 'Please fix the highlighted fields and try again.';
        firstBad.focus();
        return;
      }

      var v = function (k) { return fields[k].el.value.trim(); };
      var to = contactForm.getAttribute('data-to');
      var subject = 'Website enquiry: ' + v('service') + ' (' + v('name') + ')';
      var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') + '\nPhone: ' + v('phone') +
        '\nService: ' + v('service') + '\n\n' + v('message');
      // TODO: replace with a form service (e.g. Formspree) so messages send without opening an email app.
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      statusBox.classList.add('is-success');
      statusBox.innerHTML = 'Your email app should now open with your message ready to send. ' +
        'If it didn\u2019t, email us directly at <a href="mailto:' + to + '"><strong>' + to + '</strong></a>.';
    });
  }

  // ---------- Copy buttons ----------
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var label = btn.innerHTML;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.classList.add('is-copied');
        btn.innerHTML = 'Copied!';
        setTimeout(function () { btn.classList.remove('is-copied'); btn.innerHTML = label; }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var t = document.createElement('textarea');
        t.value = text; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(t);
      }
    });
  });

  // ---------- Episode sorting ----------
  var sortSelect = document.getElementById('ep-sort');
  var epGrid = document.querySelector('[data-episodes]');
  if (sortSelect && epGrid) {
    sortSelect.addEventListener('change', function () {
      var dir = sortSelect.value === 'oldest' ? 1 : -1;
      Array.prototype.slice.call(epGrid.children)
        .sort(function (a, b) { return dir * (Number(a.dataset.ep) - Number(b.dataset.ep)); })
        .forEach(function (card) { epGrid.appendChild(card); });
    });
  }

  // ---------- Episode playback (inline YouTube player) ----------
  if (document.querySelector('[data-ep-play]')) {
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-ep-play]');
      if (!trigger || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      var card = trigger.closest('[data-video]');
      var media = card && card.querySelector('.ep-media, .featured-media');
      if (!media) return;
      e.preventDefault();
      var title = card.querySelector('h3');
      var player = document.createElement('div');
      player.className = media.classList.contains('featured-media') ? 'featured-media ep-player' : 'ep-media ep-player';
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.video + '?autoplay=1&rel=0';
      frame.title = title ? title.textContent.trim() : 'Podcast episode';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      player.appendChild(frame);
      media.replaceWith(player);
      var watch = card.querySelector('.ep-watch');
      if (watch) watch.remove();
      frame.focus();
    });
  }

  // ---------- Article filters ----------
  var filterGroup = document.querySelector('[data-article-filters]');
  var articleGrid = document.querySelector('[data-article-grid]');
  if (filterGroup && articleGrid) {
    var pills = filterGroup.querySelectorAll('[data-filter]');
    var articles = articleGrid.querySelectorAll('[data-category]');
    var countMsg = document.querySelector('[data-article-count]');
    var emptyMsg = document.querySelector('[data-article-empty]');

    filterGroup.addEventListener('click', function (e) {
      var pill = e.target.closest('[data-filter]');
      if (!pill) return;
      var filter = pill.getAttribute('data-filter');
      var shown = 0;
      pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p === pill)); });
      articles.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
        if (match) { shown++; card.classList.add('is-visible'); }
      });
      if (emptyMsg) emptyMsg.hidden = shown > 0;
      if (countMsg) {
        countMsg.textContent = 'Showing ' + shown + (shown === 1 ? ' article' : ' articles') +
          (filter === 'all' ? '' : ' in ' + pill.textContent.trim());
      }
    });
  }

  // ---------- FAQ accordion ----------
  document.querySelectorAll('[data-faq]').forEach(function (faq) {
    faq.querySelectorAll('.faq-toggle').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
        btn.closest('.faq-item').classList.toggle('is-open', open);
      });
    });
  });

  // ---------- Privacy policy: highlight current section in the sidebar ----------
  var ppLinks = document.querySelectorAll('.pp-toc-list a');
  if (ppLinks.length && 'IntersectionObserver' in window) {
    var ppMap = {};
    ppLinks.forEach(function (a) { ppMap[a.getAttribute('href').slice(1)] = a; });
    var ppSetCurrent = function (id) {
      ppLinks.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
      if (ppMap[id]) { ppMap[id].classList.add('is-current'); ppMap[id].setAttribute('aria-current', 'location'); }
    };
    var ppIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) ppSetCurrent(entry.target.id); });
    }, { rootMargin: '-110px 0px -65% 0px' });
    document.querySelectorAll('.pp-section[id]').forEach(function (s) { ppIo.observe(s); });
  }

  // ---------- Article share buttons ----------
  document.querySelectorAll('[data-share]').forEach(function (link) {
    link.href = link.getAttribute('data-share') + encodeURIComponent(window.location.href);
  });
  var shareCopy = document.querySelector('[data-share-copy]');
  if (shareCopy) {
    var shareMsg = document.querySelector('.post-share-msg');
    shareCopy.addEventListener('click', function () {
      var say = function (text) {
        shareMsg.textContent = text;
        setTimeout(function () { shareMsg.textContent = ''; }, 2500);
      };
      if (!navigator.clipboard) { say('Copy the link from your address bar.'); return; }
      navigator.clipboard.writeText(window.location.href).then(
        function () { say('Link copied'); },
        function () { say('Copy the link from your address bar.'); }
      );
    });
  }

  // ---------- Footer year ----------
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Reveal on scroll ----------
  var revealTargets = document.querySelectorAll(
    '.services-content, .services-media, .insights-intro, .episode, .scholarship-inner, .newsletter-panel, .stat, .cta-inner, ' +
    '.founder-card, .founder-content, .mission-inner, .section-head, .support-card, .approach-intro, .step, .testimonials-grid, .legacy-inner, ' +
    '.form-card, .contact-side, .service-card, .statement-inner, ' +
    '.featured-card, .episodes-head, .ep-card, .playlist, .pod-news-inner, .pod-services-intro, .mini-service, ' +
    '.art-lead, .art-side, .art-card, .art-news-inner, ' +
    '.bk-hero-copy, .bk-about-intro, .glance, .bk-benefits-title, .benefit, .bk-inside-media, .bk-inside-body, .bk-chapters-head, .timeline, .bk-author-media, .bk-author-body, .reader, .bk-cta-band, ' +
    '.tax-card, .tax-step, .tax-split-intro, .tax-who-card, .tax-related-card, .faq, .tax-cta-inner, ' +
    '.bkp-benefit, .bkp-handle-head, .bkp-card, .bkp-process-head, .bkp-step, .bkp-split-intro, .bkp-related-card, .bkp-cta-band, ' +
    '.sub-card, ' +
    '.fc-benefit, .fc-handle-head, .fc-card, .fc-related-card, .fc-who-card, .fc-process-head, .fc-step'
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
  // ---------- Terms: highlight the section in view ----------
  var tocLinks = document.querySelectorAll('.terms-toc-list a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var setCurrent = function (id) {
      tocLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: '-120px 0px -65% 0px' });
    document.querySelectorAll('.terms-item[id]').forEach(function (el) { spy.observe(el); });
  }
})();
