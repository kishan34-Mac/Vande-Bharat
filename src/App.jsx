import { useCallback, useEffect, useRef, useState } from 'react';
import Clock from './components/Clock.jsx';
import Cursor from './components/Cursor.jsx';
import FogCanvas from './components/FogCanvas.jsx';
import IntroOverlay from './components/IntroOverlay.jsx';
import SceneLayers from './components/SceneLayers.jsx';
import StationCard from './components/StationCard.jsx';
import TicketFinale from './components/TicketFinale.jsx';
import WindowFrame from './components/WindowFrame.jsx';
import { useAudioEngine } from './hooks/useAudioEngine.js';
import { useJourney } from './hooks/useJourney.js';

const INITIAL_STATION_STATE = {
  chaiFilled: false,
  dhulkotLit: true,
  saraiDisturbed: false,
  subahGreeted: false,
  kuhasaRevealed: false,
  interacted: {},
};

export default function App() {
  const {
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
  } = useJourney();

  const {
    isMuted,
    toggleMute,
    startAudio,
    bindMotionRefs,
    setStationAmbience,
    playCough,
    playBirds,
  } = useAudioEngine();

  const [passengerName, setPassengerName] = useState('');
  const [stationState, setStationState] = useState(INITIAL_STATION_STATE);
  const [refogSignal, setRefogSignal] = useState(0);
  const prevStationIdRef = useRef(null);

  useEffect(() => {
    bindMotionRefs(speedRef, stationMultiplierRef);
  }, [bindMotionRefs, speedRef, stationMultiplierRef]);

  useEffect(() => {
    const activeStationId = boarded && currentStation ? currentStation.id : null;
    setStationAmbience(activeStationId);

    if (activeStationId === 'kuhasa' && prevStationIdRef.current !== 'kuhasa') {
      setRefogSignal((prev) => prev + 1);
    }

    prevStationIdRef.current = activeStationId;
  }, [boarded, currentStation, setStationAmbience]);

  const handleStationInteract = useCallback(
    (id) => {
      if (id === 'neemrana') {
        setStationState((prev) => ({
          ...prev,
          chaiFilled: true,
          interacted: { ...prev.interacted, neemrana: true },
        }));
        return;
      }

      if (id === 'dhulkot') {
        setStationState((prev) => ({
          ...prev,
          dhulkotLit: !prev.dhulkotLit,
          interacted: { ...prev.interacted, dhulkot: true },
        }));
        return;
      }

      if (id === 'sarai-pul') {
        playCough();
        setStationState((prev) => ({
          ...prev,
          saraiDisturbed: true,
          interacted: { ...prev.interacted, 'sarai-pul': true },
        }));
        return;
      }

      if (id === 'subah') {
        playBirds();
        setStationState((prev) => ({
          ...prev,
          subahGreeted: true,
          interacted: { ...prev.interacted, subah: true },
        }));
      }
    },
    [playBirds, playCough]
  );

  const handleKuhasaReveal = useCallback(() => {
    setStationState((prev) => ({
      ...prev,
      kuhasaRevealed: true,
      interacted: { ...prev.interacted, kuhasa: true },
    }));
  }, []);

  const handleBoard = useCallback(() => {
    startAudio();
    board();
  }, [board, startAudio]);

  const handleRideAgain = useCallback(() => {
    prevStationIdRef.current = null;
    setStationState(INITIAL_STATION_STATE);
    setRefogSignal((prev) => prev + 1);
    resetJourney();
  }, [resetJourney]);

  const activeStation = boarded ? currentStation : null;
  const stationInteracted = Boolean(
    activeStation && stationState.interacted[activeStation.id]
  );

  return (
    <>
      <div className="scroll-track" aria-hidden="true" />

      <main className="window-viewport">
        <Clock
          clockText={clockText}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          showControls={boarded}
        />

        <WindowFrame
          speedRef={speedRef}
          chaiFilled={stationState.chaiFilled}
          isReducedMotion={isReducedMotion}
        >
          <SceneLayers
            progressRef={progressRef}
            sceneOffsetRef={sceneOffsetRef}
            currentStation={activeStation}
            stationState={stationState}
            onStationInteract={handleStationInteract}
            isReducedMotion={isReducedMotion}
          />
          <FogCanvas
            currentStation={activeStation}
            kuhasaRevealed={stationState.kuhasaRevealed}
            onKuhasaReveal={handleKuhasaReveal}
            refogSignal={refogSignal}
          />
        </WindowFrame>

        <StationCard
          station={stage === 'journey' ? activeStation : null}
          interacted={stationInteracted}
          message={activeStation?.message}
        />
      </main>

      <IntroOverlay
        visible={!boarded}
        passengerName={passengerName}
        onNameChange={setPassengerName}
        onBoard={handleBoard}
      />

      <TicketFinale
        visible={boarded && stage === 'finale'}
        passengerName={passengerName}
        onRideAgain={handleRideAgain}
      />

      <Cursor />
    </>
  );
}
