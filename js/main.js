/* =========================================================
   Chemdistry main.js
   Vanilla JS, no dependencies. Runs on GitHub Pages as-is.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  var header = document.querySelector('[data-header]');
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      var menuOpen = document.body.classList.contains('menu-open');
      if (!menuOpen && y > lastY && y > 400) {
        header.classList.add('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-mobile-menu]');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (header) header.classList.add('is-scrolled');
    if (open) {
      var firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus();
    } else if (window.scrollY <= 24 && header) {
      header.classList.remove('is-scrolled');
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------- Hero entrance ---------- */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    window.requestAnimationFrame(function () {
      setTimeout(function () { hero.classList.add('is-ready'); }, 120);
    });
  }

  /* ---------- Background videos (hero + AIRCOWELL) ----------
     Loads only when visible, picks a mobile or desktop file, plays muted,
     pauses off screen. Reduced motion keeps the poster image only. */
  var isMobile = window.matchMedia('(max-width: 767px)').matches;

  function setupVideo(video) {
    var src = video.dataset.src ||
      (isMobile ? video.dataset.srcMobile : video.dataset.srcDesktop) ||
      video.dataset.srcDesktop;
    if (isMobile && video.dataset.posterMobile) video.poster = video.dataset.posterMobile;
    if (!src) return;

    var showPoster = function () { video.classList.add('is-ready'); };
    if (reduceMotion) {
      // Keep the still poster visible, never download the video
      var probe = new Image();
      probe.onload = showPoster;
      probe.src = video.poster;
      return;
    }

    // Always muted + inline + looping, so every browser (incl. iOS) may autoplay it
    video.muted = true; video.defaultMuted = true; video.playsInline = true; video.loop = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('autoplay', '');
    var rate = parseFloat(video.dataset.rate) || 1;
    var applyRate = function () { if (video.playbackRate !== rate) { video.defaultPlaybackRate = rate; video.playbackRate = rate; } };
    video.addEventListener('loadedmetadata', applyRate);
    video.addEventListener('play', applyRate);
    // Safety net if loop is ignored
    video.addEventListener('ended', function () { video.currentTime = 0; video.play().catch(function () {}); });

    var loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      video.src = src;
      applyRate();
      video.addEventListener('playing', showPoster, { once: true });
      video.play().catch(function () {});
    }
    // If the browser blocked autoplay (e.g. iOS Low Power Mode), start on the first tap or scroll
    var kick = function () { if (loaded && video.paused && isVisible) video.play().catch(function () {}); };
    ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) { window.addEventListener(ev, kick, { passive: true }); });
    var isVisible = false;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isVisible = entry.isIntersecting;
          if (entry.isIntersecting) {
            load();
            video.play().catch(function () {});
          } else if (loaded) {
            video.pause();
          }
        });
      }, { rootMargin: '200px 0px' }).observe(video);
    } else {
      isVisible = true;
      load();
    }
  }

  document.querySelectorAll('.hero__video, .media-frame__video, .person-card__video, .group-wave__video, .footer__video').forEach(setupVideo);

  /* ---------- Scroll reveals ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

    revealEls.forEach(function (el, i) {
      // Small stagger for siblings in the same list
      var parent = el.parentElement;
      var index = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
      el.style.transitionDelay = Math.min(index, 4) * 80 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Forms (Formspree, with a plain-text fallback) ---------- */
  var DE = (document.documentElement.lang || '').indexOf('de') === 0;
  var T = DE ? {
    or: ' oder schreiben Sie an ', fill: 'Bitte füllen Sie die markierten Felder aus.',
    notYet: 'Das Formular ist noch nicht verbunden. Bitte schreiben Sie vorerst an ', us: 'uns',
    sending: 'Wird gesendet…', ok: 'Vielen Dank. Ihre Nachricht wurde gesendet, wir melden uns bei Ihnen.',
    fail: 'Die Nachricht konnte leider nicht gesendet werden. Bitte versuchen Sie es erneut'
  } : {
    or: ' or email ', fill: 'Please fill in the highlighted fields.',
    notYet: 'The form is not connected yet. Please email ', us: 'us',
    sending: 'Sending…', ok: 'Thank you. Your message has been sent and we will get back to you.',
    fail: 'Sorry, the message could not be sent. Please try again'
  };
  document.querySelectorAll('[data-form]').forEach(function (form) {
    var status = form.querySelector('.form__status');
    var email = form.dataset.fallbackEmail;
    var direct = email ? T.or + email : '';
    function say(msg, kind) {
      if (!status) return;
      status.textContent = msg;
      status.className = 'form__status' + (kind ? ' is-' + kind : '');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = [];
      form.querySelectorAll('[required]').forEach(function (field) {
        var ok = field.type === 'checkbox' ? field.checked : field.value.trim() !== '' && field.checkValidity();
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) invalid.push(field);
      });
      if (invalid.length) {
        say(T.fill, 'error');
        invalid[0].focus();
        return;
      }
      if (form.action.indexOf('FORMSPREE_FORM_ID') !== -1) {
        say(T.notYet + (email || T.us) + '.', 'error');
        return;
      }
      var button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      say(T.sending);
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        form.reset();
        say(T.ok, 'success');
      }).catch(function () {
        say(T.fail + direct + '.', 'error');
      }).then(function () {
        if (button) button.disabled = false;
      });
    });
  });


  /* ---------- Parallax (subtle; off for reduced motion) ----------
     · hero / page-hero backgrounds drift slower than the page, hero text lifts and fades
     · photos and videos inside frames glide inside their crop
     · section titles shift a few pixels against the scroll */
  (function parallax() {
    if (reduceMotion || !('requestAnimationFrame' in window)) return;
    var root = document.documentElement;
    root.classList.add('has-parallax');
    var small = window.matchMedia('(max-width: 767px)');
    var heroes = [].slice.call(document.querySelectorAll('.hero, .page-hero')).map(function (s) {
      return {
        sec: s,
        bg: s.querySelector('.hero__media, .page-hero__media'),
        fg: [].slice.call(s.querySelectorAll(':scope > .container'))
      };
    });
    var inner = [].slice.call(document.querySelectorAll(
      '.media-frame > img, .media-frame > video, .person-card__pic > img, .person-card__pic > video'));
    var titles = [].slice.call(document.querySelectorAll('main .section-title, main .cta-band__title'));
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight, y = window.scrollY, k = small.matches ? 0.6 : 1;

      heroes.forEach(function (h) {
        var r = h.sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var s = Math.max(0, -r.top);
        if (h.bg) h.bg.style.translate = '0 ' + (s * 0.4 * k).toFixed(1) + 'px';
        h.fg.forEach(function (c) {
          c.style.translate = '0 ' + (s * 0.18 * k).toFixed(1) + 'px';
          c.style.opacity = Math.max(0, 1 - s / (r.height * 0.9)).toFixed(3);
        });
      });

      inner.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        // -1 (frame entering at the bottom) … 1 (frame leaving at the top)
        var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
        el.style.translate = '0 ' + (p * r.height * 0.06 * k).toFixed(1) + 'px';
      });

      titles.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2);
        el.style.translate = '0 ' + (p * 18 * k).toFixed(1) + 'px';
      });
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  })();


  /* ---------- Before / after sliders ---------- */
  document.querySelectorAll('[data-ba]').forEach(function (fig) {
    var box = fig.querySelector('.ba__box'), range = fig.querySelector('.ba__range');
    if (!box || !range) return;
    function set(v) { v = Math.max(0, Math.min(100, v)); box.style.setProperty('--pos', v + '%'); range.value = Math.round(v); }
    function fromEvent(e) { var r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    var dragging = false;
    box.addEventListener('pointerdown', function (e) { dragging = true; box.setPointerCapture(e.pointerId); fromEvent(e); stopHint = true; });
    box.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    box.addEventListener('pointerup', function () { dragging = false; });
    box.addEventListener('pointercancel', function () { dragging = false; });
    range.addEventListener('input', function () { stopHint = true; set(+range.value); });
    // One gentle "drag me" hint when the slider first comes into view
    var stopHint = false;
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var t0 = null, D = 1600;
      (function step(ts) {
        if (stopHint) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / D);
        set(50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p));
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    }, { threshold: 0.6 });
    io.observe(box);
  });

  /* ---------- Counting numbers (proof figures such as 50+ and 30,000+) ---------- */
  (function counters() {
    var els = [].slice.call(document.querySelectorAll('.proof__value')).map(function (el) {
      var target = el.querySelector('.accent') || el;
      var m = /^(\d[\d,]*)(\+?)$/.exec(target.textContent.trim());
      return m ? { el: el, t: target, n: parseInt(m[1].replace(/,/g, ''), 10), plus: m[2], comma: m[1].indexOf(',') > -1, text: target.textContent.trim() } : null;
    }).filter(Boolean);
    if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
    function fmt(v, c) { return c ? v.toLocaleString('en-US') : String(v); }
    els.forEach(function (c) {
      c.el.setAttribute('aria-label', c.text);
      c.t.style.fontVariantNumeric = 'tabular-nums';
      c.t.textContent = fmt(0, c.comma) + c.plus;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var c = els.filter(function (x) { return x.el === entry.target; })[0], t0 = null, D = 1400;
        (function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / D), e = 1 - Math.pow(1 - p, 3);
          c.t.textContent = fmt(Math.round(c.n * e), c.comma) + c.plus;
          if (p < 1) requestAnimationFrame(step); else c.t.textContent = c.text;
        })(performance.now());
      });
    }, { threshold: 0.6 });
    els.forEach(function (c) { io.observe(c.el); });
  })();

  /* ---------- Footer year ---------- */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ---------- Spam protection (Cloudflare Turnstile) and analytics (GA4 with consent) ----------
   Both are off until js/config.js has a key / ID. */
(function () {
  var C = window.CHEMDISTRY_CONFIG || {};

  // The site key only works on chemdistry.com. Elsewhere (previews) show where the check will sit.
  var liveHost = /(^|\.)chemdistry\.com$/.test(location.hostname);
  if (C.turnstileSiteKey && !liveHost) {
    document.querySelectorAll('[data-form]').forEach(function (form) {
      var ph = document.createElement('div');
      ph.className = 'form__captcha form__captcha--placeholder';
      ph.textContent = 'Security check (Cloudflare Turnstile) appears here on chemdistry.com';
      form.insertBefore(ph, form.querySelector('[type="submit"]'));
    });
  }
  if (C.turnstileSiteKey && liveHost) {
    var forms = document.querySelectorAll('[data-form]');
    if (forms.length) {
      forms.forEach(function (form) {
        var box = document.createElement('div');
        box.className = 'cf-turnstile form__captcha';
        box.setAttribute('data-sitekey', C.turnstileSiteKey);
        box.setAttribute('data-theme', 'dark');
        var btn = form.querySelector('[type="submit"]');
        form.insertBefore(box, btn);
      });
      var ts = document.createElement('script');
      ts.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      ts.async = true; ts.defer = true;
      document.head.appendChild(ts);
    }
  }

  if (C.gaMeasurementId) {
    var KEY = 'chemdistry-analytics';
    var load = function () {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.gaMeasurementId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', C.gaMeasurementId, { anonymize_ip: true });
    };
    var choice = null;
    try { choice = localStorage.getItem(KEY); } catch (e) {}
    if (choice === 'yes') {
      load();
    } else if (choice !== 'no') {
      var bar = document.createElement('div');
      bar.className = 'consent';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Cookie notice');
      var root = (document.querySelector('link[rel="stylesheet"][href$="css/styles.css"]') || {}).getAttribute
        ? document.querySelector('link[rel="stylesheet"][href$="css/styles.css"]').getAttribute('href').replace('css/styles.css', '') : '';
      bar.innerHTML = '<p>We use Google Analytics cookies to understand how visitors use this site. See our <a href="' + root + 'privacy/">privacy policy</a>.</p>' +
        '<div class="consent__actions"><button type="button" class="btn btn--primary" data-c="yes">Accept</button><button type="button" class="btn" data-c="no">Decline</button></div>';
      bar.addEventListener('click', function (e) {
        var v = e.target.getAttribute && e.target.getAttribute('data-c');
        if (!v) return;
        try { localStorage.setItem(KEY, v); } catch (err) {}
        if (v === 'yes') load();
        bar.remove();
      });
      document.body.appendChild(bar);
    }
  }
})();
