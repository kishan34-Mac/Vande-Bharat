import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINALE_RANGE,
  STATIONS,
  formatJourneyClock,
} from '../data/stations';
import { clamp, lerp } from '../utils/color';

const INITIAL_CLOCK = '21:40';
const PROGRESS_LERP = 0.08;
const STATION_MULTIPLIER_LERP = 0.1;
const SPEED_LERP = 0.15;
const SPEED_SCALE = 180;
const STATION_SLOW_MULTIPLIER = 0.05;

function getReducedMotionInitial() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readScrollProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 0;
  }
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  if (maxScroll <= 0) {
    return 0;
  }
  return clamp(window.scrollY / maxScroll, 0, 1);
}

export function useJourney() {
  const [boarded, setBoarded] = useState(false);
  const [stage, setStage] = useState('intro');
  const [currentStation, setCurrentStation] = useState(null);
  const [clockText, setClockText] = useState(INITIAL_CLOCK);
  const [isReducedMotion, setIsReducedMotion] = useState(getReducedMotionInitial);

  const rawProgressRef = useRef(0);
  const progressRef = useRef(0);
  const sceneOffsetRef = useRef(0);
  const speedRef = useRef(0);
  const stationMultiplierRef = useRef(1);

  const boardedRef = useRef(false);
  const prevStationIdRef = useRef(null);
  const prevStageRef = useRef('intro');
  const prevClockRef = useRef(INITIAL_CLOCK);

  // Lock body scroll while still on the intro screen.
  useEffect(() => {
    if (!boarded) {
      document.body.classList.add('locked-scroll');
    } else {
      document.body.classList.remove('locked-scroll');
    }
    return () => {
      document.body.classList.remove('locked-scroll');
    };
  }, [boarded]);

  // Track prefers-reduced-motion changes.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleChange = (event) => {
      setIsReducedMotion(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Scroll, resize, and 60fps animation loop.
  useEffect(() => {
    let rafId = null;

    const syncRawProgress = () => {
      if (!boardedRef.current) {
        rawProgressRef.current = 0;
        return;
      }
      rawProgressRef.current = readScrollProgress();
    };

    const tick = () => {
      if (boardedRef.current) {
        rawProgressRef.current = readScrollProgress();

        const prevProgress = progressRef.current;
        let nextProgress = lerp(
          prevProgress,
          rawProgressRef.current,
          PROGRESS_LERP
        );
        if (Math.abs(rawProgressRef.current - nextProgress) < 1e-5) {
          nextProgress = rawProgressRef.current;
        }
        nextProgress = clamp(nextProgress, 0, 1);
        progressRef.current = nextProgress;

        const delta = nextProgress - prevProgress;

        const activeStation =
          STATIONS.find(
            (station) =>
              nextProgress >= station.start && nextProgress <= station.end
          ) || null;

        const targetMultiplier = activeStation
          ? STATION_SLOW_MULTIPLIER
          : 1.0;
        stationMultiplierRef.current = lerp(
          stationMultiplierRef.current,
          targetMultiplier,
          STATION_MULTIPLIER_LERP
        );

        sceneOffsetRef.current += delta * stationMultiplierRef.current;

        const instantSpeed = clamp(
          Math.abs(delta) * SPEED_SCALE * stationMultiplierRef.current,
          0,
          1
        );
        let nextSpeed = lerp(speedRef.current, instantSpeed, SPEED_LERP);
        if (instantSpeed === 0 && nextSpeed < 1e-4) {
          nextSpeed = 0;
        }
        speedRef.current = nextSpeed;

        const nextStationId = activeStation ? activeStation.id : null;
        if (nextStationId !== prevStationIdRef.current) {
          prevStationIdRef.current = nextStationId;
          setCurrentStation(activeStation);
        }

        const nextStage =
          nextProgress >= FINALE_RANGE.start ? 'finale' : 'journey';
        if (nextStage !== prevStageRef.current) {
          prevStageRef.current = nextStage;
          setStage(nextStage);
        }

        const nextClock = formatJourneyClock(nextProgress);
        if (nextClock !== prevClockRef.current) {
          prevClockRef.current = nextClock;
          setClockText(nextClock);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', syncRawProgress, { passive: true });
    window.addEventListener('resize', syncRawProgress, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', syncRawProgress);
      window.removeEventListener('resize', syncRawProgress);
    };
  }, []);

  const board = useCallback(() => {
    boardedRef.current = true;
    rawProgressRef.current = readScrollProgress();
    setBoarded(true);
    prevStageRef.current = 'journey';
    setStage('journey');
  }, []);

  const resetJourney = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    boardedRef.current = false;
    rawProgressRef.current = 0;
    progressRef.current = 0;
    sceneOffsetRef.current = 0;
    speedRef.current = 0;
    stationMultiplierRef.current = 1;
    prevStationIdRef.current = null;
    prevStageRef.current = 'intro';
    prevClockRef.current = INITIAL_CLOCK;

    setCurrentStation(null);
    setBoarded(false);
    setStage('intro');
    setClockText(INITIAL_CLOCK);
  }, []);

  return {
    progressRef,
    sceneOffsetRef,
    speedRef,
    stationMultiplierRef,
    currentStation,
    stage,
    clockText,
    boarded,
    board,
    resetJourney,
    isReducedMotion,
  };
}

export default useJourney;
