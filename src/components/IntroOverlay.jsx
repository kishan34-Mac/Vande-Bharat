import { AnimatePresence, motion } from 'framer-motion';

export default function IntroOverlay({
  visible,
  passengerName,
  onNameChange,
  onBoard,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onBoard();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro-overlay"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        >
          <motion.form
            className="ticket-card"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                borderBottom: '1px dashed rgba(42, 33, 24, 0.28)',
                paddingBottom: '10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'rgba(42, 33, 24, 0.72)',
              }}
            >
              <span>Night 12345</span>
              <span>21:40 → 05:55</span>
            </div>

            <div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontWeight: 600,
                  fontSize: '2.15rem',
                  lineHeight: 1.08,
                  letterSpacing: '0.02em',
                  color: 'var(--ink)',
                }}
              >
                VANDE BHARAT
              </h1>
              <p
                style={{
                  margin: '6px 0 0',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  letterSpacing: '0.06em',
                  color: 'rgba(42, 33, 24, 0.78)',
                }}
              >
                Sleeper class · Window seat
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                paddingTop: '4px',
              }}
            >
              <label
                htmlFor="sleeper-passenger-name"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'rgba(42, 33, 24, 0.65)',
                }}
              >
                Passenger
              </label>
              <input
                id="sleeper-passenger-name"
                type="text"
                maxLength={16}
                placeholder="Your name"
                aria-label="Passenger name"
                value={passengerName}
                onChange={(e) => onNameChange(e.target.value)}
                autoComplete="off"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '4px',
                  border: '1px solid rgba(42, 33, 24, 0.28)',
                  background: 'rgba(255, 255, 255, 0.42)',
                  color: 'var(--ink)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
            </div>

            <div
              style={{
                borderTop: '1px dashed rgba(42, 33, 24, 0.28)',
                paddingTop: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '0.98rem',
                  color: 'rgba(42, 33, 24, 0.72)',
                }}
              >
                Scroll to travel through the night
              </span>

              <button
                type="submit"
                aria-label="Board the train"
                style={{
                  padding: '10px 18px',
                  borderRadius: '4px',
                  border: '1px solid var(--ink)',
                  background: 'var(--ink)',
                  color: 'var(--paper)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Board the train
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
