import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface FallingPetalsProps {
  active: boolean;
}

interface PetalSpec {
  id: number;
  leftPercent: number;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
  rotateStart: number;
  rotateEnd: number;
  variant: 'maroon' | 'gold' | 'soft-red';
}

export const FallingPetals: React.FC<FallingPetalsProps> = ({ active }) => {
  const shouldReduceMotion = useReducedMotion();

  const petals = useMemo<PetalSpec[]>(() => {
    const items: PetalSpec[] = [];
    const variants: PetalSpec['variant'][] = ['gold', 'maroon', 'soft-red', 'gold', 'maroon'];
    for (let i = 0; i < 26; i++) {
      items.push({
        id: i,
        leftPercent: ((i * 37 + 11) % 96) + 2,
        size: 12 + ((i * 5) % 12),
        delay: (i % 9) * 0.28,
        duration: 4.5 + (i % 5) * 0.9,
        driftX: ((i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 18)),
        rotateStart: (i * 35) % 360,
        rotateEnd: ((i * 35) % 360) + (i % 2 === 0 ? 220 : -220),
        variant: variants[i % variants.length],
      });
    }
    return items;
  }, []);

  if (!active || shouldReduceMotion) {
    return null;
  }

  const fillColors: Record<PetalSpec['variant'], string> = {
    gold: '#D4AF37',
    maroon: '#800000',
    'soft-red': '#B34747',
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: -40,
            x: 0,
            opacity: 0,
            rotate: petal.rotateStart,
          }}
          animate={{
            y: ['0vh', '108vh'],
            x: [0, petal.driftX, -petal.driftX * 0.5, petal.driftX * 0.3],
            opacity: [0, 0.85, 0.85, 0],
            rotate: [petal.rotateStart, petal.rotateEnd],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            ease: 'easeInOut',
            repeat: 1,
            repeatDelay: 0.4,
          }}
          style={{
            position: 'absolute',
            left: `${petal.leftPercent}%`,
            top: 0,
          }}
        >
          <svg
            width={petal.size}
            height={petal.size * 1.25}
            viewBox="0 0 20 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 1 C15 6 19 12 16 19 C14 23 11.5 24 10 24 C8.5 24 6 23 4 19 C1 12 5 6 10 1 Z"
              fill={fillColors[petal.variant]}
              fillOpacity={petal.variant === 'gold' ? 0.72 : 0.65}
            />
            <path
              d="M10 4 C10 10 10 16 10 22"
              stroke="#FDFBF7"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};
