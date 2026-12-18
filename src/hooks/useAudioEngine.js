import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, lerp } from '../utils/color';

const MASTER_VOLUME = 0.5;
const LOOKAHEAD_MS = 50;
const SCHEDULE_AHEAD_SEC = 0.15;

function createBrownNoiseBuffer(ctx, durationSec = 4) {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    data[i] = clamp(lastOut * 3.5, -1, 1);
  }

  // Crossfade seam so looping produces no click.
  const fadeSamples = Math.min(256, Math.floor(length / 8));
  for (let i = 0; i < fadeSamples; i += 1) {
    const t = i / fadeSamples;
    data[i] = lerp(data[length - fadeSamples + i], data[i], t);
  }

  return buffer;
}

function createWhiteNoiseBuffer(ctx, durationSec = 1) {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

export function useAudioEngine() {
  const [isMuted, setIsMuted] = useState(false);

  const isMutedRef = useRef(false);
  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const rumbleGainRef = useRef(null);
  const rumbleSourceRef = useRef(null);
  const whiteNoiseBufferRef = useRef(null);

  const speedRefHolder = useRef(null);
  const multiplierRefHolder = useRef(null);

  const clatterTimerRef = useRef(null);
  const nextClatterTimeRef = useRef(0);

  const activeStationRef = useRef(null);
  const cricketTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (clatterTimerRef.current !== null) {
      clearTimeout(clatterTimerRef.current);
      clatterTimerRef.current = null;
    }
    if (cricketTimerRef.current !== null) {
      clearTimeout(cricketTimerRef.current);
      cricketTimerRef.current = null;
    }
  }, []);

  const scheduleClatterTick = useCallback((time, peakGain, freq) => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    const noiseBuffer = whiteNoiseBufferRef.current;
    if (!ctx || !masterGain || !noiseBuffer) {
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, time);
    filter.Q.setValueAtTime(2.6, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    source.start(time);
    source.stop(time + 0.045);
  }, []);

  const startClatterScheduler = useCallback(() => {
    if (clatterTimerRef.current !== null) {
      return;
    }

    const runScheduler = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) {
        clatterTimerRef.current = null;
        return;
      }

      const speed = clamp(speedRefHolder.current?.current ?? 0, 0, 1);
      const multiplier = multiplierRefHolder.current?.current ?? 1;

      if (rumbleGainRef.current) {
        const targetRumble = 0.05 + speed * 0.08;
        rumbleGainRef.current.gain.setTargetAtTime(
          targetRumble,
          ctx.currentTime,
          0.08
        );
      }

      const stoppedAtStation = multiplier < 0.25 && speed < 0.03;

      if (stoppedAtStation) {
        // Keep idle rumble only; reset next tick cursor so departure resumes cleanly.
        nextClatterTimeRef.current = ctx.currentTime + 0.1;
      } else {
        if (nextClatterTimeRef.current < ctx.currentTime) {
          nextClatterTimeRef.current = ctx.currentTime + 0.02;
        }

        while (
          nextClatterTimeRef.current <
          ctx.currentTime + SCHEDULE_AHEAD_SEC
        ) {
          const tickTime = nextClatterTimeRef.current;
          const firstPeak = 0.065 + speed * 0.055;
          const secondPeak = 0.085 + speed * 0.065;

          // "ta-dak" double-tick pattern
          scheduleClatterTick(tickTime, firstPeak, 860);
          scheduleClatterTick(tickTime + 0.11, secondPeak, 960);

          const interval = lerp(0.7, 0.16, speed);
          nextClatterTimeRef.current += interval;
        }
      }

      clatterTimerRef.current = setTimeout(runScheduler, LOOKAHEAD_MS);
    };

    const ctx = audioCtxRef.current;
    if (ctx) {
      nextClatterTimeRef.current = ctx.currentTime + 0.05;
    }
    clatterTimerRef.current = setTimeout(runScheduler, LOOKAHEAD_MS);
  }, [scheduleClatterTick]);

  const playWhistle = useCallback((startFreq, endFreq, duration = 1.2) => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    if (!ctx || !masterGain) {
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.18);
    gain.gain.setValueAtTime(0.04, now + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }, []);

  const scheduleCricketLoop = useCallback(() => {
    if (cricketTimerRef.current !== null) {
      clearTimeout(cricketTimerRef.current);
      cricketTimerRef.current = null;
    }

    const loop = () => {
      if (!activeStationRef.current || !audioCtxRef.current) {
        cricketTimerRef.current = null;
        return;
      }

      const ctx = audioCtxRef.current;
      const masterGain = masterGainRef.current;
      if (ctx && masterGain && ctx.state === 'running') {
        const now = ctx.currentTime;
        const baseFreq = 4120 + Math.random() * 220;
        const pulseCount = Math.random() > 0.45 ? 2 : 1;

        for (let i = 0; i < pulseCount; i += 1) {
          const start = now + i * 0.065;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, start);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.009, start + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.045);
        }
      }

      const nextDelay = 450 + Math.random() * 1100;
      cricketTimerRef.current = setTimeout(loop, nextDelay);
    };

    cricketTimerRef.current = setTimeout(loop, 350);
  }, []);

  const startAudio = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      ctx.resume().catch(() => {});
      if (masterGainRef.current) {
        const now = ctx.currentTime;
        masterGainRef.current.gain.cancelScheduledValues(now);
        masterGainRef.current.gain.setValueAtTime(
          Math.max(masterGainRef.current.gain.value, 0.0001),
          now
        );
        if (isMutedRef.current) {
          masterGainRef.current.gain.linearRampToValueAtTime(0, now + 0.2);
        } else {
          masterGainRef.current.gain.linearRampToValueAtTime(
            MASTER_VOLUME,
            now + 2.0
          );
        }
      }
      startClatterScheduler();
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    const now = ctx.currentTime;
    masterGain.gain.setValueAtTime(0.0001, now);
    if (isMutedRef.current) {
      masterGain.gain.linearRampToValueAtTime(0, now + 0.05);
    } else {
      masterGain.gain.linearRampToValueAtTime(MASTER_VOLUME, now + 2.0);
    }
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    // Continuous low rumble: brown noise -> lowpass 120Hz -> rumbleGain
    const brownBuffer = createBrownNoiseBuffer(ctx, 4);
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = brownBuffer;
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(120, now);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.05, now);

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(masterGain);
    rumbleSource.start(now);

    rumbleSourceRef.current = rumbleSource;
    rumbleGainRef.current = rumbleGain;
    whiteNoiseBufferRef.current = createWhiteNoiseBuffer(ctx, 1);

    startClatterScheduler();
  }, [startClatterScheduler]);

  const bindMotionRefs = useCallback((speedRef, stationMultiplierRef) => {
    speedRefHolder.current = speedRef;
    multiplierRefHolder.current = stationMultiplierRef;
  }, []);

  const setStationAmbience = useCallback(
    (stationId) => {
      const normalizedId = stationId || null;
      const prevId = activeStationRef.current;
      if (normalizedId === prevId) {
        return;
      }

      activeStationRef.current = normalizedId;

      if (!audioCtxRef.current || !masterGainRef.current) {
        return;
      }

      if (normalizedId) {
        // Entering station: distant arrival whistle + quiet cricket blips
        playWhistle(420, 520, 1.2);
        scheduleCricketLoop();
      } else {
        // Leaving station: stop crickets and play departure whistle
        if (cricketTimerRef.current !== null) {
          clearTimeout(cricketTimerRef.current);
          cricketTimerRef.current = null;
        }
        playWhistle(500, 410, 1.2);
      }
    },
    [playWhistle, scheduleCricketLoop]
  );

  const playCough = useCallback(() => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    const noiseBuffer = whiteNoiseBufferRef.current;
    if (!ctx || !masterGain || !noiseBuffer) {
      return;
    }

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, now);
    filter.Q.setValueAtTime(2.0, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    source.start(now);
    source.stop(now + 0.19);
  }, []);

  const playBirds = useCallback(() => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    if (!ctx || !masterGain) {
      return;
    }

    const now = ctx.currentTime;
    for (let i = 0; i < 3; i += 1) {
      const start = now + i * 0.14;
      const duration = 0.095;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + i * 110, start);
      osc.frequency.exponentialRampToValueAtTime(
        3400 + i * 140,
        start + duration
      );

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.05, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;

      const ctx = audioCtxRef.current;
      const masterGain = masterGainRef.current;
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(
          next ? 0 : MASTER_VOLUME,
          now + 0.12
        );
      }

      return next;
    });
  }, []);

  // Clean up AudioContext and all scheduled timeouts on unmount.
  useEffect(() => {
    return () => {
      clearTimers();
      activeStationRef.current = null;
      if (rumbleSourceRef.current) {
        try {
          rumbleSourceRef.current.stop();
        } catch {
          // Ignore if already stopped.
        }
        rumbleSourceRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      masterGainRef.current = null;
      rumbleGainRef.current = null;
      whiteNoiseBufferRef.current = null;
    };
  }, [clearTimers]);

  return {
    isMuted,
    toggleMute,
    startAudio,
    bindMotionRefs,
    setStationAmbience,
    playCough,
    playBirds,
  };
}

export default useAudioEngine;
