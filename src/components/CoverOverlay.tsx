import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen } from 'lucide-react';
import {
  BatikBetawiBackground,
  GigiBalangBorder,
  KembangKelapeCorner,
  OndelOndelFemale,
  OndelOndelMale,
} from './BetawiOrnaments';
import { HeritageImage } from './HeritageImage';
import guestList from '../data/guests.json';

interface CoverOverlayProps {
  onOpen: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const WEDDING_DATE = new Date('2026-12-06T08:00:00+07:00').getTime();

function calculateTimeLeft(): TimeLeft {
  const now = Date.now();
  const diff = Math.max(0, WEDDING_DATE - now);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function toSentenceCase(input: string): string {
  return input
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getGuestNameFromUrl(): string {
  if (typeof window === 'undefined') return 'Tamu Undangan';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tamu-undangan')?.trim();
  if (!raw || raw.length <= 0) return 'Tamu Undangan';

  // ponytail: old guest-list substring match below, remove guests.json import when fully obsolete
  // const query = raw.toLowerCase();
  // const matched = guestList.find((name) => name.toLowerCase().includes(query));
  // return matched ? `${matched} Dan Keluarga` : 'Nama tamu tidak di ditemukan';
  return toSentenceCase(raw);
}

export const CoverOverlay: React.FC<CoverOverlayProps> = ({ onOpen }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft());
  const [guestName, setGuestName] = useState<string>(() => getGuestNameFromUrl());
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncGuestName = () => {
      setGuestName(getGuestNameFromUrl());
    };
    window.addEventListener('popstate', syncGuestName);
    return () => window.removeEventListener('popstate', syncGuestName);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <motion.section
      key="cover-overlay"
      aria-label="Sampul Undangan Pernikahan"
      initial={{ opacity: 1, y: 0 }}
      exit={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -100 }
      }
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#FDFBF7] text-[#2A2A2A]"
    >
      {/* Subtle Pucuk Rebung / Tumpal Batik Background */}
      <BatikBetawiBackground />

      {/* Top Gigi Balang Border */}
      <div className="relative z-10 shrink-0">
        <GigiBalangBorder />
      </div>

      {/* Kembang Kelape Corner Accents */}
      <KembangKelapeCorner position="top-left" className="mt-8" />
      <KembangKelapeCorner position="top-right" className="mt-8" />
      <KembangKelapeCorner position="bottom-left" className="mb-8" />
      <KembangKelapeCorner position="bottom-right" className="mb-8" />

      {/* Center Editorial Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-2 text-center">
        <p className="font-cursive text-4xl leading-tight text-[#800000] sm:text-5xl">
          Selamat Datang di Pernikahan
        </p>

        {/* Couple Arch Photo Flanked by Ondel-Ondel Line-Art */}
        <div className="my-4 flex items-center justify-center gap-3 sm:my-5 sm:gap-8">
          <div className="flex flex-col items-center opacity-85">
            <OndelOndelMale className="h-24 w-14 sm:h-32 sm:w-20" />
          </div>

          <div className="relative p-1.5">
            {/* Outer delicate hairline halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-t-[160px] rounded-b-xl border border-[#D4AF37]/45"
            />
            <div className="relative h-[24vh] max-h-[215px] min-h-[155px] aspect-[3/4] overflow-hidden rounded-t-[150px] rounded-b-lg border-[3px] border-[#D4AF37] bg-[#F5EFE6] shadow-md sm:h-[30vh] sm:max-h-[275px]">
              <HeritageImage
                src="https://api.aksirasa.id/public/img/2.jpeg"
                alt="Ahmad Puadi dan Miftakhul Kholifah dalam busana adat Betawi"
                fallbackLabel="Ahmad Puadi & Miftakhul Kholifah"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="flex flex-col items-center opacity-85">
            <OndelOndelFemale className="h-24 w-14 sm:h-32 sm:w-20" />
          </div>
        </div>

        {/* Couple Names & Date */}
        <h1 className="font-serif text-2xl font-semibold tracking-wide text-[#2A2A2A] text-balance sm:text-4xl">
          Puad <span className="font-cursive font-normal text-[#800000]">&amp;</span> Mitha
        </h1>

        <p className="mt-1 text-xs font-medium tracking-[0.2em] uppercase text-[#5C544B] sm:text-sm">
          Minggu, 06 Desember 2026 · Pandeglang, Banten
        </p>

        {/* Pill-Shaped Countdown Timer (Soft Maroon BG + Gold Text) */}
        <div
          aria-label="Hitung mundur menuju hari bahagia"
          className="mt-3 inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/50 bg-[#6B1414]/92 px-5 py-1.5 text-[#F3D77D] shadow-sm sm:mt-3.5 sm:gap-5 sm:px-7 sm:py-2"
        >
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-base font-semibold tabular-nums sm:text-lg">
              {pad(timeLeft.days)}
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#F3D77D]/85">
              Hari
            </span>
          </div>
          <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-base font-semibold tabular-nums sm:text-lg">
              {pad(timeLeft.hours)}
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#F3D77D]/85">
              Jam
            </span>
          </div>
          <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-base font-semibold tabular-nums sm:text-lg">
              {pad(timeLeft.minutes)}
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#F3D77D]/85">
              Menit
            </span>
          </div>
          <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-base font-semibold tabular-nums sm:text-lg">
              {pad(timeLeft.seconds)}
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#F3D77D]/85">
              Detik
            </span>
          </div>
        </div>

        {/* Dynamic Guest Greeting */}
        <div className="mt-3 max-w-md px-4 sm:mt-4">
          <p className="font-sans text-xs text-gray-600 sm:text-sm">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          <p className="mt-0.5 font-serif text-xl font-bold text-[#800000] text-balance break-words">
            {guestName}
          </p>
        </div>

        {/* Buka Undangan CTA (Strictly triggers React state, NO href or scrollIntoView) */}
        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#D4AF37]/70 bg-[#800000] px-7 py-2.5 text-sm font-medium tracking-[0.14em] uppercase text-[#F5D77F] shadow-md transition-all duration-200 hover:bg-[#660000] hover:shadow-lg focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.98] whitespace-nowrap shrink-0 sm:mt-4 sm:min-h-[48px] sm:py-3"
        >
          <BookOpen className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Buka Undangan</span>
        </button>
      </div>

      {/* Bottom Gigi Balang Border */}
      <div className="relative z-10 shrink-0">
        <GigiBalangBorder flip />
      </div>
    </motion.section>
  );
};
