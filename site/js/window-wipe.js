/* ================================================================
   PRECISION WINDOW CLEANING — window-wipe.js
   Scroll-linked frame-sequence animation. Canvas-based, no deps.
   ================================================================ */

'use strict';

(function () {
  /* ── Config ────────────────────────────────────────────────────── */
  var FRAME_COUNT = 102;
  var NATIVE_W    = 800;
  var NATIVE_H    = 496;
  var BG          = '#0A0A0A';

  var OVERLAYS = [
    {
      lines: ["Oklahoma's Premier", 'Window Cleaning'],
      align: 'center',
      enter: 0,
      peak:  0.04,
      hold:  0.17,
      exit:  0.22,
    },
    {
      lines: ['Streak-free results.', 'Guaranteed.'],
      align: 'left',
      enter: 0.24,
      peak:  0.30,
      hold:  0.43,
      exit:  0.48,
    },
    {
      lines: ['Windows. Gutters.', 'Pressure Washing.'],
      align: 'right',
      enter: 0.52,
      peak:  0.60,
      hold:  0.73,
      exit:  0.78,
    },
    {
      lines: ['Get your free', 'estimate today.'],
      align: 'center',
      enter: 0.82,
      peak:  0.90,
      hold:  1.0,
      exit:  1.1, // stays visible at end of scroll
      cta:   true,
    },
  ];

  /* ── State ─────────────────────────────────────────────────────── */
  var frames       = new Array(FRAME_COUNT);
  var loadedCount  = 0;
  var allLoaded    = false;
  var currentFrame = 0;
  var rafPending   = false;

  var container, canvas, ctx, loadBar, loadPct, scrollIndicator;

  /* ── Helpers ───────────────────────────────────────────────────── */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }

  function invlerp(a, b, v) {
    if (a === b) return 0;
    return clamp((v - a) / (b - a), 0, 1);
  }

  function overlayOpacity(o, p) {
    if (p < o.enter) return 0;
    if (p < o.peak)  return invlerp(o.enter, o.peak, p);
    if (p < o.hold)  return 1;
    if (p < o.exit)  return 1 - invlerp(o.hold, o.exit, p);
    return 0;
  }

  function overlayY(o, p) {
    // Slides up 16px → 0 as it enters
    if (p >= o.peak) return 0;
    return lerp(16, 0, invlerp(o.enter, o.peak, p));
  }

  /* ── DOM overlay elements ──────────────────────────────────────── */
  function buildOverlays(wrapper) {
    return OVERLAYS.map(function (o) {
      var div = document.createElement('div');
      div.className = 'ww-overlay ww-overlay--' + o.align;

      o.lines.forEach(function (line) {
        var span = document.createElement('span');
        span.textContent = line;
        div.appendChild(span);
      });

      if (o.cta) {
        var a = document.createElement('a');
        a.href = 'contact.html';
        a.className = 'btn btn-primary ww-cta';
        a.textContent = 'Get a Free Estimate →';
        div.appendChild(a);
      }

      wrapper.appendChild(div);
      return div;
    });
  }

  /* ── Load frames ───────────────────────────────────────────────── */
  function loadFrames(onDone) {
    for (var i = 0; i < FRAME_COUNT; i++) {
      (function (index) {
        var img = new Image();
        img.onload = img.onerror = function () {
          frames[index] = img;
          loadedCount++;
          // Update loading bar
          var pct = Math.round((loadedCount / FRAME_COUNT) * 100);
          if (loadBar) loadBar.style.width = pct + '%';
          if (loadPct) loadPct.textContent = 'Loading ' + pct + '%';
          if (loadedCount === FRAME_COUNT) {
            allLoaded = true;
            onDone();
          }
        };
        img.src = 'frames/frame_' + String(index + 1).padStart(3, '0') + '.jpg';
      })(i);
    }
  }

  /* ── Canvas draw ───────────────────────────────────────────────── */
  function sizeCanvas() {
    if (!canvas) return;
    var dpr = window.devicePixelRatio || 1;
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
  }

  function drawFrame(index) {
    if (!ctx) return;
    var img = frames[index];
    if (!img || !img.complete || !img.naturalWidth) return;

    var dpr = window.devicePixelRatio || 1;
    var W   = canvas.width  / dpr;
    var H   = canvas.height / dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    var scale = Math.min(W / NATIVE_W, H / NATIVE_H);
    var dw    = NATIVE_W * scale;
    var dh    = NATIVE_H * scale;
    var x     = (W - dw) / 2;
    var y     = (H - dh) / 2;

    ctx.drawImage(img, x, y, dw, dh);
  }

  /* ── Scroll → progress ─────────────────────────────────────────── */
  function getScrollProgress() {
    if (!container) return 0;
    var rect  = container.getBoundingClientRect();
    var total = container.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  /* ── Update all overlays ───────────────────────────────────────── */
  var overlayEls;

  function updateOverlays(p) {
    if (!overlayEls) return;
    overlayEls.forEach(function (el, i) {
      var o   = OVERLAYS[i];
      var op  = overlayOpacity(o, p);
      var ty  = overlayY(o, p);
      el.style.opacity   = op;
      el.style.transform = 'translateY(' + ty + 'px)';
      el.style.pointerEvents = (o.cta && op > 0.5) ? 'auto' : 'none';
    });
  }

  /* ── Scroll indicator ──────────────────────────────────────────── */
  function updateScrollIndicator(p) {
    if (!scrollIndicator) return;
    var op = clamp(1 - p / 0.06, 0, 1);
    scrollIndicator.style.opacity = op;
  }

  /* ── Main render tick ──────────────────────────────────────────── */
  function onScroll() {
    if (!allLoaded) return;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      var p     = getScrollProgress();
      var idx   = Math.round(p * (FRAME_COUNT - 1));
      idx       = clamp(idx, 0, FRAME_COUNT - 1);
      if (idx !== currentFrame) {
        currentFrame = idx;
        drawFrame(idx);
      }
      updateOverlays(p);
      updateScrollIndicator(p);
    });
  }

  /* ── Build DOM ─────────────────────────────────────────────────── */
  function buildHero() {
    container = document.getElementById('ww-container');
    if (!container) return false;

    /* Sticky pane */
    var sticky = document.createElement('div');
    sticky.className = 'ww-sticky';
    container.appendChild(sticky);

    /* Canvas */
    canvas = document.createElement('canvas');
    canvas.className     = 'ww-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    sticky.appendChild(canvas);
    ctx = canvas.getContext('2d');
    sizeCanvas();

    /* Loading overlay */
    var loader = document.createElement('div');
    loader.className = 'ww-loader';
    loader.id        = 'ww-loader';
    loader.innerHTML =
      '<div class="ww-spinner"></div>' +
      '<div class="ww-bar-track"><div class="ww-bar" id="ww-bar"></div></div>' +
      '<p class="ww-pct" id="ww-pct">Loading 0%</p>';
    sticky.appendChild(loader);
    loadBar = loader.querySelector('#ww-bar');
    loadPct = loader.querySelector('#ww-pct');

    /* Overlay text wrapper */
    var overlayWrap = document.createElement('div');
    overlayWrap.className = 'ww-overlays';
    sticky.appendChild(overlayWrap);
    overlayEls = buildOverlays(overlayWrap);

    /* Scroll indicator */
    scrollIndicator = document.createElement('div');
    scrollIndicator.className = 'ww-scroll-hint';
    scrollIndicator.setAttribute('aria-hidden', 'true');
    scrollIndicator.innerHTML =
      '<span class="ww-scroll-label">Scroll</span>' +
      '<div class="ww-scroll-line"></div>';
    sticky.appendChild(scrollIndicator);

    return true;
  }

  /* ── Init ──────────────────────────────────────────────────────── */
  function init() {
    if (!buildHero()) return;

    window.addEventListener('resize', function () {
      sizeCanvas();
      if (allLoaded) drawFrame(currentFrame);
    }, { passive: true });

    window.addEventListener('scroll', onScroll, { passive: true });

    loadFrames(function () {
      var loader = document.getElementById('ww-loader');
      if (loader) {
        loader.style.transition = 'opacity 0.5s';
        loader.style.opacity = '0';
        setTimeout(function () { loader.style.display = 'none'; }, 500);
      }
      /* Apply visible class so overlays can fade in */
      var overlayWrap = document.querySelector('.ww-overlays');
      if (overlayWrap) overlayWrap.classList.add('ww-overlays--ready');

      drawFrame(0);
      onScroll(); // sync to current scroll position
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
