(function () {
  'use strict';
  var doc = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // Light / dark switch, remembered on this device.
  document.querySelectorAll('.theme-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = doc.dataset.theme === 'dark' ? 'light' : 'dark';
      doc.dataset.theme = next;
      store.set('prep-theme', next);
    });
  });

  // Offline support.
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var swUrl = document.body.classList.contains('guide') ? '../sw.js' : 'sw.js';
    window.addEventListener('load', function () { navigator.serviceWorker.register(swUrl).catch(function () {}); });
  }

  if (!document.body.classList.contains('guide')) return;

  // Contents drawer.
  var body = document.body, toc = document.getElementById('toc');
  var tocBtn = document.querySelector('.toc-btn'), scrim = document.querySelector('.scrim');
  function setToc(open) {
    body.classList.toggle('toc-open', open);
    scrim.hidden = !open;
    tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      var a = toc.querySelector('a.active');
      if (a) a.scrollIntoView({ block: 'center' });
    }
  }
  tocBtn.addEventListener('click', function () { setToc(!body.classList.contains('toc-open')); });
  scrim.addEventListener('click', function () { setToc(false); });
  toc.querySelector('.toc-close').addEventListener('click', function () { setToc(false); });
  toc.addEventListener('click', function (e) { if (e.target.closest('a')) setToc(false); });

  // Highlight the section being read.
  var links = {};
  toc.querySelectorAll('ol a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var heads = Array.prototype.slice.call(document.querySelectorAll('.doc h2[id]'));
  var current = null;
  function markActive() {
    var y = window.scrollY + 90, id = null;
    for (var i = 0; i < heads.length; i++) { if (heads[i].offsetTop <= y) id = heads[i].id; else break; }
    if (id === current) return;
    if (current && links[current]) links[current].classList.remove('active');
    current = id;
    if (id && links[id]) links[id].classList.add('active');
  }

  // Reading progress and back-to-top.
  var bar = document.querySelector('.progress span'), toTop = document.querySelector('.to-top');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = doc.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 0) + '%';
      toTop.hidden = window.scrollY < 900;
      markActive();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  // Copy buttons on code blocks.
  document.querySelectorAll('.code .copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.closest('.code').querySelector('pre').innerText;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      else {
        var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        t.remove();
      }
    });
  });

  // Checklists remember their ticks.
  document.querySelectorAll('.task input[data-key]').forEach(function (c) {
    var k = 'prep-task-' + c.dataset.key;
    c.checked = store.get(k) === '1';
    c.addEventListener('change', function () { store.set(k, c.checked ? '1' : '0'); });
  });

  // Full-screen diagram viewer. Tap to zoom; phone back button closes it.
  var lb = document.querySelector('.lightbox'), lbImg = lb.querySelector('img');
  var lbScroll = lb.querySelector('.lb-scroll'), lbCap = lb.querySelector('.lb-cap');
  function openLb(a) {
    lbImg.src = a.getAttribute('href');
    lbImg.alt = a.querySelector('img').alt;
    lbCap.textContent = a.querySelector('img').alt;
    // Narrow phone screens open zoomed in, so the text is readable at once.
    lb.classList.toggle('zoomed', window.innerWidth < 700);
    lb.hidden = false;
    lbScroll.scrollLeft = 0; lbScroll.scrollTop = 0;
    body.classList.add('lb-open');
    history.pushState({ lb: 1 }, '');
  }
  function closeLb(fromPop) {
    if (lb.hidden) return;
    lb.hidden = true;
    body.classList.remove('lb-open');
    if (!fromPop && history.state && history.state.lb) history.back();
  }
  document.querySelectorAll('.diagram a.zoom').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openLb(a); });
  });
  lb.querySelector('.lb-close').addEventListener('click', function () { closeLb(false); });
  lbScroll.addEventListener('click', function (e) { if (e.target === lbScroll) closeLb(false); });
  lbImg.addEventListener('click', function (e) {
    var r = lbImg.getBoundingClientRect();
    var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    var zoom = !lb.classList.contains('zoomed');
    lb.classList.toggle('zoomed', zoom);
    if (zoom) {
      lbScroll.scrollLeft = fx * lbImg.offsetWidth - lbScroll.clientWidth / 2;
      lbScroll.scrollTop = fy * lbImg.offsetHeight - lbScroll.clientHeight / 2;
    }
  });
  window.addEventListener('popstate', function () { closeLb(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!lb.hidden) closeLb(false); else setToc(false); }
  });
})();
