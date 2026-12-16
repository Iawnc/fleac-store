(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WAITLIST_ENDPOINT = ''; // Conectează aici Formspree / Resend / API route

  const ITEMS = [
    {
      name: 'Floare la ureche',
      meta: '9.400 împunsături',
      dot: '#EB5E3C',
      wordL: 'FLOARE',
      wordR: 'LA URECHE',
      bg: '#D5E384',
      img: './assets/cutout-flower.webp',
      caption: 'Ușor de oferit, greu de uitat.'
    },
    {
      name: 'În al 9-lea cer',
      meta: '8.700 împunsături',
      dot: '#F0B629',
      wordL: 'ÎN AL',
      wordR: '9-LEA CER',
      bg: '#C2E5D3',
      img: './assets/cutout-cloud.webp',
      caption: 'Un mic nor cu soare la pachet.'
    },
    {
      name: 'Rupt din stele',
      meta: '10.200 împunsături',
      dot: '#1F4BB5',
      wordL: 'RUPT',
      wordR: 'DIN STELE',
      bg: '#FFE06B',
      img: './assets/cutout-spark.webp',
      caption: '10.200 de împunsături, zero deranj.'
    },
    {
      name: 'Din inimă',
      meta: '8.900 împunsături',
      dot: '#E4527E',
      wordL: 'DIN',
      wordR: 'INIMĂ',
      bg: '#F8C9D8',
      img: './assets/cutout-heart.webp',
      caption: 'Bine, și un pic din mașina de brodat.'
    }
  ];

  /* =========================================================
     1. Animated Logo `fleac` (Silkscreen, Fraunces, Rubik Bubbles, Space Mono)
     ========================================================= */
  const VOICES = [
    { cls: 'font-0', font: 'normal 700 85px "Silkscreen"' },
    { cls: 'font-1', font: 'normal 900 112px "Fraunces"' },
    { cls: 'font-2', font: 'normal 400 106px "Rubik Bubbles"' },
    { cls: 'font-3', font: 'normal 700 100px "Space Mono"' }
  ];

  const wordmark = document.getElementById('wordmark');
  async function initLogo() {
    if (!wordmark) return;
    const slots = Array.from(wordmark.querySelectorAll('.slot'));
    const glyphs = slots.map((s) => s.querySelector('.glyph'));

    if (document.fonts && document.fonts.load) {
      await Promise.all(
        VOICES.map((v) => document.fonts.load(v.font, 'fleac').catch(() => null))
      );
      await document.fonts.ready;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      slots.forEach((slot) => {
        const ch = slot.dataset.char;
        let maxInk = 0;
        VOICES.forEach((v) => {
          ctx.font = v.font;
          const m = ctx.measureText(ch);
          const ink =
            typeof m.actualBoundingBoxLeft === 'number' &&
            typeof m.actualBoundingBoxRight === 'number'
              ? m.actualBoundingBoxLeft + m.actualBoundingBoxRight
              : m.width;
          if (ink > maxInk) maxInk = ink;
        });
        if (maxInk > 0) {
          slot.style.width = ((maxInk / 100) + (ch === 'l' ? 0.08 : 0.095)).toFixed(4) + 'em';
        }
      });
    }

    wordmark.classList.add('is-ready');
    if (prefersReducedMotion) return;

    let charIndex = 0;
    let targetVoice = 1;
    let timerId = null;

    function tick() {
      const g = glyphs[charIndex];
      VOICES.forEach((v) => g.classList.remove(v.cls));
      g.classList.add(VOICES[targetVoice].cls);
      charIndex += 1;
      let delay = 260;
      if (charIndex >= glyphs.length) {
        charIndex = 0;
        targetVoice = (targetVoice + 1) % VOICES.length;
        delay = 440;
      }
      timerId = window.setTimeout(tick, delay);
    }

    const start = () => { if (timerId === null) timerId = window.setTimeout(tick, 260); };
    const stop = () => { if (timerId !== null) { window.clearTimeout(timerId); timerId = null; } };
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }

  /* =========================================================
     2. Interactive 3D Hero Embroidery Carousel (No arrows, no tag — clean!)
     ========================================================= */
  const heroCarousel = document.getElementById('hero-carousel');
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));

  let heroActive = 2; // Start on Scânteia
  let heroTiltX = 0;
  let heroTiltY = 0;

  function layoutHeroCarousel() {
    const n = heroSlides.length;
    const isNarrow = window.innerWidth <= 760;
    const spreadX = isNarrow ? 54 : 84;

    heroSlides.forEach((slide, i) => {
      let rel = (i - heroActive + n) % n;
      if (rel > n / 2) rel -= n;

      if (rel === 0) {
        slide.style.zIndex = '10';
        slide.style.opacity = '1';
        slide.style.transform = `translate(-50%, -50%) translate3d(0, 0, 0) scale(1.06) rotateX(${heroTiltX.toFixed(1)}deg) rotateY(${heroTiltY.toFixed(1)}deg)`;
      } else if (rel === -1 || rel === 1) {
        slide.style.zIndex = '6';
        slide.style.opacity = '0.88';
        slide.style.transform = `translate(-50%, -50%) translate3d(${rel * spreadX}%, 6%, -120px) scale(0.72) rotateZ(${rel * 9}deg) rotateY(${-rel * 18}deg)`;
      } else {
        slide.style.zIndex = '2';
        slide.style.opacity = '0';
        slide.style.transform = `translate(-50%, -50%) translate3d(0, 10%, -260px) scale(0.5)`;
      }
    });
  }

  function stepHero(delta) {
    heroActive = (heroActive + delta + heroSlides.length) % heroSlides.length;
    layoutHeroCarousel();
  }

  if (heroCarousel) {
    let downX = 0;
    let dragging = false;
    let swiped = false;

    heroCarousel.addEventListener('pointerdown', (e) => {
      dragging = true;
      swiped = false;
      downX = e.clientX;
    });

    heroCarousel.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - downX;
        if (Math.abs(dx) > 45) {
          stepHero(dx < 0 ? 1 : -1);
          dragging = false;
          swiped = true;
        }
        return;
      }
      if (!prefersReducedMotion && e.pointerType !== 'touch') {
        const r = heroCarousel.getBoundingClientRect();
        heroTiltY = ((e.clientX - r.left) / r.width - 0.5) * 24;
        heroTiltX = -((e.clientY - r.top) / r.height - 0.5) * 18;
        layoutHeroCarousel();
      }
    });

    heroCarousel.addEventListener('pointerup', () => { dragging = false; });
    heroCarousel.addEventListener('pointerleave', () => {
      dragging = false;
      heroTiltX = 0;
      heroTiltY = 0;
      layoutHeroCarousel();
    });

    heroSlides.forEach((slide, i) => {
      slide.addEventListener('click', () => {
        if (swiped) return;
        if (i !== heroActive) {
          heroActive = i;
          layoutHeroCarousel();
        } else {
          stepHero(1);
        }
      });
    });
  }

  /* =========================================================
     3. FIZZ Sticky Scroll Wordplay Showcase
     ========================================================= */
  const flipSection = document.getElementById('colectia');
  const flipSticky = document.getElementById('flip-sticky');
  const flipCounter = document.getElementById('flip-counter');
  const flipWordL = document.getElementById('flip-word-l');
  const flipWordR = document.getElementById('flip-word-r');
  const flipWrap = document.getElementById('flip-brooch-wrap');
  const flipImg = document.getElementById('flip-brooch-img');
  const flipCaption = document.getElementById('flip-caption');
  const flipBars = Array.from(document.querySelectorAll('.flip-bar'));

  let activeFlipIdx = 0;
  let flipSwapTimer = null;
  let flipEndTimer = null;

  function triggerBroochSpin(dirCls) {
    if (!flipWrap || prefersReducedMotion) return;
    flipWrap.classList.remove('is-flip-fwd', 'is-flip-rev');
    void flipWrap.offsetWidth;
    flipWrap.classList.add(dirCls);
    if (flipEndTimer) window.clearTimeout(flipEndTimer);
    flipEndTimer = window.setTimeout(() => {
      flipWrap.classList.remove('is-flip-fwd', 'is-flip-rev');
    }, 680);
  }

  function setFlipItem(idx, animate) {
    const initialized = flipImg && flipImg.dataset.init === '1';
    if (idx === activeFlipIdx && initialized) return;
    const prevIdx = activeFlipIdx;
    activeFlipIdx = idx;
    const item = ITEMS[idx];

    if (flipSticky) flipSticky.style.backgroundColor = item.bg;
    if (flipCounter) flipCounter.innerHTML = `<strong>0${idx + 1}</strong> / 0${ITEMS.length}`;
    if (flipWordL) flipWordL.textContent = item.wordL;
    if (flipWordR) flipWordR.textContent = item.wordR;
    if (flipCaption) flipCaption.textContent = item.caption;
    flipBars.forEach((b, i) => b.classList.toggle('is-active', i === idx));

    if (flipWrap && flipImg) {
      flipImg.dataset.init = '1';
      if (flipSwapTimer) window.clearTimeout(flipSwapTimer);

      if (animate && initialized && !prefersReducedMotion) {
        const dirCls = idx >= prevIdx ? 'is-flip-fwd' : 'is-flip-rev';
        triggerBroochSpin(dirCls);
        // Swap brooch art right at 90deg edge-on so it completes a crisp 360deg spin!
        flipSwapTimer = window.setTimeout(() => {
          flipImg.src = item.img;
          flipImg.alt = item.name;
        }, 160);
      } else {
        flipImg.src = item.img;
        flipImg.alt = item.name;
      }
    }
  }

  if (flipWrap) {
    flipWrap.addEventListener('pointermove', (e) => {
      if (prefersReducedMotion || e.pointerType === 'touch') return;
      const r = flipWrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      flipWrap.style.transform = `rotateX(${(-ny * 22).toFixed(1)}deg) rotateY(${(nx * 26).toFixed(1)}deg) scale(1.05)`;
    });
    flipWrap.addEventListener('pointerleave', () => {
      flipWrap.style.transform = '';
    });
    flipWrap.addEventListener('click', () => {
      triggerBroochSpin('is-flip-fwd');
    });
  }

  flipBars.forEach((bar) => {
    bar.addEventListener('click', () => {
      const idx = Number(bar.dataset.flipIdx || 0);
      if (!flipSection) return;
      const scrollable = Math.max(1, flipSection.offsetHeight - window.innerHeight);
      const y = flipSection.offsetTop + ((idx + 0.35) / ITEMS.length) * scrollable;
      window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      setFlipItem(idx, true);
    });
  });

  function onScrollFrame() {
    if (!flipSection) return;
    const rect = flipSection.getBoundingClientRect();
    const scrollable = Math.max(1, flipSection.offsetHeight - window.innerHeight);
    const progress = Math.min(0.9999, Math.max(0, -rect.top / scrollable));
    const idx = Math.min(ITEMS.length - 1, Math.floor(progress * ITEMS.length));
    const local = (progress * ITEMS.length) - idx;

    setFlipItem(idx, true);

    if (!prefersReducedMotion) {
      const isMobileFlip = window.innerWidth <= 820;
      const spread = Math.sin(local * Math.PI) * (isMobileFlip ? 10 : 24);
      if (flipWordL) {
        flipWordL.style.transform = isMobileFlip
          ? `translate3d(0, ${(-spread).toFixed(1)}px, 0)`
          : `translate3d(${(-spread).toFixed(1)}px, 0, 0)`;
      }
      if (flipWordR) {
        flipWordR.style.transform = isMobileFlip
          ? `translate3d(0, ${spread.toFixed(1)}px, 0)`
          : `translate3d(${spread.toFixed(1)}px, 0, 0)`;
      }
      if (flipWrap && !flipWrap.matches(':hover')) {
        const rot = (local - 0.5) * 14;
        const sc = 0.94 + Math.sin(local * Math.PI) * 0.09;
        flipWrap.style.transform = `rotateZ(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      }
    }
  }

  let scrollQueued = false;
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(() => {
        onScrollFrame();
        scrollQueued = false;
      });
    }
  }, { passive: true });

  /* =========================================================
     4. ELASTIC CLOTHESLINE PHYSICS (Malleable Rope + Pendulums!)
        Grab & tug ANY brooch in ANY direction — the cord bends
        elastically, neighbors react, release springs & swings!
     ========================================================= */
  const ropeStage = document.getElementById('rope-stage');
  const ropeSvg = document.getElementById('rope-svg');
  const ropeShadow = document.getElementById('rope-shadow');
  const ropeCord = document.getElementById('rope-cord');
  const ropeTwist = document.getElementById('rope-twist');
  const ropeNailL = document.getElementById('rope-nail-l');
  const ropeNailR = document.getElementById('rope-nail-r');
  const beeEl = document.getElementById('stitch-bee');
  const beeTrailEl = document.getElementById('bee-trail');
  const charmAnchors = Array.from(document.querySelectorAll('.charm-anchor'));

  if (ropeStage && ropeSvg && charmAnchors.length) {
    const X_FRACS = [0.16, 0.39, 0.61, 0.84];
    const SAG_FRACS = [0.58, 1.0, 1.0, 0.58]; // Natural catenary sag

    const nodes = charmAnchors.map((anchor, i) => ({
      anchor,
      body: anchor.querySelector('.charm-body'),
      restX: 0,
      restY: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      dragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0,
      moved: false,
      phase: i * 1.45
    }));

    let anchorL = { x: 0, y: 80 };
    let anchorR = { x: 1000, y: 80 };

    // Natural organic wandering flight for the embroidered bee (never flees cursor!)
    const bee = {
      x: 240,
      y: 250,
      facing: 1,
      smoothTilt: 0,
      phase: 0,
      lastTime: 0,
      trail: []
    };

    function measureRopeLayout() {
      const w = ropeStage.clientWidth;
      const h = ropeStage.clientHeight;
      ropeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

      const baseTop = Math.max(58, h * 0.14);
      const maxSag = Math.min(72, h * 0.14);
      anchorL = { x: 12, y: baseTop };
      anchorR = { x: w - 12, y: baseTop };

      if (ropeNailL) {
        ropeNailL.setAttribute('cx', String(anchorL.x));
        ropeNailL.setAttribute('cy', String(anchorL.y));
      }
      if (ropeNailR) {
        ropeNailR.setAttribute('cx', String(anchorR.x));
        ropeNailR.setAttribute('cy', String(anchorR.y));
      }

      nodes.forEach((n, i) => {
        const nx = w * X_FRACS[i];
        const ny = baseTop + maxSag * SAG_FRACS[i];
        const firstTime = n.restX === 0 && n.restY === 0;
        n.restX = nx;
        n.restY = ny;
        if (firstTime) {
          n.x = nx;
          n.y = ny;
        }
      });

      if (bee.trail.length === 0) {
        bee.x = w * 0.24;
        bee.y = Math.min(h - 65, baseTop + maxSag + 140);
      }
    }

    // Attach pointer drag, hover breeze, and click-to-toggle gift tag per brooch
    nodes.forEach((n) => {
      n.body.addEventListener('pointerenter', () => {
        if (!n.dragging && !prefersReducedMotion) {
          n.vAngle += (Math.random() > 0.5 ? 1 : -1) * 2.2;
          n.vy += 1.6;
        }
      });

      n.body.addEventListener('pointerdown', (e) => {
        const stageRect = ropeStage.getBoundingClientRect();
        n.dragging = true;
        n.moved = false;
        n.anchor.classList.add('is-dragging');
        try { n.body.setPointerCapture(e.pointerId); } catch (_) {}
        n.dragOffsetX = (e.clientX - stageRect.left) - n.x;
        n.dragOffsetY = (e.clientY - stageRect.top) - n.y;
      });

      n.body.addEventListener('pointermove', (e) => {
        if (!n.dragging) return;
        const stageRect = ropeStage.getBoundingClientRect();
        const rawX = (e.clientX - stageRect.left) - n.dragOffsetX;
        const rawY = (e.clientY - stageRect.top) - n.dragOffsetY;

        // Soft elastic stretch clamp around rest point so it feels genuinely tethered to the cord!
        const dx = rawX - n.restX;
        const dy = rawY - n.restY;
        if (Math.hypot(dx, dy) > 7) n.moved = true;

        const maxStretchX = Math.min(130, ropeStage.clientWidth * 0.16);
        const maxStretchY = 155;
        const clampedX = n.restX + Math.tanh(dx / maxStretchX) * maxStretchX;
        const clampedY = n.restY + Math.tanh(dy / maxStretchY) * maxStretchY;

        const prevX = n.x;
        n.x = clampedX;
        n.y = Math.max(36, clampedY);
        n.vAngle += (prevX - n.x) * 0.22;
      });

      const release = () => {
        if (!n.dragging) return;
        n.dragging = false;
        n.anchor.classList.remove('is-dragging');

        if (!n.moved) {
          // Click without drag: cute elastic hop + toggle subtle hanging gift tag!
          const wasOpen = n.anchor.classList.contains('is-open');
          nodes.forEach((other) => other.anchor.classList.remove('is-open'));
          if (!wasOpen) n.anchor.classList.add('is-open');
          if (!prefersReducedMotion) {
            n.vy += 9.5;
            n.vAngle += (Math.random() > 0.5 ? 1 : -1) * 4.5;
          }
        }
      };

      n.body.addEventListener('pointerup', release);
      n.body.addEventListener('pointercancel', release);
    });

    // Smooth Catmull-Rom -> Cubic Bezier spline passing directly through nails & all 4 pins!
    function buildSmoothRopePath(pts) {
      if (pts.length < 2) return '';
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i += 1) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return d;
    }

    function ropePhysicsLoop(now) {
      const t = now * 0.0014;

      nodes.forEach((n, i) => {
        if (!n.dragging) {
          // Subtle rope coupling: pulling a neighbor gently tugs this pin too!
          let coupleX = 0;
          let coupleY = 0;
          if (i > 0) {
            coupleX += (nodes[i - 1].x - nodes[i - 1].restX) * 0.14;
            coupleY += (nodes[i - 1].y - nodes[i - 1].restY) * 0.18;
          }
          if (i < nodes.length - 1) {
            coupleX += (nodes[i + 1].x - nodes[i + 1].restX) * 0.14;
            coupleY += (nodes[i + 1].y - nodes[i + 1].restY) * 0.18;
          }

          const targetX = n.restX + coupleX;
          const targetY = n.restY + coupleY;

          // Juicy elastic spring back to equilibrium
          const fx = (targetX - n.x) * 0.13;
          const fy = (targetY - n.y) * 0.15;
          n.vx = (n.vx + fx) * 0.78;
          n.vy = (n.vy + fy) * 0.78;
          n.x += n.vx;
          n.y += n.vy;

          // Pendulum swing driven by horizontal velocity + gentle ambient breeze
          const breeze = prefersReducedMotion ? 0 : Math.sin(t + n.phase) * 2.2;
          const targetAngle = breeze - n.vx * 1.15;
          n.vAngle = (n.vAngle + (targetAngle - n.angle) * 0.09) * 0.85;
          n.angle += n.vAngle;
        } else {
          n.vAngle *= 0.82;
          n.angle = Math.max(-22, Math.min(22, n.angle + n.vAngle));
        }

        n.anchor.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0) translateX(-50%)`;
        n.body.style.transform = `rotate(${n.angle.toFixed(2)}deg)`;
      });

      const ropePts = [anchorL, ...nodes.map((n) => ({ x: n.x, y: n.y })), anchorR];
      const pathD = buildSmoothRopePath(ropePts);
      if (ropeShadow) ropeShadow.setAttribute('d', pathD);
      if (ropeCord) ropeCord.setAttribute('d', pathD);
      if (ropeTwist) ropeTwist.setAttribute('d', pathD);

      // Organic figure-8 wandering flight with natural hover pauses near the brooches
      if (beeEl && !prefersReducedMotion) {
        const w = ropeStage.clientWidth || 1000;
        const h = ropeStage.clientHeight || 480;
        const dt = bee.lastTime ? Math.min(40, now - bee.lastTime) : 16;
        bee.lastTime = now;

        // Smooth speed modulation: drifts casually, slows softly to inspect near brooches
        const pace = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.00085));
        bee.phase += dt * 0.00027 * pace;
        const u = bee.phase;

        // Smooth continuous multi-harmonic path weaving gracefully across the clothesline garden
        const padX = Math.max(56, w * 0.10);
        const spanX = (w - padX * 2) * 0.5;
        const centerX = w * 0.5;
        const normX = Math.sin(u) * 0.78 + Math.sin(u * 2.17 + 0.8) * 0.22;

        const minY = Math.max(82, h * 0.19);
        const maxY = Math.max(minY + 120, h - 54);
        const midY = (minY + maxY) * 0.52;
        const spanY = (maxY - minY) * 0.44;
        const normY = Math.sin(u * 1.9 + 0.4) * 0.64 + Math.cos(u * 3.15) * 0.26 + Math.sin(now * 0.0042) * 0.10;

        const goalX = centerX + normX * spanX;
        const goalY = midY + normY * spanY;

        const prevX = bee.x;
        const prevY = bee.y;
        bee.x += (goalX - bee.x) * 0.045;
        bee.y += (goalY - bee.y) * 0.045;

        const dx = bee.x - prevX;
        const dy = bee.y - prevY;
        if (Math.abs(dx) > 0.14) {
          bee.facing = dx >= 0 ? 1 : -1;
        }
        const rawTilt = Math.max(-18, Math.min(18, dy * 7.5 * bee.facing));
        bee.smoothTilt += (rawTilt - bee.smoothTilt) * 0.12;

        beeEl.style.transform = `translate3d(${bee.x.toFixed(1)}px, ${bee.y.toFixed(1)}px, 0) scaleX(${bee.facing}) rotate(${bee.smoothTilt.toFixed(1)}deg)`;

        // Smooth stitched flight trail behind her
        const lastPt = bee.trail[bee.trail.length - 1];
        if (!lastPt || Math.hypot(bee.x - lastPt.x, bee.y - lastPt.y) > 13) {
          bee.trail.push({ x: bee.x, y: bee.y });
          if (bee.trail.length > 20) bee.trail.shift();
          if (beeTrailEl && bee.trail.length >= 2) {
            beeTrailEl.setAttribute('d', buildSmoothRopePath(bee.trail));
          }
        }
      }

      window.requestAnimationFrame(ropePhysicsLoop);
    }

    measureRopeLayout();
    window.addEventListener('resize', () => {
      measureRopeLayout();
      layoutHeroCarousel();
    });
    window.requestAnimationFrame(ropePhysicsLoop);
  }

  /* =========================================================
     5. Subtle Trailing Stitched Cursor Ring (Desktop Fine Pointer)
     ========================================================= */
  const cursorRing = document.getElementById('stitch-cursor-ring');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursorRing && isFinePointer && !prefersReducedMotion) {
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;
    let ringAngle = 0;
    let visible = false;

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        cx = tx;
        cy = ty;
        visible = true;
        cursorRing.classList.add('is-visible');
      }
      const overGrab = Boolean(e.target && e.target.closest('.charm-body, .hero-carousel'));
      const overInteractive = Boolean(e.target && e.target.closest('a, button, .hero-slide, .flip-bar, .flip-brooch-wrap'));
      cursorRing.classList.toggle('is-grab', overGrab);
      cursorRing.classList.toggle('is-hover', !overGrab && overInteractive);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      cursorRing.classList.remove('is-visible');
    });

    function cursorLoop() {
      if (visible) {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        ringAngle = (ringAngle + 0.45) % 360;
        cursorRing.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) rotate(${ringAngle.toFixed(1)}deg)`;
      }
      window.requestAnimationFrame(cursorLoop);
    }
    window.requestAnimationFrame(cursorLoop);
  }

  /* =========================================================
     6. Minimal Waitlist
     ========================================================= */
  const form = document.getElementById('waitlist-form');
  const emailInput = document.getElementById('waitlist-email');
  const submitBtn = document.getElementById('waitlist-submit');
  const statusEl = document.getElementById('waitlist-status');

  if (form && emailInput && submitBtn && statusEl) {
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    try {
      const saved = window.localStorage.getItem('fleac_waitlist_email');
      if (saved) {
        emailInput.value = saved;
        statusEl.textContent = 'Ești deja pe listă.';
      }
    } catch (_) {}

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!EMAIL_REGEX.test(email)) {
        statusEl.textContent = 'Introdu o adresă de email validă.';
        emailInput.focus();
        return;
      }
      submitBtn.disabled = true;
      if (WAITLIST_ENDPOINT) {
        try {
          const res = await fetch(WAITLIST_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ email })
          });
          if (!res.ok) throw new Error();
        } catch (_) {
          submitBtn.disabled = false;
          statusEl.textContent = 'Încearcă din nou.';
          return;
        }
      }
      try { window.localStorage.setItem('fleac_waitlist_email', email); } catch (_) {}
      statusEl.textContent = 'Te-am notat. Îți scriem la lansare.';
      submitBtn.textContent = 'Notat ✓';
    });
  }

  initLogo();
  layoutHeroCarousel();
  setFlipItem(0, false);
  onScrollFrame();
})();
