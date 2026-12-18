import { useEffect, useRef } from 'react';

export default function WindowFrame({
  speedRef,
  chaiFilled = false,
  isReducedMotion = false,
  children,
}) {
  const glassRef = useRef(null);

  useEffect(() => {
    const el = glassRef.current;
    if (!el) return undefined;

    if (isReducedMotion) {
      el.style.transform = 'translate3d(0, 0, 0)';
      return undefined;
    }

    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const speed = Math.max(0, Math.min(1, speedRef?.current ?? 0));
      if (speed > 0.02) {
        // Clatter frequency rises with speed, amplitude stays within ±1px
        const freq = 14 + speed * 26;
        phase += dt * freq * Math.PI * 2;
        const amp = 0.25 + speed * 0.75;
        const dy = Math.sin(phase) * amp;
        const dx = Math.cos(phase * 0.5) * (amp * 0.35);
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      } else {
        el.style.transform = 'translate3d(0, 0, 0)';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      el.style.transform = 'translate3d(0, 0, 0)';
    };
  }, [speedRef, isReducedMotion]);

  return (
    <div className="window-frame">
      {children}

      {/* Moulded plastic/rubber window gasket seal */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '8px',
          border: '5px solid #090b10',
          boxShadow:
            'inset 0 0 0 1px rgba(255, 255, 255, 0.06), inset 0 2px 8px rgba(0, 0, 0, 0.85)',
          pointerEvents: 'none',
          zIndex: 12,
        }}
      />

      {/* Hanging compartment curtain on the left */}
      <div
        className="curtain"
        aria-hidden="true"
        style={{
          left: 0,
          animation: isReducedMotion ? 'none' : undefined,
        }}
      />

      {/* Thick bottom window sill */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '24px',
          background:
            'linear-gradient(180deg, #252b38 0%, #151923 32%, #0c0f16 100%)',
          borderTop: '1px solid rgba(241, 230, 207, 0.14)',
          boxShadow: '0 -8px 22px rgba(0, 0, 0, 0.65)',
          pointerEvents: 'none',
          zIndex: 13,
        }}
      />

      {/* Steel glass of tea resting on the sill */}
      <div
        style={{
          position: 'absolute',
          left: 'clamp(74px, 12vw, 138px)',
          bottom: '16px',
          zIndex: 14,
          pointerEvents: 'none',
        }}
      >
        <div
          ref={glassRef}
          className="tea-glass"
          aria-label={chaiFilled ? 'Steel glass filled with hot tea' : 'Empty steel tea glass'}
          style={{
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
            animation: 'none',
            willChange: isReducedMotion ? 'auto' : 'transform',
          }}
        >
          {chaiFilled && (
            <>
              <span
                className="steam-wisp"
                style={{
                  left: '44%',
                  animation: isReducedMotion ? 'none' : undefined,
                }}
              />
              <span
                className="steam-wisp"
                style={{
                  left: '58%',
                  animation: isReducedMotion ? 'none' : undefined,
                  animationDelay: '1.15s',
                }}
              />
              <span
                className="steam-wisp"
                style={{
                  left: '50%',
                  animation: isReducedMotion ? 'none' : undefined,
                  animationDelay: '2.25s',
                }}
              />
            </>
          )}

          <svg
            viewBox="0 0 36 46"
            width="100%"
            height="100%"
            fill="none"
            style={{ display: 'block', overflow: 'visible' }}
          >
            <defs>
              <linearGradient id="sleeper-steel-body" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6c7382" />
                <stop offset="28%" stopColor="#c5cbd6" />
                <stop offset="56%" stopColor="#868e9e" />
                <stop offset="85%" stopColor="#d7dce6" />
                <stop offset="100%" stopColor="#565c69" />
              </linearGradient>
              <linearGradient id="sleeper-chai-liquid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#d68b44" />
                <stop offset="45%" stopColor="#aa5c24" />
                <stop offset="100%" stopColor="#723814" />
              </linearGradient>
              <clipPath id="sleeper-glass-interior">
                <path d="M5.5 7 L30.5 7 L27.5 41.5 C27.4 42.6 26.5 43.2 25 43.2 L11 43.2 C9.5 43.2 8.6 42.6 8.5 41.5 Z" />
              </clipPath>
            </defs>

            {/* Ground shadow on sill */}
            <ellipse cx="18" cy="44" rx="11" ry="2.2" fill="rgba(0, 0, 0, 0.55)" />

            {/* Steel tumbler body */}
            <path
              d="M4.2 5.5 L31.8 5.5 L28.4 41.8 C28.2 43.1 27.1 44 25.4 44 L10.6 44 C8.9 44 7.8 43.1 7.6 41.8 Z"
              fill="url(#sleeper-steel-body)"
              stroke="rgba(241, 230, 207, 0.35)"
              strokeWidth="0.9"
            />

            {/* Interior dark recess */}
            <ellipse cx="18" cy="6.2" rx="13.2" ry="2.3" fill="#171a22" />

            {/* Animated chai liquid rising from bottom inside clipped tumbler */}
            <g clipPath="url(#sleeper-glass-interior)">
              <g
                style={{
                  transform: chaiFilled ? 'translateY(11px)' : 'translateY(45px)',
                  transition: isReducedMotion
                    ? 'none'
                    : 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <rect
                  x="4"
                  y="0"
                  width="28"
                  height="38"
                  fill="url(#sleeper-chai-liquid)"
                />
                <ellipse cx="18" cy="0" rx="12.5" ry="2.1" fill="#e6a662" opacity="0.92" />
              </g>
            </g>

            {/* Rolled steel rim */}
            <ellipse
              cx="18"
              cy="5.8"
              rx="14.2"
              ry="2.6"
              fill="none"
              stroke="#e5e9f0"
              strokeWidth="1.4"
            />

            {/* Subtle vertical metallic highlight */}
            <path
              d="M10.5 9 L12.2 41"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
