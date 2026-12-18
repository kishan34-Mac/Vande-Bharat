import { useEffect, useRef } from 'react';
import { BRIDGE_RANGE } from '../data/stations.js';
import { getSkyColor, lerpColor, mapRange } from '../utils/color.js';

const STARS = [
  { id: 1, x: 6, y: 8, r: 1.1, delay: '0s', dim: 0.8 },
  { id: 2, x: 11, y: 18, r: 0.8, delay: '1.2s', dim: 0.55 },
  { id: 3, x: 15, y: 6, r: 1.3, delay: '0.4s', dim: 0.9 },
  { id: 4, x: 19, y: 27, r: 0.9, delay: '2.1s', dim: 0.65 },
  { id: 5, x: 24, y: 12, r: 1.0, delay: '0.9s', dim: 0.75 },
  { id: 6, x: 28, y: 22, r: 1.4, delay: '1.7s', dim: 0.95 },
  { id: 7, x: 33, y: 7, r: 0.8, delay: '2.6s', dim: 0.5 },
  { id: 8, x: 37, y: 31, r: 1.0, delay: '0.3s', dim: 0.7 },
  { id: 9, x: 42, y: 15, r: 1.2, delay: '1.5s', dim: 0.85 },
  { id: 10, x: 46, y: 5, r: 0.9, delay: '2.4s', dim: 0.6 },
  { id: 11, x: 51, y: 24, r: 1.3, delay: '0.7s', dim: 0.9 },
  { id: 12, x: 55, y: 11, r: 0.8, delay: '1.9s', dim: 0.55 },
  { id: 13, x: 60, y: 29, r: 1.1, delay: '1.1s', dim: 0.75 },
  { id: 14, x: 64, y: 9, r: 1.5, delay: '0.2s', dim: 1.0 },
  { id: 15, x: 69, y: 19, r: 0.9, delay: '2.8s', dim: 0.6 },
  { id: 16, x: 73, y: 6, r: 1.1, delay: '1.4s', dim: 0.8 },
  { id: 17, x: 78, y: 25, r: 0.8, delay: '0.6s', dim: 0.5 },
  { id: 18, x: 82, y: 13, r: 1.3, delay: '2.0s', dim: 0.85 },
  { id: 19, x: 87, y: 33, r: 1.0, delay: '1.0s', dim: 0.7 },
  { id: 20, x: 91, y: 8, r: 1.2, delay: '0.5s', dim: 0.85 },
  { id: 21, x: 95, y: 21, r: 0.9, delay: '2.3s', dim: 0.65 },
  { id: 22, x: 9, y: 35, r: 0.8, delay: '1.6s', dim: 0.5 },
  { id: 23, x: 26, y: 38, r: 1.0, delay: '2.9s', dim: 0.6 },
  { id: 24, x: 48, y: 36, r: 0.85, delay: '0.8s', dim: 0.55 },
  { id: 25, x: 66, y: 39, r: 1.1, delay: '1.8s', dim: 0.7 },
  { id: 26, x: 85, y: 41, r: 0.8, delay: '2.5s', dim: 0.5 },
  { id: 27, x: 14, y: 44, r: 0.75, delay: '1.3s', dim: 0.45 },
  { id: 28, x: 39, y: 46, r: 0.9, delay: '2.2s', dim: 0.5 },
  { id: 29, x: 58, y: 43, r: 0.75, delay: '0.1s', dim: 0.45 },
  { id: 30, x: 76, y: 47, r: 0.9, delay: '1.9s', dim: 0.55 },
];

const HOUSE_LIGHTS = [
  { x: 135, y: 184, w: 5, h: 4, delay: '0s' },
  { x: 144, y: 184, w: 4, h: 4, delay: '0.8s' },
  { x: 392, y: 188, w: 5, h: 5, delay: '1.6s' },
  { x: 648, y: 182, w: 6, h: 4, delay: '0.4s' },
  { x: 842, y: 186, w: 4, h: 4, delay: '2.1s' },
  { x: 850, y: 186, w: 4, h: 4, delay: '1.1s' },
];

const POLE_X = [125, 375, 625, 875];

const BRIDGE_POST_X = Array.from({ length: 10 }, (_, idx) => idx * 100 + 36);

function wrapTilePercent(rawPercent) {
  const mod = ((rawPercent % 50) + 50) % 50;
  return -mod;
}

const stripBaseStyle = {
  position: 'absolute',
  left: 0,
  width: '200%',
  pointerEvents: 'none',
  willChange: 'transform',
};

const stationButtonReset = {
  background: 'none',
  border: 'none',
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  outline: 'none',
};

export default function SceneLayers({
  progressRef,
  sceneOffsetRef,
  currentStation,
  stationState,
  onStationInteract,
  isReducedMotion = false,
}) {
  const containerRef = useRef(null);
  const sizeRef = useRef({ width: 1100, height: 680 });

  const skyRef = useRef(null);
  const starsRef = useRef(null);
  const moonRef = useRef(null);
  const hillsRef = useRef(null);
  const treesRef = useRef(null);
  const polesRef = useRef(null);
  const grassRef = useRef(null);
  const bridgeRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      sizeRef.current = {
        width: el.clientWidth || 1100,
        height: el.clientHeight || 680,
      };
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', updateSize);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const renderFrame = () => {
      const progress = progressRef?.current ?? 0;
      const offset = sceneOffsetRef?.current ?? 0;
      const parallax = isReducedMotion ? 0.5 : 1;
      const { width, height } = sizeRef.current;

      // a. Sky gradient
      if (skyRef.current) {
        const horizonColor = getSkyColor(progress);
        const zenithWeight = mapRange(progress, 0.65, 1.0, 0.52, 0.25, true);
        const zenithColor = lerpColor(horizonColor, '#040710', zenithWeight);
        skyRef.current.style.background = `linear-gradient(180deg, ${zenithColor} 0%, ${horizonColor} 78%, ${lerpColor(horizonColor, '#f3c77a', mapRange(progress, 0.72, 1.0, 0, 0.25, true))} 100%)`;
      }

      // a2. Stars fading out between 0.65 and 0.90
      if (starsRef.current) {
        const starOpacity = 1 - mapRange(progress, 0.65, 0.9, 0, 1, true);
        starsRef.current.style.opacity = String(starOpacity);
      }

      // a3. Moon arcing across the sky and setting toward dawn
      if (moonRef.current) {
        const arcT = mapRange(progress, 0, 0.88, 0, 1, true);
        const moonX = width * (0.12 + arcT * 0.72);
        // Parabolic arc: starts at 28% height, peaks near 11% at t=0.38, sets to 82% at dawn
        const normalizedArc = (arcT - 0.36) / 0.64;
        const moonY = height * (0.11 + 0.68 * normalizedArc * normalizedArc);
        const moonOpacity = 1 - mapRange(progress, 0.72, 0.88, 0, 1, true);

        moonRef.current.style.transform = `translate3d(${moonX.toFixed(1)}px, ${moonY.toFixed(1)}px, 0)`;
        moonRef.current.style.opacity = String(moonOpacity);
      }

      // b. Far hills (slow)
      if (hillsRef.current) {
        const shift = wrapTilePercent(offset * 140 * parallax);
        hillsRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }

      // c. Mid tree-line + twinkling house lights (medium)
      if (treesRef.current) {
        const shift = wrapTilePercent(offset * 340 * parallax);
        treesRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }

      // d. Telegraph poles + catenary wires (fast)
      if (polesRef.current) {
        const shift = wrapTilePercent(offset * 880 * parallax);
        polesRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }

      // e. Near ground field grass blur strip (very fast)
      if (grassRef.current) {
        const shift = wrapTilePercent(offset * 1650 * parallax);
        grassRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }

      // f. Bridge section around BRIDGE_RANGE (0.45-0.52)
      if (bridgeRef.current) {
        const inBridge = progress >= BRIDGE_RANGE.start && progress <= BRIDGE_RANGE.end;
        if (inBridge) {
          const fadeIn = mapRange(progress, BRIDGE_RANGE.start, BRIDGE_RANGE.start + 0.008, 0, 1, true);
          const fadeOut = mapRange(progress, BRIDGE_RANGE.end - 0.008, BRIDGE_RANGE.end, 1, 0, true);
          const shift = wrapTilePercent(offset * 2400 * parallax);
          bridgeRef.current.style.opacity = String(Math.min(fadeIn, fadeOut));
          bridgeRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
        } else {
          bridgeRef.current.style.opacity = '0';
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [progressRef, sceneOffsetRef, isReducedMotion]);

  const activeId = currentStation?.id ?? null;
  const dhulkotLit =
    stationState?.dhulkotLit !== undefined ? Boolean(stationState.dhulkotLit) : true;
  const saraiDisturbed = Boolean(
    stationState?.saraiDisturbed ||
      stationState?.['sarai-pul'] ||
      stationState?.interacted?.['sarai-pul']
  );
  const neemranaBought = Boolean(
    stationState?.chaiFilled ||
      stationState?.neemrana ||
      stationState?.interacted?.neemrana
  );
  const subahGreeted = Boolean(
    stationState?.subahGreeted ||
      stationState?.subah ||
      stationState?.interacted?.subah
  );

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
      }}
    >
      {/* a. Sky gradient */}
      <div
        ref={skyRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: '#0a1020',
          zIndex: 0,
        }}
      />

      {/* a. Starfield */}
      <div
        ref={starsRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        {STARS.map((star) => (
          <span
            key={star.id}
            style={{
              position: 'absolute',
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.r * 2}px`,
              height: `${star.r * 2}px`,
              borderRadius: '50%',
              backgroundColor: '#f6eedb',
              opacity: star.dim,
              boxShadow: star.r > 1.2 ? '0 0 6px rgba(246, 238, 219, 0.7)' : 'none',
              animation: isReducedMotion
                ? 'none'
                : `sleeper-twinkle 4.5s ease-in-out ${star.delay} infinite alternate`,
            }}
          />
        ))}
      </div>

      {/* a. Moon SVG */}
      <div
        ref={moonRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '48px',
          height: '48px',
          marginLeft: '-24px',
          marginTop: '-24px',
          pointerEvents: 'none',
          zIndex: 1,
          willChange: 'transform',
        }}
      >
        <svg viewBox="0 0 64 64" width="48" height="48" fill="none">
          <defs>
            <radialGradient id="sleeper-moon-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(246, 234, 200, 0.36)" />
              <stop offset="100%" stopColor="rgba(246, 234, 200, 0)" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#sleeper-moon-glow)" />
          <path
            d="M36 16a16 16 0 1 0 12 26.6A13.5 13.5 0 0 1 36 16Z"
            fill="#f5e9cb"
            opacity="0.92"
          />
        </svg>
      </div>

      {/* b. Far hills silhouette (200% seamless SVG strip) */}
      <div
        ref={hillsRef}
        aria-hidden="true"
        style={{
          ...stripBaseStyle,
          bottom: '16%',
          height: '38%',
          zIndex: 2,
        }}
      >
        <svg
          viewBox="0 0 2000 300"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          <path
            d="M 0 190 Q 120 125 260 175 T 540 160 Q 690 110 830 165 T 1000 190 Q 1120 125 1260 175 T 1540 160 Q 1690 110 1830 165 T 2000 190 L 2000 300 L 0 300 Z"
            fill="#0d1424"
            opacity="0.88"
          />
        </svg>
      </div>

      {/* c. Mid tree-line + twinkling house lights (200% seamless SVG strip) */}
      <div
        ref={treesRef}
        aria-hidden="true"
        style={{
          ...stripBaseStyle,
          bottom: '10%',
          height: '34%',
          zIndex: 3,
        }}
      >
        <svg
          viewBox="0 0 2000 240"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          {[0, 1000].map((tileOffset) => (
            <g key={tileOffset} transform={`translate(${tileOffset}, 0)`}>
              <path
                d="M 0 178 L 28 156 L 44 176 L 70 144 L 94 178 L 122 162 L 158 164 L 188 140 L 216 176 L 248 152 L 274 176 L 315 168 L 348 145 L 378 174 L 415 168 L 448 142 L 478 176 L 520 158 L 552 178 L 594 148 L 626 174 L 664 164 L 704 138 L 736 176 L 774 156 L 806 178 L 836 168 L 866 150 L 898 178 L 938 146 L 970 176 L 1000 178 L 1000 240 L 0 240 Z"
                fill="#080c16"
              />
              {/* Tiny distant cottages */}
              <rect x="130" y="180" width="24" height="14" fill="#0c101b" />
              <rect x="386" y="183" width="20" height="13" fill="#0c101b" />
              <rect x="642" y="178" width="22" height="14" fill="#0c101b" />
              <rect x="838" y="182" width="22" height="13" fill="#0c101b" />
              {/* Twinkling warm house lights */}
              {HOUSE_LIGHTS.map((light, i) => (
                <rect
                  key={i}
                  x={light.x}
                  y={light.y}
                  width={light.w}
                  height={light.h}
                  rx="0.8"
                  fill="#f4c46a"
                  style={{
                    animation: isReducedMotion
                      ? 'none'
                      : `sleeper-twinkle 3.8s ease-in-out ${light.delay} infinite alternate`,
                  }}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>

      {/* d. Telegraph poles + SVG catenary wires (200% seamless SVG strip) */}
      <div
        ref={polesRef}
        aria-hidden="true"
        style={{
          ...stripBaseStyle,
          bottom: '6%',
          height: '62%',
          zIndex: 4,
        }}
      >
        <svg
          viewBox="0 0 2000 420"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          {/* Seamless catenary wires across tile boundary */}
          <path
            d="M -125 110 Q 0 142 125 110 Q 250 142 375 110 Q 500 142 625 110 Q 750 142 875 110 Q 1000 142 1125 110 Q 1250 142 1375 110 Q 1500 142 1625 110 Q 1750 142 1875 110 Q 2000 142 2125 110"
            fill="none"
            stroke="rgba(16, 20, 32, 0.85)"
            strokeWidth="1.5"
          />
          <path
            d="M -125 128 Q 0 162 125 128 Q 250 162 375 128 Q 500 162 625 128 Q 750 162 875 128 Q 1000 162 1125 128 Q 1250 162 1375 128 Q 1500 162 1625 128 Q 1750 162 1875 128 Q 2000 162 2125 128"
            fill="none"
            stroke="rgba(16, 20, 32, 0.72)"
            strokeWidth="1.2"
          />
          {[0, 1000].map((tileOffset) =>
            POLE_X.map((px) => {
              const x = tileOffset + px;
              return (
                <g key={x} fill="#07090f">
                  <rect x={x - 3} y="92" width="6" height="328" />
                  <rect x={x - 16} y="106" width="32" height="3.5" rx="1" />
                  <rect x={x - 12} y="124" width="24" height="3" rx="1" />
                </g>
              );
            })
          )}
        </svg>
      </div>

      {/* e. Near ground field grass blur strip */}
      <div
        ref={grassRef}
        aria-hidden="true"
        style={{
          ...stripBaseStyle,
          bottom: 0,
          height: '18%',
          opacity: 0.34,
          zIndex: 5,
        }}
      >
        <svg
          viewBox="0 0 2000 120"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          <rect x="0" y="68" width="2000" height="52" fill="#05070c" />
          {[0, 1000].map((tileOffset) => (
            <g key={tileOffset} stroke="#1a2234" strokeLinecap="round" opacity="0.7">
              <line x1={tileOffset + 20} y1="90" x2={tileOffset + 140} y2="86" strokeWidth="3" />
              <line x1={tileOffset + 180} y1="74" x2={tileOffset + 310} y2="70" strokeWidth="2.5" />
              <line x1={tileOffset + 340} y1="98" x2={tileOffset + 490} y2="95" strokeWidth="3.5" />
              <line x1={tileOffset + 520} y1="80" x2={tileOffset + 650} y2="76" strokeWidth="2.5" />
              <line x1={tileOffset + 690} y1="104" x2={tileOffset + 830} y2="101" strokeWidth="3" />
              <line x1={tileOffset + 860} y1="76" x2={tileOffset + 975} y2="72" strokeWidth="2.5" />
            </g>
          ))}
        </svg>
      </div>

      {/* f. Bridge section around BRIDGE_RANGE (0.45-0.52) */}
      <div
        ref={bridgeRef}
        aria-hidden="true"
        style={{
          ...stripBaseStyle,
          top: '38%',
          bottom: 0,
          opacity: 0,
          zIndex: 5,
        }}
      >
        <svg
          viewBox="0 0 2000 320"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          <rect x="0" y="96" width="2000" height="12" fill="#06080d" />
          <rect x="0" y="250" width="2000" height="20" fill="#05060a" />
          {[0, 1000].map((tileOffset) =>
            BRIDGE_POST_X.map((bx) => (
              <rect
                key={tileOffset + bx}
                x={tileOffset + bx}
                y="96"
                width="14"
                height="224"
                fill="#07090f"
              />
            ))
          )}
        </svg>
      </div>

      {/* h4. Kuhasa Junction sign behind the fog (z-index: 6 < fog 9) */}
      {activeId === 'kuhasa' && (
        <div
          style={{
            position: 'absolute',
            left: '52%',
            bottom: '28%',
            transform: 'translateX(-50%)',
            zIndex: 6,
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              padding: '12px 26px',
              background: 'linear-gradient(180deg, #ebb84d 0%, #d39b33 100%)',
              border: '3px solid #2b2113',
              borderRadius: '4px',
              boxShadow: '0 8px 28px rgba(0, 0, 0, 0.72), 0 0 22px rgba(243, 199, 122, 0.2)',
              color: '#1f170d',
              fontFamily: 'var(--font-serif)',
              fontWeight: 600,
              fontSize: 'clamp(1.2rem, 2.2vw, 1.7rem)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textAlign: 'center',
              lineHeight: 1.1,
            }}
          >
            <div>Kuhasa</div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.62rem',
                letterSpacing: '0.2em',
                marginTop: '3px',
                opacity: 0.78,
              }}
            >
              JN · 03:45
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '72%',
            }}
          >
            <span style={{ width: '5px', height: '54px', background: '#181410' }} />
            <span style={{ width: '5px', height: '54px', background: '#181410' }} />
          </div>
        </div>
      )}

      {/* g. Atmospheric mist blobs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 7,
          opacity: isReducedMotion ? 0.3 : 0.78,
        }}
      >
        <div
          className="mist-blob"
          style={{
            width: '44%',
            height: '38%',
            left: '6%',
            bottom: '12%',
            animation: isReducedMotion ? 'none' : undefined,
          }}
        />
        <div
          className="mist-blob"
          style={{
            width: '50%',
            height: '42%',
            left: '32%',
            bottom: '6%',
            animation: isReducedMotion ? 'none' : undefined,
            animationDelay: '-6s',
          }}
        />
        <div
          className="mist-blob"
          style={{
            width: '42%',
            height: '36%',
            right: '4%',
            bottom: '14%',
            animation: isReducedMotion ? 'none' : undefined,
            animationDelay: '-11s',
          }}
        />
      </div>

      {/* i. Faint interior compartment lamp reflection */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 10,
          opacity: 0.08,
          background:
            'radial-gradient(circle at 24% 26%, rgba(255, 224, 166, 0.95) 0%, rgba(255, 224, 166, 0.28) 26%, rgba(255, 224, 166, 0) 64%)',
        }}
      />

      {/* h1. Neemrana Halt (0.14-0.20): platform + tea vendor */}
      {activeId === 'neemrana' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 11,
            pointerEvents: 'none',
          }}
        >
          {/* Platform deck & sodium lamp glow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '16%',
              right: '8%',
              bottom: '8%',
              height: '14%',
              background: 'linear-gradient(180deg, #171a24 0%, #0b0d12 100%)',
              borderTop: '2px solid rgba(243, 199, 122, 0.25)',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '58%',
              bottom: '10%',
              width: '280px',
              height: '280px',
              transform: 'translateX(-50%)',
              background:
                'radial-gradient(circle at 50% 50%, rgba(245, 198, 114, 0.32) 0%, rgba(245, 198, 114, 0.1) 38%, rgba(245, 198, 114, 0) 68%)',
            }}
          />
          <button
            type="button"
            aria-label="Buy tea from vendor"
            onClick={() => onStationInteract?.('neemrana')}
            style={{
              ...stationButtonReset,
              position: 'absolute',
              left: '58%',
              bottom: '16%',
              transform: 'translateX(-50%)',
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              filter: neemranaBought
                ? 'drop-shadow(0 0 14px rgba(243, 199, 122, 0.55))'
                : 'drop-shadow(0 0 8px rgba(243, 199, 122, 0.32))',
            }}
          >
            {/* Rising steam wisps from vendor kettle */}
            <div style={{ position: 'relative', width: '48px', height: '28px' }}>
              <span
                className="steam-wisp"
                style={{
                  left: '64%',
                  animation: isReducedMotion ? 'none' : undefined,
                }}
              />
              <span
                className="steam-wisp"
                style={{
                  left: '74%',
                  animation: isReducedMotion ? 'none' : undefined,
                  animationDelay: '1.3s',
                }}
              />
            </div>
            {/* Tea vendor + kettle silhouette */}
            <svg width="86" height="96" viewBox="0 0 86 96" fill="none">
              {/* Lantern */}
              <circle cx="16" cy="18" r="4" fill="#f6c96e" />
              <line x1="16" y1="18" x2="16" y2="92" stroke="#181c28" strokeWidth="3" />
              {/* Vendor silhouette */}
              <circle cx="48" cy="28" r="8" fill="#131722" />
              <path
                d="M36 41 C36 37, 60 37, 60 41 L64 70 L56 70 L55 92 L41 92 L40 70 L32 70 Z"
                fill="#131722"
              />
              {/* Kettle / Samovar */}
              <rect x="61" y="54" width="16" height="15" rx="3" fill="#242938" stroke="#f3c77a" strokeOpacity="0.45" />
              <path d="M62 56 Q56 50 61 48" stroke="#f3c77a" strokeOpacity="0.5" strokeWidth="2" />
              <ellipse cx="69" cy="54" rx="5" ry="1.5" fill="#f3c77a" fillOpacity="0.6" />
            </svg>
          </button>
        </div>
      )}

      {/* h2. Dhulkot Road (0.32-0.38): distant lit house window */}
      {activeId === 'dhulkot' && (
        <div
          style={{
            position: 'absolute',
            left: '64%',
            bottom: '28%',
            zIndex: 11,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'relative', width: '92px', height: '72px' }}>
            <svg width="92" height="72" viewBox="0 0 92 72" fill="none">
              <polygon points="8,32 46,8 84,32" fill="#0d111b" />
              <rect x="16" y="32" width="60" height="38" fill="#0f1420" />
              <rect x="24" y="42" width="14" height="28" fill="#090c14" />
            </svg>
            <button
              type="button"
              aria-label="Toggle distant house window light"
              onClick={() => onStationInteract?.('dhulkot')}
              style={{
                ...stationButtonReset,
                position: 'absolute',
                left: '48px',
                top: '41px',
                width: '18px',
                height: '16px',
                pointerEvents: 'auto',
                borderRadius: '2px',
                border: '1px solid rgba(241, 230, 207, 0.28)',
                background: dhulkotLit
                  ? 'radial-gradient(circle, #ffe4a1 0%, #f0b14d 85%)'
                  : '#141926',
                boxShadow: dhulkotLit
                  ? '0 0 18px 6px rgba(243, 199, 122, 0.55)'
                  : 'none',
                transition: 'background 0.25s ease, box-shadow 0.25s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* h3. Sarai Pul (0.50-0.56): dozing co-passenger shadow on window reflection */}
      {activeId === 'sarai-pul' && (
        <button
          type="button"
          aria-label="Nudge dozing co-passenger"
          onClick={() => onStationInteract?.('sarai-pul')}
          style={{
            ...stationButtonReset,
            position: 'absolute',
            right: '14%',
            bottom: '12%',
            zIndex: 11,
            pointerEvents: 'auto',
            opacity: 0.42,
            transform: saraiDisturbed
              ? 'rotate(-6deg) translate(-8px, -4px)'
              : 'rotate(5deg) translate(4px, 4px)',
            transition: isReducedMotion ? 'none' : 'transform 0.45s ease-out',
          }}
        >
          <svg width="110" height="145" viewBox="0 0 110 145" fill="none">
            <circle cx="58" cy="36" r="19" fill="#0c101a" />
            <path
              d="M22 145 C24 98, 36 74, 58 72 C82 70, 94 96, 96 145 Z"
              fill="#0c101a"
            />
            <circle
              cx="58"
              cy="36"
              r="19"
              stroke="rgba(241, 230, 207, 0.2)"
              strokeWidth="1"
            />
          </svg>
        </button>
      )}

      {/* h5. Subah Nagar (0.84-0.90): rising golden sun */}
      {activeId === 'subah' && (
        <button
          type="button"
          aria-label="Greet the rising sun"
          onClick={() => onStationInteract?.('subah')}
          style={{
            ...stationButtonReset,
            position: 'absolute',
            left: '68%',
            bottom: '28%',
            transform: 'translate(-50%, 0)',
            zIndex: 11,
            pointerEvents: 'auto',
            width: '104px',
            height: '104px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="104" height="104" viewBox="0 0 104 104" fill="none">
            <defs>
              <radialGradient id="sleeper-rising-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff3cb" />
                <stop offset="48%" stopColor="#f6c76b" />
                <stop offset="100%" stopColor="rgba(246, 199, 107, 0)" />
              </radialGradient>
            </defs>
            <circle
              cx="52"
              cy="52"
              r={subahGreeted ? 50 : 42}
              fill="url(#sleeper-rising-sun)"
              opacity={subahGreeted ? 0.95 : 0.72}
            />
            <circle
              cx="52"
              cy="52"
              r={subahGreeted ? 24 : 20}
              fill="#ffe49c"
            />
          </svg>
        </button>
      )}

      <style>{`
        @keyframes sleeper-twinkle {
          0% { opacity: 0.35; }
          100% { opacity: 0.95; }
        }
      `}</style>
    </div>
  );
}
