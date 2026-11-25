/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { CoverOverlay } from './components/CoverOverlay';
import { FallingPetals } from './components/FallingPetals';
import { MainInvitation } from './components/MainInvitation';
import { BetawiBacksoundEngine } from './utils/betawiBacksound';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [petalsActive, setPetalsActive] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const soundEngineRef = useRef<BetawiBacksoundEngine | null>(null);

  // Lock body scroll while the cover overlay is closed
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (!isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Dispose audio context on unmount
  useEffect(() => {
    return () => {
      soundEngineRef.current?.dispose();
      soundEngineRef.current = null;
    };
  }, []);

  const getEngine = () => {
    if (!soundEngineRef.current) {
      soundEngineRef.current = new BetawiBacksoundEngine();
    }
    return soundEngineRef.current;
  };

  const handleOpenInvitation = () => {
    setPetalsActive(true);
    setIsOpen(true);

    const engine = getEngine();
    setIsMusicOn(true);
    void engine.start().then((started) => {
      if (!started) {
        setIsMusicOn(false);
      }
    });
  };

  const handleToggleMusic = () => {
    const engine = getEngine();
    if (isMusicOn) {
      engine.stop();
      setIsMusicOn(false);
    } else {
      setIsMusicOn(true);
      void engine.start().then((started) => {
        if (!started) {
          setIsMusicOn(false);
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2A2A2A]">
      <AnimatePresence>
        {!isOpen && <CoverOverlay onOpen={handleOpenInvitation} />}
      </AnimatePresence>

      <FallingPetals active={petalsActive} />

      <MainInvitation />

      {isOpen && (
        <button
          type="button"
          onClick={handleToggleMusic}
          aria-pressed={isMusicOn}
          aria-label={
            isMusicOn
              ? 'Matikan musik latar Gema Betawi'
              : 'Putar musik latar Gema Betawi'
          }
          title="Gema Betawi — Instrumental Gambang, Kromong & Kecapi"
          className={`fixed bottom-5 right-5 z-40 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wider uppercase shadow-lg backdrop-blur-md transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.98] whitespace-nowrap shrink-0 ${
            isMusicOn
              ? 'border-[#D4AF37]/70 bg-[#800000]/95 text-[#F5D77F] hover:bg-[#660000]'
              : 'border-[#D4AF37]/60 bg-[#FDFBF7]/95 text-[#2A2A2A] hover:border-[#800000]'
          }`}
        >
          {isMusicOn ? (
            <Volume2 className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 shrink-0 text-[#800000]" aria-hidden="true" />
          )}
          <span>Gema Betawi · {isMusicOn ? 'On' : 'Off'}</span>
        </button>
      )}
    </div>
  );
}
