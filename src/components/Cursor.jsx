import { useEffect, useRef, useState } from 'react';

export default function Cursor() {
  const cursorRef = useRef(null);
  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });
  const [isPointerVisible, setIsPointerVisible] = useState(false);
  const [isPointerDown, setIsPointerDown] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: coarse)');

    const handleMediaChange = (event) => {
      if (event.matches) {
        setIsTouchDevice(true);
        setIsPointerVisible(false);
      } else {
        setIsTouchDevice(false);
      }
    };

    const handleTouchStart = () => {
      setIsTouchDevice(true);
      setIsPointerVisible(false);
    };

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') {
        setIsTouchDevice(true);
        setIsPointerVisible(false);
        return;
      }

      if (cursorRef.current) {
        cursorRef.current.style.left = `${event.clientX}px`;
        cursorRef.current.style.top = `${event.clientY}px`;
      }
      setIsPointerVisible(true);
    };

    const handlePointerDown = (event) => {
      if (event.pointerType === 'touch') return;
      setIsPointerDown(true);
    };

    const handlePointerUp = () => {
      setIsPointerDown(false);
    };

    const handleMouseLeave = () => {
      setIsPointerVisible(false);
      setIsPointerDown(false);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    document.addEventListener('mouseleave', handleMouseLeave);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleMediaChange);
    }

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);

      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange);
      } else if (mediaQuery.removeListener) {
        mediaQuery.removeListener(handleMediaChange);
      }
    };
  }, []);

  if (isTouchDevice) {
    return null;
  }

  const size = isPointerDown ? 44 : 16;

  return (
    <div
      ref={cursorRef}
      className="custom-cursor"
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        border: '1px solid rgba(255, 255, 255, 0.4)',
        opacity: isPointerVisible ? 1 : 0,
      }}
    />
  );
}
