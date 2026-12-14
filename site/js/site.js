/* Fort Worth Heat & Air - small vanilla script for the few interactive bits
   that HTML/CSS can't handle on their own. No frameworks, no build step. */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function swap(el, on, off, active) {
    on.split(' ').filter(Boolean).forEach(function (c) { el.classList.toggle(c, active); });
    off.split(' ').filter(Boolean).forEach(function (c) { el.classList.toggle(c, !active); });
  }

  /* ---------- Booking popup (FieldPulse) ---------- */
  window.HCPWidget = {
    openModal: function () {
      if (document.getElementById('fp-modal')) return;
      var modal = document.createElement('div');
      modal.id = 'fp-modal';
      modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.75);display:flex;align-items:center;justify-content:center;z-index:9999;';
      modal.innerHTML =
        '<div style="position:relative;width:95%;max-width:1000px;height:90%;background:white;border-radius:12px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.4);">' +
        '<button onclick="document.getElementById(\'fp-modal\').remove()" style="position:absolute;top:12px;right:18px;font-size:28px;font-weight:bold;background:none;border:none;cursor:pointer;z-index:10;">×</button>' +
        '<iframe src="https://portal.fieldpulse.com/fortworthheatandair" width="100%" height="100%" style="border:none;" title="Request Service"></iframe>' +
        '</div>';
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }
  };

  /* ---------- Offer / special popups ---------- */
  function openModal(m) {
    if (!m) return;
    var f = $('iframe[data-src]', m);
    if (f && !f.src) f.src = f.getAttribute('data-src');
    m.style.display = '';
  }
  function closeModal(m) { if (m) m.style.display = 'none'; }

  /* ---------- Clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;
    if ((el = t.closest('[data-book]'))) {
      var nav = document.getElementById('nav-toggle');
      if (nav) nav.checked = false;
      window.HCPWidget.openModal();
    } else if ((el = t.closest('[data-modal-open]'))) {
      openModal(document.getElementById(el.getAttribute('data-modal-open')));
    } else if ((el = t.closest('[data-modal-close]'))) {
      closeModal(el.closest('[data-modal]'));
    } else if (t.matches('[data-modal]')) {
      closeModal(t);
    } else if ((el = t.closest('[data-scroll-to]'))) {
      document.getElementById(el.getAttribute('data-scroll-to')).scrollIntoView({ behavior: 'smooth' });
    } else if ((el = t.closest('[data-apply]'))) {
      window.open('https://app.gethearth.com/partners/fort-worth-heat-and-air-1/lisa/apply', '_blank');
    }
    // Payment plan cards (select on click, like before)
    if ((el = t.closest('[data-plan]'))) selectPlan(el.getAttribute('data-plan'));
    // Tabs
    if ((el = t.closest('[data-tab]'))) selectTab(el.getAttribute('data-tab'));
  });

  /* ---------- Tabs (Heater Replacement guide) ---------- */
  function selectTab(id) {
    $$('[data-tab]').forEach(function (b) {
      swap(b, 'bg-[#003049] text-white', 'bg-white text-gray-700 hover:bg-gray-100', b.getAttribute('data-tab') === id);
    });
    $$('[data-tab-panel]').forEach(function (p) {
      p.style.display = p.getAttribute('data-tab-panel') === id ? '' : 'none';
    });
  }

  /* ---------- Payment plan cards ---------- */
  function selectPlan(id) {
    $$('[data-plan]').forEach(function (card) {
      var on = card.getAttribute('data-plan') === id;
      swap(card, 'ring-2 ring-[#780000] transform -translate-y-2', '', on);
      swap(card.firstElementChild, 'bg-[#003049] text-white', 'bg-gray-100 text-[#003049]', on);
      var btn = $('[data-apply]', card);
      if (btn) swap(btn, 'bg-[#780000] hover:bg-[#5a0000] text-white', 'bg-gray-200 hover:bg-gray-300 text-gray-800', on);
    });
  }

  /* ---------- Payment calculator ---------- */
  var range = $('[data-calc-range]'), term = $('[data-calc-term]');
  if (range && term) {
    var calc = function () {
      var cost = Number(range.value);
      var monthly = term.value.indexOf('0%') !== -1 ? cost / 12 : cost / 24;
      $('[data-calc-cost]').textContent = cost;
      $('[data-calc-cost-fmt]').textContent = cost.toLocaleString();
      $('[data-calc-monthly]').textContent = monthly.toFixed(2);
      $('[data-calc-term-label]').textContent = term.value;
    };
    range.addEventListener('input', calc);
    term.addEventListener('change', calc);
  }

  /* ---------- Review carousels ---------- */
  $$('[data-carousel-track]').forEach(function (track) {
    var root = track.parentElement;
    while (root && !$('[data-carousel-next]', root)) root = root.parentElement;
    if (!root) return;
    var dotsWrap = ($('[data-carousel-dot]', root) || {}).parentElement;
    var dotTpl = dotsWrap && $('[data-carousel-dot]', dotsWrap).cloneNode(true);
    var count = track.children.length, page = 0, perPage = 3, pages = 1;

    function measure() {
      var w = track.children[0] && track.children[0].offsetWidth;
      if (w) perPage = Math.max(1, Math.round(track.clientWidth / w));
      var newPages = Math.ceil(count / perPage);
      if (newPages !== pages || (dotsWrap && dotsWrap.children.length !== newPages)) {
        pages = newPages;
        if (dotsWrap) {
          dotsWrap.innerHTML = '';
          for (var i = 0; i < pages; i++) dotsWrap.appendChild(dotTpl.cloneNode(true));
        }
      }
      go(Math.min(page, pages - 1));
    }
    function go(p) {
      page = (p + pages) % pages;
      track.style.transform = 'translateX(-' + page * 100 + '%)';
      if (dotsWrap) $$('[data-carousel-dot]', dotsWrap).forEach(function (d, i) {
        swap(d, 'bg-white', 'bg-[#00283e]', i === page);
      });
    }
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-carousel-next]')) go(page + 1);
      else if (e.target.closest('[data-carousel-prev]')) go(page - 1);
      else {
        var d = e.target.closest('[data-carousel-dot]');
        if (d) go(Array.prototype.indexOf.call(d.parentElement.children, d));
      }
    });
    window.addEventListener('resize', measure);
    measure();
  });

  /* ---------- Countdown (specials) ---------- */
  var cd = $$('[data-countdown]');
  if (cd.length) {
    var target = new Date('2027-03-01T05:59:59Z');
    var tick = function () {
      var d = Math.max(0, target - new Date());
      var v = {
        DAYS: Math.floor(d / 86400000),
        HOURS: Math.floor((d % 86400000) / 3600000),
        MINS: Math.floor((d % 3600000) / 60000),
        SECS: Math.floor((d % 60000) / 1000)
      };
      cd.forEach(function (el) { el.textContent = String(v[el.getAttribute('data-countdown')]).padStart(2, '0'); });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Floating particles (air quality pages) ---------- */
  $$('[data-particles]').forEach(function (box) {
    var ps = [];
    for (var i = 0; i < 30; i++) {
      var p = {
        size: Math.random() * 4 + 1, x: Math.random() * 100, y: Math.random() * 100,
        sx: (Math.random() - 0.5) * 0.3, sy: (Math.random() - 0.5) * 0.3,
        op: Math.random() * 0.1 + 0.05, circle: Math.random() > 0.7, el: document.createElement('div')
      };
      p.el.className = p.circle ? 'absolute rounded-full bg-white' : 'absolute bg-white';
      var s = p.el.style;
      s.width = p.size + 'px';
      s.height = (p.circle ? p.size : p.size * 0.3) + 'px';
      s.opacity = p.op;
      s.transition = 'all 0.5s ease';
      if (!p.circle) { s.borderRadius = '50%'; s.transform = 'rotate(45deg)'; }
      box.appendChild(p.el);
      ps.push(p);
    }
    var move = function () {
      ps.forEach(function (p) {
        p.x = (p.x + p.sx + 100) % 100; p.y = (p.y + p.sy + 100) % 100;
        p.el.style.left = p.x + '%'; p.el.style.top = p.y + '%';
      });
    };
    move();
    setInterval(move, 100);
  });

  /* ---------- Forms (EmailJS) ---------- */
  var EMAILJS_KEY = 'ZOo7SxVfK4NkOVjmq';
  function emailjsSend(service, template, params) {
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: service, template_id: template, user_id: EMAILJS_KEY, template_params: params })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  function formParams(form) {
    var o = {};
    new FormData(form).forEach(function (v, k) { o[k] = v; });
    return o;
  }

  // "Request Service" sidebar form (city pages, etc.)
  $$('form[data-emailjs-form]').forEach(function (form) {
    var ids = form.getAttribute('data-emailjs-form').split('|');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      emailjsSend(ids[0], ids[1], formParams(form)).then(function () {
        alert('Your request has been sent!');
        form.reset();
      }, function () {
        alert('Something went wrong, please try again.');
      });
    });
  });

  // Book Now page
  $$('form[data-booking-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = formParams(form);
      p.time = new Date().toLocaleString();
      emailjsSend('service_ncpgz2q', 'template_pnr62sd', p).then(function () {
        alert('✅ Booking request sent successfully!');
        form.reset();
      }, function () {
        alert('❌ Failed to send. Please try again later.');
      });
    });
  });

  // Forms that never sent anywhere in the React version either (kept as-is)
  $$('form[data-noop-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  });
})();
