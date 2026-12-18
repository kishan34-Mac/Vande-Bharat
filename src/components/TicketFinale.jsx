import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function drawTrainIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2a2118';
  ctx.fillStyle = '#2a2118';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Coach / locomotive body
  ctx.beginPath();
  ctx.moveTo(4, 24);
  ctx.lineTo(4, 10);
  ctx.quadraticCurveTo(4, 6, 8, 6);
  ctx.lineTo(44, 6);
  ctx.lineTo(54, 16);
  ctx.lineTo(56, 24);
  ctx.closePath();
  ctx.stroke();

  // Roof line
  ctx.beginPath();
  ctx.moveTo(10, 3);
  ctx.lineTo(38, 3);
  ctx.stroke();

  // Windows
  ctx.fillRect(10, 11, 8, 6);
  ctx.fillRect(22, 11, 8, 6);
  ctx.fillRect(34, 11, 8, 6);

  // Wheels
  ctx.beginPath();
  ctx.arc(14, 28, 3.5, 0, Math.PI * 2);
  ctx.arc(28, 28, 3.5, 0, Math.PI * 2);
  ctx.arc(44, 28, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Track line
  ctx.beginPath();
  ctx.moveTo(0, 33);
  ctx.lineTo(62, 33);
  ctx.stroke();

  ctx.restore();
}

function generatePnr() {
  const bytes = new Uint32Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (val, idx) =>
      idx === 0 ? String(1 + (val % 9)) : String(val % 10)
    ).join('');
  }
  return '4829103746';
}

export default function TicketFinale({ visible, passengerName = '', onRideAgain }) {
  const displayName = (passengerName || '').trim() || 'Passenger';

  const pnr = useMemo(() => {
    if (!visible) return '';
    return generatePnr();
  }, [visible]);

  const handleDownloadTicket = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Paper beige background
    ctx.fillStyle = '#f1e6cf';
    ctx.fillRect(0, 0, 900, 420);

    // Subtle inner border
    ctx.strokeStyle = 'rgba(42, 33, 24, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 860, 380);

    // Perforation circles along the left edge (punched out look)
    ctx.fillStyle = '#0b0d12';
    for (let py = 44; py <= 376; py += 28) {
      ctx.beginPath();
      ctx.arc(0, py, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small punched perforation holes along stub line
    ctx.fillStyle = 'rgba(42, 33, 24, 0.18)';
    for (let py = 48; py <= 372; py += 24) {
      ctx.beginPath();
      ctx.arc(46, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dashed vertical divider between main ticket and stub
    ctx.save();
    ctx.strokeStyle = 'rgba(42, 33, 24, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(640, 36);
    ctx.lineTo(640, 384);
    ctx.stroke();

    // Dashed horizontal divider inside main ticket
    ctx.beginPath();
    ctx.moveTo(76, 128);
    ctx.lineTo(612, 128);
    ctx.stroke();
    ctx.restore();

    // Header text & train icon
    ctx.fillStyle = '#2a2118';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText('NIGHT 12345 · VANDE BHARAT', 76, 72);

    ctx.font = '400 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(42, 33, 24, 0.72)';
    ctx.fillText('21:40 → 05:55', 76, 102);

    drawTrainIcon(ctx, 540, 62);

    // Passenger & PNR details
    ctx.fillStyle = 'rgba(42, 33, 24, 0.62)';
    ctx.font = '400 13px "IBM Plex Mono", monospace';
    ctx.fillText('PASSENGER', 76, 174);
    ctx.fillText('PNR', 390, 174);

    ctx.fillStyle = '#2a2118';
    ctx.font = '500 24px "IBM Plex Mono", monospace';
    ctx.fillText(displayName, 76, 208);
    ctx.fillText(pnr, 390, 208);

    // Berth & class
    ctx.fillStyle = 'rgba(42, 33, 24, 0.62)';
    ctx.font = '400 13px "IBM Plex Mono", monospace';
    ctx.fillText('ACCOMMODATION', 76, 260);
    ctx.fillStyle = '#2a2118';
    ctx.font = '500 19px "IBM Plex Mono", monospace';
    ctx.fillText('Berth: Window', 76, 290);

    // Poetic closing line
    ctx.fillStyle = 'rgba(42, 33, 24, 0.84)';
    ctx.font = 'italic 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('You stayed awake for the whole journey.', 76, 354);

    // Right stub
    ctx.fillStyle = 'rgba(42, 33, 24, 0.62)';
    ctx.font = '400 12px "IBM Plex Mono", monospace';
    ctx.fillText('COUNTERFOIL', 670, 72);

    ctx.fillStyle = '#2a2118';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText('NIGHT 12345', 670, 112);

    ctx.font = '400 14px "IBM Plex Mono", monospace';
    ctx.fillText('21:40 → 05:55', 670, 148);
    ctx.fillText('Berth: Window', 670, 178);

    ctx.fillStyle = 'rgba(42, 33, 24, 0.62)';
    ctx.font = '400 12px "IBM Plex Mono", monospace';
    ctx.fillText('PNR', 670, 232);

    ctx.fillStyle = '#2a2118';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(pnr, 670, 256);

    ctx.fillStyle = 'rgba(42, 33, 24, 0.62)';
    ctx.font = '400 12px "IBM Plex Mono", monospace';
    ctx.fillText('STATUS', 670, 312);

    ctx.fillStyle = '#2a2118';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText('ARRIVED · DAWN', 670, 336);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'vande-bharat-ticket.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="finale-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        >
          <motion.div
            className="ticket-card"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px dashed rgba(42, 33, 24, 0.28)',
                paddingBottom: '10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.08em',
                color: 'rgba(42, 33, 24, 0.72)',
              }}
            >
              <span>NIGHT 12345 · VANDE BHARAT</span>
              <span>21:40 → 05:55</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(42, 33, 24, 0.6)',
                  }}
                >
                  Passenger
                </div>
                <div
                  style={{
                    marginTop: '3px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.96rem',
                    fontWeight: 500,
                    color: 'var(--ink)',
                    wordBreak: 'break-word',
                  }}
                >
                  {displayName}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(42, 33, 24, 0.6)',
                  }}
                >
                  PNR
                </div>
                <div
                  style={{
                    marginTop: '3px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.96rem',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    color: 'var(--ink)',
                  }}
                >
                  {pnr}
                </div>
              </div>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.04em',
                color: 'rgba(42, 33, 24, 0.85)',
              }}
            >
              Berth: Window
            </div>

            <p
              style={{
                margin: '4px 0',
                paddingTop: '10px',
                borderTop: '1px dashed rgba(42, 33, 24, 0.28)',
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.22rem',
                lineHeight: 1.3,
                color: 'var(--ink)',
              }}
            >
              You stayed awake for the whole journey.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                paddingTop: '6px',
              }}
            >
              <button
                type="button"
                aria-label="Download ticket"
                onClick={handleDownloadTicket}
                style={{
                  flex: '1 1 160px',
                  padding: '10px 14px',
                  borderRadius: '4px',
                  border: '1px solid var(--ink)',
                  background: 'var(--ink)',
                  color: 'var(--paper)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Download ticket
              </button>

              <button
                type="button"
                aria-label="Ride again"
                onClick={onRideAgain}
                style={{
                  flex: '1 1 120px',
                  padding: '10px 14px',
                  borderRadius: '4px',
                  border: '1px solid rgba(42, 33, 24, 0.4)',
                  background: 'transparent',
                  color: 'var(--ink)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Ride again
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
