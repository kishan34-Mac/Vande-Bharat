export default function Clock({
  clockText,
  isMuted,
  onToggleMute,
  showControls,
}) {
  return (
    <header
      className="hud-bar"
      aria-hidden={!showControls}
      style={{
        opacity: showControls ? 1 : 0,
        transition: 'opacity 0.8s ease',
      }}
    >
      <span style={{ whiteSpace: 'nowrap' }}>NIGHT 12345 · VANDE BHARAT</span>

      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontVariantNumeric: 'tabular-nums',
          fontSize: '0.92rem',
          fontWeight: 500,
          color: 'var(--paper)',
          letterSpacing: '0.12em',
        }}
      >
        {clockText}
      </span>

      <button
        type="button"
        onClick={onToggleMute}
        disabled={!showControls}
        tabIndex={showControls ? 0 : -1}
        aria-label={isMuted ? 'Unmute train audio' : 'Mute train audio'}
        style={{
          background: 'rgba(11, 13, 18, 0.55)',
          border: '1px solid rgba(241, 230, 207, 0.25)',
          borderRadius: '4px',
          padding: '4px 10px',
          color: isMuted ? 'rgba(241, 230, 207, 0.55)' : 'var(--accent-amber)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.7rem',
          letterSpacing: '0.08em',
          cursor: showControls ? 'pointer' : 'default',
          pointerEvents: showControls ? 'auto' : 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {isMuted ? 'MUTED' : 'SOUND ON'}
      </button>
    </header>
  );
}
