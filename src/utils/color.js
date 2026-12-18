/**
 * Numeric and color interpolation utilities for SLEEPER.
 */

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function mapRange(val, inMin, inMax, outMin, outMax, shouldClamp = true) {
  if (inMax === inMin) {
    return outMin;
  }
  let t = (val - inMin) / (inMax - inMin);
  if (shouldClamp) {
    t = clamp(t, 0, 1);
  }
  return lerp(outMin, outMax, t);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function componentToHex(c) {
  return clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0');
}

export function lerpColor(hexA, hexB, t) {
  const ratio = clamp(t, 0, 1);
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);

  const r = lerp(a.r, b.r, ratio);
  const g = lerp(a.g, b.g, ratio);
  const bl = lerp(a.b, b.b, ratio);

  return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(bl)}`;
}

const SKY_KEYFRAMES = [
  { stop: 0.0, color: '#0a1020' },
  { stop: 0.35, color: '#101a33' },
  { stop: 0.7, color: '#2a2f5a' },
  { stop: 0.85, color: '#c9748a' },
  { stop: 1.0, color: '#f3c77a' },
];

export function getSkyColor(progress) {
  const p = clamp(progress, 0, 1);

  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i += 1) {
    const start = SKY_KEYFRAMES[i];
    const end = SKY_KEYFRAMES[i + 1];
    if (p <= end.stop) {
      const localT = (p - start.stop) / (end.stop - start.stop);
      return lerpColor(start.color, end.color, localT);
    }
  }

  return SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1].color;
}
