/**
 * Journey timeline, clock helpers, and interactive station stops for SLEEPER.
 */

export const JOURNEY_START_MINUTES = 21 * 60 + 40; // 21:40
export const JOURNEY_END_MINUTES = 29 * 60 + 55; // 05:55 next day

export function formatJourneyClock(progress) {
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const totalMinutes =
    JOURNEY_START_MINUTES + p * (JOURNEY_END_MINUTES - JOURNEY_START_MINUTES);
  const normalizedMinutes = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export const FINALE_RANGE = { start: 0.94, end: 1.0 };

export const BRIDGE_RANGE = { start: 0.45, end: 0.52 };

export const STATIONS = [
  {
    id: 'neemrana',
    name: 'Neemrana Halt',
    time: '21:58',
    start: 0.14,
    end: 0.2,
    prompt: 'Click the tea vendor',
    message: 'Chai — ₹10. Keep the glass.',
    interactionType: 'chai',
  },
  {
    id: 'dhulkot',
    name: 'Dhulkot Road',
    time: '23:20',
    start: 0.32,
    end: 0.38,
    prompt: 'Click the lit window',
    message: 'Somebody else is awake too.',
    interactionType: 'window',
  },
  {
    id: 'sarai-pul',
    name: 'Sarai Pul',
    time: '01:30',
    start: 0.5,
    end: 0.56,
    prompt: 'Tap the silhouette',
    message: 'Shh. Let them sleep.',
    interactionType: 'passenger',
  },
  {
    id: 'kuhasa',
    name: 'Kuhasa Junction',
    time: '03:45',
    start: 0.68,
    end: 0.74,
    prompt: 'Wipe the fogged glass',
    message: 'Some things only show up when you look.',
    interactionType: 'fog',
  },
  {
    id: 'subah',
    name: 'Subah Nagar',
    time: '05:10',
    start: 0.84,
    end: 0.9,
    prompt: 'Click the rising sun',
    message: 'Morning does not ask who stayed up.',
    interactionType: 'sun',
  },
];
