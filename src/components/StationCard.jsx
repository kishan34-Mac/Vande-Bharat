import { AnimatePresence, motion } from 'framer-motion';

export default function StationCard({ station, interacted, message }) {
  const displayMessage = message || station?.message;

  return (
    <AnimatePresence mode="wait">
      {station && (
        <motion.aside
          key={station.id}
          className="station-card"
          aria-live="polite"
          initial={{ opacity: 0, x: '-50%', y: 14 }}
          animate={{ opacity: 1, x: '-50%', y: 0 }}
          exit={{ opacity: 0, x: '-50%', y: 10 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '6px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontWeight: 500,
                fontSize: '1.35rem',
                lineHeight: 1.15,
                color: 'var(--paper)',
              }}
            >
              {station.name}
            </h2>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.76rem',
                letterSpacing: '0.08em',
                color: 'var(--accent-amber)',
              }}
            >
              {station.time}
            </span>
          </div>

          {interacted ? (
            <motion.p
              key="message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.05rem',
                lineHeight: 1.35,
                color: 'var(--accent-amber)',
              }}
            >
              {displayMessage}
            </motion.p>
          ) : (
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                letterSpacing: '0.05em',
                color: 'rgba(241, 230, 207, 0.72)',
              }}
            >
              {station.prompt}
            </p>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
