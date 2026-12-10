'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import type { Look, Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface SenSzRunwayProps {
  looks: Look[];
}

const PIN_COORDS: Array<Array<{ x: number; y: number }>> = [
  [
    { x: 47, y: 27 },
    { x: 48, y: 58 },
    { x: 45, y: 96 },
  ],
  [
    { x: 50, y: 28 },
    { x: 48, y: 58 },
    { x: 45, y: 88 },
  ],
];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function SenSzRunway({ looks }: SenSzRunwayProps) {
  const { addToCart, addLookToCart } = useStore();

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bodyElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const itemsListRef = useRef<HTMLUListElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [still, setStill] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [engaged, setEngaged] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [feetMap, setFeetMap] = useState<Record<number, string>>({});

  // Picker & bag states per look/product
  const [openPickers, setOpenPickers] = useState<Record<string, boolean>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [touchedCards, setTouchedCards] = useState<Record<string, boolean>>({});
  const [addedCards, setAddedCards] = useState<Record<string, boolean>>({});
  const [panelMsg, setPanelMsg] = useState<string>('');

  const n = looks.length;
  const N = useMemo(() => (n > 0 ? n * Math.ceil(8 / n) : 0), [n]);

  // Physics refs (avoid re-renders during 60fps spring)
  const physRef = useRef({
    target: 0,
    cur: -1.15,
    vel: 0,
    W: 900,
    H: 640,
    unit: 270,
    fs: 1.08,
    rafId: 0,
    lastTime: 0,
    dragging: false,
    still: false,
    panelHover: false,
    suppressClickUntil: 0,
    wheelAcc: 0,
    wheelLockUntil: 0,
  });

  const activeLook = looks[activeIndex] || looks[0];

  // Feet detection via 48px offscreen canvas
  useEffect(() => {
    looks.forEach((look, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const w = 48;
          const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let lastRow = h - 1;
          outer: for (let y = h - 1; y >= 0; y--) {
            for (let x = 0; x < w; x++) {
              if (data[(y * w + x) * 4 + 3] > 40) {
                lastRow = y;
                break outer;
              }
            }
          }
          const foot = clamp((h - 1 - lastRow) / h, 0, 0.4).toFixed(4);
          setFeetMap((prev) => ({ ...prev, [idx]: foot }));
        } catch {
          // CORS-tainted canvas keeps offset 0
        }
      };
      img.src = look.model_image_url;
    });
  }, [looks]);

  // Render 3D ring positions for all N bodies
  const renderAll = useCallback(() => {
    const p = physRef.current;
    const W = p.W;
    const H = p.H;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 749;
    const cx = 0.5 * W;
    const R = (isMobile ? 0.72 : 0.62) * W;
    const P = (isMobile ? 1.9 : 1.65) * W;
    const floor = H - 34;
    const horizon = 0.36 * H;
    const step = N > 0 ? (2 * Math.PI) / N : 0.5;

    for (let a = 0; a < N; a++) {
      const el = bodyElsRef.current[a];
      if (!el) continue;
      let phi = mod((a - p.cur) * step, 2 * Math.PI);
      if (phi > Math.PI) phi -= 2 * Math.PI;
      const cosP = Math.cos(phi);
      const zDepth = R * (1 - cosP);
      const persp = P / (P + zDepth);
      const sl = Math.abs(phi) / step;
      const scale = persp * (1 + (p.fs - 1) * clamp(1 - sl, 0, 1));
      const x = cx + R * Math.sin(phi) * persp;
      const feet = horizon + (floor - horizon) * persp;
      const bottom = H - feet;
      const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
      let opacity = clamp((cosP + 0.55) / 0.3, 0, 1);
      if (p.still && sl < 0.02) opacity = 0;
      const wEst = el.offsetWidth || 280;
      if (x + (wEst * scale) / 2 < -4 || x - (wEst * scale) / 2 > W + 4) {
        opacity = 0;
      }
      const zIdx = Math.round(scale * 1000);

      el.style.transform = `translate3d(${x.toFixed(1)}px,${(-bottom).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIdx);
      el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      el.style.pointerEvents = opacity < 0.5 ? 'none' : 'auto';
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : '';
    }
  }, [N]);

  const kick = useCallback(() => {
    const p = physRef.current;
    if (p.rafId) return;
    p.lastTime = 0;
    const K = 95;
    const C = 2 * Math.sqrt(K);

    const tick = (ts: number) => {
      p.rafId = 0;
      const dt = p.lastTime ? Math.min(0.034, (ts - p.lastTime) / 1000) : 1 / 60;
      p.lastTime = ts;
      const h = dt / 3;
      for (let s = 0; s < 3; s++) {
        const acc = -K * (p.cur - p.target) - C * p.vel;
        p.vel += acc * h;
        p.cur += p.vel * h;
      }
      const settled =
        !p.dragging &&
        Math.abs(p.cur - p.target) <= 0.0005 &&
        Math.abs(p.vel) <= 0.0005;

      if (settled) {
        p.cur = p.target;
        p.vel = 0;
        if (!p.still) {
          p.still = true;
          setStill(true);
        }
        renderAll();
      } else {
        if (p.still) {
          p.still = false;
          setStill(false);
        }
        renderAll();
        p.rafId = requestAnimationFrame(tick);
      }
    };
    p.rafId = requestAnimationFrame(tick);
  }, [renderAll]);

  // Measure frame & stage
  const measure = useCallback(() => {
    const sec = sectionRef.current;
    const st = stageRef.current;
    if (!sec || !st) return;
    const isMobile = window.innerWidth <= 749;
    if (!isMobile) {
      const header = document.querySelector('.shopify-section-group-header-group') as HTMLElement | null;
      const headerH = header ? header.offsetHeight : 88;
      sec.style.setProperty('--rw-frame-h', `${Math.max(480, window.innerHeight - headerH)}px`);
    }
    const r = st.getBoundingClientRect();
    const p = physRef.current;
    p.W = r.width || 900;
    p.H = r.height || 620;
    p.unit = Math.max(isMobile ? 90 : 120, 0.3 * p.W);
    p.fs = 1.08;
    const modelH = Math.max(220, Math.round((p.H - 34 - 18) / 1.08));
    st.style.setProperty('--rw-model-h', `${modelH}px`);
    st.style.setProperty('--rw-hx', `${(0.5 * p.W).toFixed(1)}px`);
    st.style.setProperty('--rw-hy', '34px');
    sec.style.setProperty('--rw-fs', '1.08');
    renderAll();
  }, [renderAll]);

  useEffect(() => {
    measure();
    kick();
    let resRaf = 0;
    const obs = new ResizeObserver(() => {
      cancelAnimationFrame(resRaf);
      resRaf = requestAnimationFrame(measure);
    });
    if (stageRef.current) obs.observe(stageRef.current);
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(resRaf);
      cancelAnimationFrame(physRef.current.rafId);
      physRef.current.rafId = 0;
      obs.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [measure, kick]);

  // Navigation helpers
  const moveTo = useCallback(
    (T: number) => {
      const p = physRef.current;
      p.target = T;
      p.still = false;
      setStill(false);
      setZoomed(false);
      setHotPin(null);
      setPanelMsg('');
      const nextIdx = mod(T, n);
      setActiveIndex(nextIdx);
      setSweepKey((k) => k + 1);
      setRunKey((k) => k + 1);
      kick();
    },
    [n, kick]
  );

  const goNext = useCallback(() => moveTo(Math.round(physRef.current.target) + 1), [moveTo]);
  const goPrev = useCallback(() => moveTo(Math.round(physRef.current.target) - 1), [moveTo]);
  const goTo = useCallback(
    (i: number) => {
      let d = mod(i - activeIndex, n);
      if (d > n / 2) d -= n;
      moveTo(Math.round(physRef.current.target) + d);
    },
    [activeIndex, n, moveTo]
  );

  // Autoplay 5s timer
  useEffect(() => {
    if (!playing || engaged || zoomed || dragging) return;
    const timer = setTimeout(() => {
      if (!physRef.current.panelHover && !document.hidden) {
        goNext();
      } else {
        setRunKey((k) => k + 1);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [playing, engaged, zoomed, dragging, runKey, goNext]);

  // Custom Drag/View Cursor on fine pointer desktop
  useEffect(() => {
    const st = stageRef.current;
    const curEl = cursorRef.current;
    const sec = sectionRef.current;
    if (!st || !curEl || !sec) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    sec.classList.add('rw--cursor');

    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    let active = false;
    let raf = 0;

    const step = () => {
      raf = 0;
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      curEl.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.hypot(tx - cx, ty - cy) >= 0.2) {
        raf = requestAnimationFrame(step);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = st.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!active) {
        active = true;
        cx = tx;
        cy = ty;
        curEl.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
        curEl.classList.add('is-on');
      }
      const targetEl = e.target as HTMLElement;
      const isZoom = !physRef.current.dragging && !!targetEl.closest('[data-rw-zoom]');
      const isLink =
        !physRef.current.dragging &&
        !isZoom &&
        !!(targetEl.closest('[data-rw-pin]') || targetEl.closest('[data-rw-go]'));
      curEl.classList.toggle('is-view', isZoom);
      curEl.classList.toggle('is-link', isLink);
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onLeave = () => {
      active = false;
      curEl.classList.remove('is-on', 'is-link', 'is-view');
    };

    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      st.removeEventListener('pointermove', onMove);
      st.removeEventListener('pointerleave', onLeave);
      sec.classList.remove('rw--cursor');
    };
  }, []);

  // Pointer drag / swipe + horizontal wheel
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;

    let down: { id: number; type: string; sx: number; sy: number; t: number; active: boolean } | null = null;
    let samples: Array<{ x: number; time: number }> = [];

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = {
        id: e.pointerId,
        type: e.pointerType,
        sx: e.clientX,
        sy: e.clientY,
        t: physRef.current.target,
        active: false,
      };
      samples = [{ x: e.clientX, time: performance.now() }];
    };

    const finish = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const wasActive = down.active;
      const sx = down.sx;
      const t0 = down.t;
      down = null;
      if (!wasActive) return;

      physRef.current.dragging = false;
      setDragging(false);
      physRef.current.suppressClickUntil = performance.now() + 60;

      const dx = e.clientX - sx;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(1, last.time - first.time);
      const vx = (last.x - first.x) / dt;
      const sign = -1;
      const from = Math.round(t0);

      if (window.innerWidth <= 749) {
        if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) {
          moveTo(from + sign * (dx > 0 ? 1 : -1));
        } else {
          moveTo(from);
        }
      } else {
        let i = Math.round(physRef.current.target + (sign * vx * 160) / physRef.current.unit);
        if (i === from && Math.abs(vx) > 0.3) i = from + sign * (vx > 0 ? 1 : -1);
        i = clamp(i, from - 2, from + 2);
        moveTo(i);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      if (down.type === 'mouse' && (e.buttons & 1) === 0) {
        finish(e);
        return;
      }
      const dx = e.clientX - down.sx;
      const dy = e.clientY - down.sy;
      if (!down.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          down = null;
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
          down.active = true;
          physRef.current.dragging = true;
          physRef.current.still = false;
          setDragging(true);
          setStill(false);
          try { st.setPointerCapture(down.id); } catch {}
        } else {
          return;
        }
      }
      samples.push({ x: e.clientX, time: performance.now() });
      if (samples.length > 6) samples.shift();
      physRef.current.target = down.t - dx / physRef.current.unit;
      kick();
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < physRef.current.wheelLockUntil) return;
      physRef.current.wheelAcc += e.deltaX;
      if (Math.abs(physRef.current.wheelAcc) > 45) {
        if (physRef.current.wheelAcc > 0) goNext();
        else goPrev();
        physRef.current.wheelAcc = 0;
        physRef.current.wheelLockUntil = now + 520;
      }
    };

    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerup', finish);
    st.addEventListener('pointercancel', finish);
    st.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      st.removeEventListener('pointerdown', onDown);
      st.removeEventListener('pointermove', onMove);
      st.removeEventListener('pointerup', finish);
      st.removeEventListener('pointercancel', finish);
      st.removeEventListener('wheel', onWheel);
    };
  }, [kick, moveTo, goNext, goPrev]);

  // Escape closes popup
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zoomed) setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  if (!looks || looks.length === 0) return null;

  const engage = () => {
    setEngaged(true);
    setPlaying(false);
  };

  const cardKey = (lookId: number, productId: number) => `${lookId}-${productId}`;
  const getSize = (lookId: number, product: Product) => {
    const k = cardKey(lookId, product.id);
    return selectedSizes[k] || product.sizes?.[0] || 'M';
  };

  const handleConfirmSingle = (product: Product) => {
    engage();
    const k = cardKey(activeLook.id, product.id);
    const sz = getSize(activeLook.id, product);
    setTouchedCards((p) => ({ ...p, [k]: true }));
    addToCart(product, sz, 1);
    setAddedCards((p) => ({ ...p, [k]: true }));
    setOpenPickers((p) => ({ ...p, [k]: false }));
    setPanelMsg('');
  };

  const handleAddFullLook = () => {
    engage();
    const pending: Product[] = [];
    const ready: Array<{ product: Product; size: string; k: string }> = [];

    for (const prod of activeLook.products) {
      const k = cardKey(activeLook.id, prod.id);
      if (addedCards[k]) continue;
      if (touchedCards[k]) {
        ready.push({ product: prod, size: getSize(activeLook.id, prod), k });
      } else {
        pending.push(prod);
      }
    }

    if (ready.length > 0) {
      addLookToCart(ready.map(({ product, size }) => ({ product, size })));
      setAddedCards((prev) => {
        const next = { ...prev };
        ready.forEach(({ k }) => { next[k] = true; });
        return next;
      });
      setOpenPickers((prev) => {
        const next = { ...prev };
        ready.forEach(({ k }) => { next[k] = false; });
        return next;
      });
    }

    if (pending.length > 0) {
      setOpenPickers((prev) => {
        const next = { ...prev };
        pending.forEach((pr) => { next[cardKey(activeLook.id, pr.id)] = true; });
        return next;
      });
      setPanelMsg(`Pick a size for: ${pending.map((p) => p.name).join(', ')}`);
    } else {
      setPanelMsg('');
    }
  };

  const allLookAdded =
    activeLook.products.length >= 2 &&
    activeLook.products.every((pr) => addedCards[cardKey(activeLook.id, pr.id)]);

  const regularTotal = activeLook.products.reduce((s, p) => s + p.price, 0);
  const bundleTotal = regularTotal * 0.9;
  const pinsForLook = activeIndex === 0 ? PIN_COORDS[0] : PIN_COORDS[1];

  return (
    <section
      id="runway"
      ref={sectionRef}
      className={`sensz-runway rw rw--popup ${still ? 'rw--still' : ''} ${
        playing ? 'is-playing' : ''
      } ${dragging ? 'is-dragging' : ''} ${zoomed ? 'rw--zoom' : ''}`}
    >
      <div className="rw__sticky">
        <div className="rw__grid">
          {/* LEFT: Pure White 3D Turning Ring Runway Stage */}
          <div className="rw__left">
            <div className="rw__head">
              <div className="rw__intro">
                <h1 className="rw__title">Try the Look.</h1>
                <p className="rw__sub">
                  Six SenSz looks, styled head to toe. Drag the runway, click a model to isolate, and tap a pin to shop the piece.
                </p>
              </div>
            </div>

            <div
              ref={stageRef}
              className={`rw__stage ${sweepKey > 0 ? 'is-sweep' : ''}`}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Try the Look — use arrow keys or drag to change look"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  goNext();
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  goPrev();
                }
              }}
            >
              {/* 12 Cloned 3D Ring Bodies */}
              <div className="rw__actors">
                {Array.from({ length: N }).map((_, a) => {
                  const lookIdx = a % n;
                  const look = looks[lookIdx];
                  return (
                    <div
                      key={a}
                      ref={(el) => { bodyElsRef.current[a] = el; }}
                      className="rw__model"
                      style={
                        feetMap[lookIdx]
                          ? ({ '--rw-foot': feetMap[lookIdx] } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <span className="rw__shadow" aria-hidden="true" />
                      <div className="rw__figure">
                        <div className="rw__art">
                          <img
                            src={look.model_image_url}
                            alt={look.title}
                            draggable={false}
                            loading={a < n ? 'eager' : 'lazy'}
                          />
                          <button
                            type="button"
                            className="rw__hit"
                            data-rw-go={lookIdx}
                            aria-label={`Look ${lookIdx + 1}: ${look.title}`}
                            onClick={() => {
                              if (performance.now() < physRef.current.suppressClickUntil) return;
                              let k = mod(a - Math.round(physRef.current.target), N);
                              if (k > N / 2) k -= N;
                              if (k === 0) {
                                engage();
                                setZoomed(true);
                              } else if (Math.abs(k) < 6) {
                                moveTo(Math.round(physRef.current.target) + k);
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Front Hero (Seamless hand-off when still) */}
              <div className="rw__heroes">
                {looks.map((look, idx) => (
                  <div
                    key={look.id}
                    className={`rw__hero ${idx === activeIndex ? 'is-on' : ''}`}
                    style={
                      feetMap[idx]
                        ? ({ '--rw-foot': feetMap[idx] } as React.CSSProperties)
                        : undefined
                    }
                  >
                    <span className="rw__shadow" aria-hidden="true" />
                    <div className="rw__figure">
                      <div className="rw__art">
                        <img
                          src={look.model_image_url}
                          alt={look.title}
                          draggable={false}
                        />
                        <button
                          type="button"
                          className="rw__zoom"
                          data-rw-zoom
                          aria-label={`View look: ${look.title}`}
                          onClick={() => {
                            if (performance.now() < physRef.current.suppressClickUntil) return;
                            engage();
                            setZoomed(true);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Soft-light Sweep */}
              <span key={sweepKey} className="rw__sweep" aria-hidden="true" />

              {/* Custom Drag / View Cursor */}
              <span ref={cursorRef} className="rw__cursor" aria-hidden="true">
                <span className="rw__cursor-in">
                  <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                  <span className="rw__cursor-label rw__cursor-view">View</span>
                </span>
              </span>
            </div>

            {/* Bottom Controls: Prev | 01–06 Progress Bar | Pause | Next */}
            <div className="rw__controls">
              <button
                type="button"
                className="rw__icon"
                data-rw-prev
                aria-label="Previous look"
                onClick={goPrev}
              >
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M25 7H1M7 1L1 7l6 6" />
                </svg>
              </button>

              <div className="rw__ticks">
                {looks.map((look, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={`${look.id}-${isCurrent ? runKey : 'idle'}`}
                      type="button"
                      className={`rw__tick ${idx < activeIndex ? 'is-past' : ''} ${
                        isCurrent && playing ? 'is-run' : ''
                      }`}
                      aria-current={isCurrent ? 'true' : 'false'}
                      aria-label={`Look ${idx + 1}: ${look.title}`}
                      onClick={() => goTo(idx)}
                    >
                      <span className="rw__tick-bar" aria-hidden="true" />
                      <span className="rw__tick-label">
                        {String(idx + 1).padStart(2, '0')}
                        <span className="rw__tick-name">&nbsp;&nbsp;{look.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="rw__icon"
                aria-pressed={playing}
                aria-label="Autoplay"
                onClick={() => {
                  if (!playing) setEngaged(false);
                  setPlaying((p) => !p);
                  setRunKey((k) => k + 1);
                }}
              >
                {playing ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                className="rw__icon"
                data-rw-next
                aria-label="Next look"
                onClick={goNext}
              >
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </button>
            </div>

            {/* "View look" Lightbox Popup with Staggered Numbered Pins */}
            {zoomed && (
              <div
                className="rw__lb"
                role="region"
                aria-label="View look"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setZoomed(false);
                }}
              >
                <div
                  className="rw__lb-stage"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) setZoomed(false);
                  }}
                >
                  <div
                    className="rw__lb-model"
                    style={
                      {
                        '--rw-model-h': 'min(64vh, 560px)',
                        '--rw-foot': feetMap[activeIndex] || '0',
                      } as React.CSSProperties
                    }
                  >
                    <span className="rw__shadow" aria-hidden="true" />
                    <div className="rw__figure">
                      <div className="rw__art">
                        <img
                          src={activeLook.model_image_url}
                          alt={activeLook.title}
                          draggable={false}
                        />
                        <div className="rw__pins">
                          {activeLook.products.map((prod, idx) => {
                            const num = idx + 1;
                            const coords = pinsForLook[idx] || { x: 50, y: 30 + idx * 25 };
                            return (
                              <button
                                key={prod.id}
                                type="button"
                                className={`rw__pin ${hotPin === num ? 'is-hot' : ''}`}
                                data-rw-pin={num}
                                data-tip={prod.name}
                                style={
                                  {
                                    left: `${coords.x}%`,
                                    top: `${coords.y}%`,
                                    '--pi': num,
                                  } as React.CSSProperties
                                }
                                aria-label={`${num}: ${prod.name}`}
                                onClick={() => {
                                  setHotPin(num);
                                  const cardEl = itemsListRef.current?.querySelector(
                                    `[data-rw-card="${num}"]`
                                  );
                                  cardEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }}
                              >
                                <span className="rw__pin-dot">{num}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-8 pt-8 md:px-14">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-[#66625c] uppercase tabular-nums">
                      Look {String(activeIndex + 1).padStart(2, '0')}
                    </p>
                    <p className="mt-1 text-[17px] text-[#151413]">{activeLook.title}</p>
                  </div>
                  <button
                    type="button"
                    className="rw__lb-close"
                    aria-label="Close"
                    onClick={() => setZoomed(false)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </div>

                <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                  Tap a dot to shop the piece
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: "In this look" Panel (380px, border-left: 1px solid #c8c8c8) */}
          <aside
            className="rw__panel"
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') physRef.current.panelHover = true;
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') physRef.current.panelHover = false;
            }}
          >
            <div className="rw__panel-inner">
              <div className="rw__panel-head">
                <h2 className="rw__panel-title">In this look</h2>
                <span className="rw__label">{activeLook.products.length} pieces</span>
              </div>

              <ul ref={itemsListRef} className="rw__items" role="list">
                {activeLook.products.map((prod, idx) => {
                  const num = idx + 1;
                  const k = cardKey(activeLook.id, prod.id);
                  const isPicking = !!openPickers[k];
                  const isAdded = !!addedCards[k];
                  const activeSize = getSize(activeLook.id, prod);
                  const showNewTag =
                    (activeIndex === 1 && idx === 1) || (activeIndex === 2 && idx === 1);
                  const isShoe = (prod.sizes?.[0] || '').match(/^\d/);

                  return (
                    <li
                      key={k}
                      data-rw-card={num}
                      className={`rw__item ${hotPin === num ? 'is-hot' : ''} ${
                        isPicking ? 'is-picking' : ''
                      } ${isAdded ? 'is-added' : ''}`}
                      onMouseEnter={() => setHotPin(num)}
                      onMouseLeave={() => setHotPin(null)}
                    >
                      {showNewTag && (
                        <span className="rw__tag" aria-hidden="true">
                          <span className="rw__tag-text">New</span>
                        </span>
                      )}

                      <Link href={`/product/${prod.slug}`} className="rw__media">
                        <img src={prod.image_url} alt={prod.name} loading="lazy" />
                        <span className="rw__num">{num}</span>
                      </Link>

                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                          {prod.subtitle || 'SenSz'}
                        </span>
                        <Link
                          href={`/product/${prod.slug}`}
                          className="text-[13px] font-medium leading-[1.3] text-[#151413] underline-offset-4 hover:underline"
                        >
                          {prod.name}
                        </Link>
                        <span className="text-[12px] text-[#151413]">
                          ${prod.price.toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="rw__add"
                        aria-expanded={isPicking}
                        aria-label={isAdded ? `Added to bag: ${prod.name}` : `Add to bag: ${prod.name}`}
                        onClick={() => {
                          if (isAdded) return;
                          engage();
                          setOpenPickers((prev) => ({ ...prev, [k]: !prev[k] }));
                        }}
                      >
                        {isAdded ? (
                          <Check className="h-5 w-5 text-[#0e0e0e]" strokeWidth={1.6} />
                        ) : (
                          <svg
                            className="rw__svg-plus"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                          >
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                        )}
                      </button>

                      {/* Inline Size Picker */}
                      {isPicking && !isAdded && (
                        <div className="col-span-full flex flex-col gap-3.5 pt-4">
                          <div>
                            <p className="mb-2 text-[11px] text-[#151413]">
                              {isShoe ? 'Shoe size' : 'Size'}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {(prod.sizes?.length ? prod.sizes : ['S', 'L', 'M', 'XL']).map(
                                (sz) => {
                                  const selected = activeSize === sz;
                                  return (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => {
                                        engage();
                                        setSelectedSizes((p) => ({ ...p, [k]: sz }));
                                        setTouchedCards((p) => ({ ...p, [k]: true }));
                                      }}
                                      className={`inline-flex min-h-[40px] min-w-[44px] cursor-pointer items-center justify-center rounded-[30px] border px-3.5 text-[11px] transition-all ${
                                        selected
                                          ? 'border-[#151413] bg-[#151413] text-white'
                                          : 'border-[#c8c8c8] bg-transparent text-[#151413] hover:border-[#151413]'
                                      }`}
                                    >
                                      {sz}
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleConfirmSingle(prod)}
                            className="flex min-h-[46px] w-full cursor-pointer items-center justify-center bg-[#151413] text-[11px] font-medium tracking-[0.02em] text-white transition-transform hover:-translate-y-[1px]"
                          >
                            Add to bag
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Complete the Look Bundle Footer */}
              <div className="flex flex-col gap-4 border-t border-[#c8c8c8] bg-white px-8 pb-7 pt-5">
                {panelMsg && (
                  <p role="status" aria-live="polite" className="text-[11px] leading-snug text-[#0e0e0e]">
                    {panelMsg}
                  </p>
                )}

                <div className="flex items-end justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-medium text-[#151413]">
                      Complete the look
                    </span>
                    <span className="text-[11px] text-[#66625c]">
                      Bundle all {activeLook.products.length} and save 10%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 whitespace-nowrap">
                    <s className="text-[11px] text-[#66625c]">
                      ${regularTotal.toFixed(2)}
                    </s>
                    <strong className="text-[16px] font-normal text-[#151413]">
                      ${bundleTotal.toFixed(2)}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddFullLook}
                  disabled={allLookAdded}
                  className={`flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-3 text-[13px] font-medium tracking-[0.02em] text-white transition-all ${
                    allLookAdded
                      ? 'bg-[#0e0e0e] opacity-95'
                      : 'bg-[#151413] hover:-translate-y-0.5 hover:shadow-lg'
                  }`}
                >
                  <span>
                    {allLookAdded ? 'Full look in your bag' : 'Add full look to bag'}
                  </span>
                  {!allLookAdded && (
                    <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 7h24M19 1l6 6-6 6" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
