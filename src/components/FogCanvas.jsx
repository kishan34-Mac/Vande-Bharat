import { useCallback, useEffect, useRef, useState } from 'react';

const BRUSH_RADIUS = 48;
const FOG_FILL_COLOR = 'rgba(200, 215, 235, 0.82)';
const REFOG_STEP_COLOR = 'rgba(200, 215, 235, 0.02)';
const REFOG_INTERVAL_MS = 100;
const KUHASA_REVEAL_DISTANCE = 220;

export default function FogCanvas({
  currentStation,
  kuhasaRevealed = false,
  onFirstWipe,
  onKuhasaReveal,
  refogSignal = 0,
}) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const isWipingRef = useRef(false);
  const lastPointRef = useRef(null);
  const hasWipedRef = useRef(false);
  const kuhasaDistanceRef = useRef(0);
  const kuhasaTriggeredRef = useRef(false);
  const isKuhasaRef = useRef(currentStation?.id === 'kuhasa');
  const prevRefogSignalRef = useRef(refogSignal);

  useEffect(() => {
    isKuhasaRef.current = currentStation?.id === 'kuhasa';
  }, [currentStation?.id]);

  const [hasWiped, setHasWiped] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });
  const [wipeEnabled, setWipeEnabled] = useState(false);

  const fillFog = useCallback((dense = isKuhasaRef.current) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = FOG_FILL_COLOR;
    ctx.fillRect(0, 0, width, height);

    if (!dense) {
      // Soft-frosted center vignette so night sky, stars, and hills stay visible before wiping
      ctx.globalCompositeOperation = 'destination-out';
      const cx = width * 0.5;
      const cy = height * 0.46;
      const outerR = Math.max(width, height) * 0.62;
      const vignette = ctx.createRadialGradient(cx, cy, outerR * 0.12, cx, cy, outerR);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
      vignette.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }, []);

  // Setup canvas backing store (DPR capped at 2) and resize listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        sizeRef.current.width === width &&
        sizeRef.current.height === height &&
        sizeRef.current.dpr === dpr
      ) {
        return;
      }

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      fillFog();
    };

    syncCanvasSize();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncCanvasSize) : null;
    if (ro) ro.observe(canvas);
    window.addEventListener('resize', syncCanvasSize);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [fillFog]);

  // Refill fog whenever refogSignal increments
  useEffect(() => {
    if (refogSignal !== prevRefogSignalRef.current) {
      prevRefogSignalRef.current = refogSignal;
      kuhasaDistanceRef.current = 0;
      kuhasaTriggeredRef.current = false;
      fillFog(currentStation?.id === 'kuhasa');
    }
  }, [refogSignal, currentStation?.id, fillFog]);

  // Reset Kuhasa wipe distance on station transition
  useEffect(() => {
    kuhasaDistanceRef.current = 0;
    kuhasaTriggeredRef.current = Boolean(kuhasaRevealed);
  }, [currentStation?.id, kuhasaRevealed]);

  // Detect touch / coarse pointer devices
  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;

    const handleMediaChange = (e) => {
      setIsTouchDevice(e.matches);
    };

    const handleTouchStart = () => {
      setIsTouchDevice(true);
    };

    if (mq) {
      if (mq.addEventListener) {
        mq.addEventListener('change', handleMediaChange);
      } else if (mq.addListener) {
        mq.addListener(handleMediaChange);
      }
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    return () => {
      if (mq) {
        if (mq.removeEventListener) {
          mq.removeEventListener('change', handleMediaChange);
        } else if (mq.removeListener) {
          mq.removeListener(handleMediaChange);
        }
      }
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, []);

  // Re-fog interval (~100ms), paused when tab is hidden
  useEffect(() => {
    let intervalId = null;

    const stepRefog = () => {
      if (document.visibilityState === 'hidden') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = REFOG_STEP_COLOR;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const startInterval = () => {
      if (intervalId !== null || document.visibilityState === 'hidden') return;
      intervalId = window.setInterval(stepRefog, REFOG_INTERVAL_MS);
    };

    const stopInterval = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopInterval();
      } else {
        startInterval();
      }
    };

    startInterval();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopInterval();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const stampBrush = useCallback((x, y) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { dpr } = sizeRef.current;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';

    const grad = ctx.createRadialGradient(x, y, 0, x, y, BRUSH_RADIUS);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, []);

  const getLocalCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const trackWipeProgress = useCallback(
    (distanceMoved) => {
      if (!hasWipedRef.current) {
        hasWipedRef.current = true;
        setHasWiped(true);
        onFirstWipe?.();
      }

      if (
        currentStation?.id === 'kuhasa' &&
        !kuhasaRevealed &&
        !kuhasaTriggeredRef.current
      ) {
        kuhasaDistanceRef.current += distanceMoved;
        if (kuhasaDistanceRef.current >= KUHASA_REVEAL_DISTANCE) {
          kuhasaTriggeredRef.current = true;
          onKuhasaReveal?.();
        }
      }
    },
    [currentStation?.id, kuhasaRevealed, onFirstWipe, onKuhasaReveal]
  );

  const handlePointerDown = (e) => {
    if (!canvasRef.current) return;
    isWipingRef.current = true;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }

    const pt = getLocalCoords(e);
    lastPointRef.current = pt;
    stampBrush(pt.x, pt.y);
    trackWipeProgress(24);
  };

  const handlePointerMove = (e) => {
    if (!isWipingRef.current || !canvasRef.current) return;
    const pt = getLocalCoords(e);
    const prev = lastPointRef.current || pt;
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    const dist = Math.hypot(dx, dy);

    const stepSize = 12;
    if (dist > stepSize) {
      const steps = Math.ceil(dist / stepSize);
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        stampBrush(prev.x + dx * t, prev.y + dy * t);
      }
    } else {
      stampBrush(pt.x, pt.y);
    }

    lastPointRef.current = pt;
    trackWipeProgress(Math.max(dist, 8));
  };

  const stopWiping = (e) => {
    if (!isWipingRef.current) return;
    isWipingRef.current = false;
    lastPointRef.current = null;
    try {
      if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const canvasPointerEvents = isTouchDevice && !wipeEnabled ? 'none' : 'auto';

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fog-canvas"
        aria-label="Fogged train window glass"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopWiping}
        onPointerCancel={stopWiping}
        onPointerLeave={stopWiping}
        style={{
          pointerEvents: canvasPointerEvents,
          touchAction: isTouchDevice && wipeEnabled ? 'none' : 'pan-y',
          opacity: currentStation?.id === 'kuhasa' ? 0.9 : 0.58,
          transition: 'opacity 0.6s ease',
        }}
      />

      <div
        className="wipe-hint"
        aria-hidden={hasWiped}
        style={{
          opacity: hasWiped ? 0 : 1,
          transition: 'opacity 0.6s ease',
        }}
      >
        wipe the window
      </div>

      {isTouchDevice && (
        <button
          type="button"
          className="wipe-toggle-btn"
          aria-label={wipeEnabled ? 'Disable fog wiping' : 'Enable fog wiping'}
          aria-pressed={wipeEnabled}
          onClick={() => setWipeEnabled((prev) => !prev)}
        >
          {wipeEnabled ? 'Wiping' : 'Wipe'}
        </button>
      )}
    </>
  );
}
