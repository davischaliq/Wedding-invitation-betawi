import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import {
  BatikBetawiBackground,
  GigiBalangBorder,
  GigiBalangDivider,
  OndelOndelDivider,
} from './BetawiOrnaments';
import { HeritageImage } from './HeritageImage';

interface EventInfo {
  id: 'akad' | 'resepsi';
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  landmark: string;
  mapsUrl: string;
}

interface GalleryItem {
  id: string;
  src: string;
  alt: string;
}

interface GuestWish {
  id: string;
  name: string;
  attendance: 'Hadir' | 'Berhalangan';
  guests: number;
  message: string;
}

const EVENTS: EventInfo[] = [
  {
    id: 'akad',
    title: 'Akad Nikah',
    date: 'Minggu, 06 Desember 2026',
    time: '09.00 – Selesai',
    venue: 'Kediaman Mempelai Wanita',
    address: 'Jl Raya Cibiuk, Kp Kadugedong, RT 2 RW 1, Desa Banjar, Kecamatan Banjar, Kabupaten Pandeglang',
    landmark: '',
    mapsUrl: 'https://maps.app.goo.gl/z7VfRYdDfdaRhjpy6?g_st=ac',
  },
  {
    id: 'resepsi',
    title: 'Resepsi Pernikahan',
    date: 'Minggu, 06 Desember 2026',
    time: '09.00 – Selesai',
    venue: 'Kediaman Mempelai Wanita',
    address: 'Jl Raya Cibiuk, Kp Kadugedong, RT 2 RW 1, Desa Banjar, Kecamatan Banjar, Kabupaten Pandeglang',
    landmark: '',
    mapsUrl: 'https://maps.app.goo.gl/z7VfRYdDfdaRhjpy6?g_st=ac',
  },
];

const GALLERY_PHOTOS: GalleryItem[] = [
  {
    id: 'arch',
    src: '/images/gallery_batavia_arch_1795359203839.jpg',
    alt: 'Ahmad Puadi dan Miftakhul Kholifah berjalan di bawah lengkungan kayu Kota Tua Batavia',

  },
  {
    id: 'rings',
    src: '/images/gallery_songket_rings_1795359203127.jpg',
    alt: 'Sepasang cincin emas di atas kain songket merah marun Betawi dan bunga melati',

  },
  {
    id: 'veranda',
    src: '/images/gallery_pendopo_veranda_1795359203214.jpg',
    alt: 'Mempelai duduk berdampingan di beranda kayu jati Betawi bernuansa hangat',

  },
  {
    id: 'lantern',
    src: '/images/gallery_lantern_evening_1795359203193.jpg',
    alt: 'Potret malam hari mempelai di antara lentera kaca keemasan',

  },
];

const BANK_ACCOUNTS = [
  {
    id: 'bca',
    bank: 'Bank Central Asia (BCA)',
    number: '8881635135',
    rawNumber: '8881635135',
    holder: 'Ahmad Puadi',
  },
  {
    id: 'bri',
    bank: 'Bank Rakyat Indonesia (BRI)',
    number: '033701113424506',
    rawNumber: '033701113424506',
    holder: 'Miftakhul Kholifah',
  },
];

const INITIAL_WISHES: GuestWish[] = [
  {
    id: 'w1',
    name: 'Bang Yusuf & Mpok Ratna',
    attendance: 'Hadir',
    guests: 2,
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga rumah tangga Ahmad Puadi dan Miftakhul Kholifah selalu rukun, hangat, dan penuh berkah.',
  },
  {
    id: 'w2',
    name: 'Nadia Kusuma',
    attendance: 'Hadir',
    guests: 1,
    message:
      'Selamat menempuh hidup baru untuk kalian berdua. Tak sabar merayakan hari bahagia dengan nuansa Betawi yang anggun ini.',
  },
];

const STORAGE_KEY = 'betawi_wedding_rsvp_wishes_v1';

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export const MainInvitation: React.FC = () => {
  const [selectedVenue, setSelectedVenue] = useState<EventInfo | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP State
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<'Hadir' | 'Berhalangan'>('Hadir');
  const [wishText, setWishText] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [wishes, setWishes] = useState<GuestWish[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GuestWish[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_WISHES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage errors
    }
  }, [wishes]);

  // Fetch wishes already submitted via Google Sheets (GAS doGet) on mount
  useEffect(() => {
    const GAS_ENDPOINT =
      (import.meta as { env?: Record<string, string> }).env?.VITE_GAS_ENDPOINT || '';
    if (!GAS_ENDPOINT) return;
    fetch(GAS_ENDPOINT)
      .then((r) => r.json())
      .then((rows) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        setWishes((prev) => {
          const seen = new Set(prev.map((w) => w.id));
          const fromServer = rows
            .filter((r) => r && !seen.has(String(r.id)))
            .map(
              (r): GuestWish => ({
                id: String(r.id),
                name: String(r.name || 'Tamu'),
                attendance: String(r.attendance) === 'Berhalangan' ? 'Berhalangan' : 'Hadir',
                guests: Number(r.guestCount) || 0,
                message: String(r.message || ''),
              })
            );
          return fromServer.length > 0 ? [...prev, ...fromServer] : prev;
        });
      })
      .catch(() => {
        // Offline / endpoint down: keep local wishes
      });
  }, []);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyTextSafe(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedWish = wishText.trim();

    if (!trimmedName) {
      setFormError('Mohon tuliskan nama lengkap Anda terlebih dahulu.');
      return;
    }

    setFormError('');
    setRsvpSubmitting(true);
    const newWish: GuestWish = {
      id: `wish-${Date.now()}`,
      name: trimmedName,
      attendance,
      guests: attendance === 'Hadir' ? guestCount : 0,
      message:
        trimmedWish ||
        (attendance === 'Hadir'
          ? 'InsyaAllah hadir memeriahkan hari bahagia Abang & None.'
          : 'Turut berbahagia dan mengirimkan doa terbaik untuk kedua mempelai.'),
    };

    setWishes((prev) => [newWish, ...prev]);
    setGuestName('');
    setWishText('');
    setRsvpSubmitted(true);

    // Send to Google Sheets via Apps Script
    const GAS_ENDPOINT =
      (import.meta as { env?: Record<string, string> }).env?.VITE_GAS_ENDPOINT || '';
    if (GAS_ENDPOINT) {
      try {
        await fetch(GAS_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save',
            wish: {
              id: newWish.id,
              name: newWish.name,
              attendance: newWish.attendance,
              guestCount: newWish.guests,
              message: newWish.message,
              date: new Date().toISOString(),
            },
          }),
        });
      } catch {
        // no-cors: opaque response, data still writes server-side
      }
    }

    setRsvpSubmitting(false);
    window.setTimeout(() => setRsvpSubmitted(false), 4500);
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#FDFBF7] text-[#2A2A2A]">
      {/* Faint Batik Betawi Pucuk Rebung / Tumpal Pattern */}
      <BatikBetawiBackground />

      {/* Top Gigi Balang Border */}
      <header className="relative z-10 w-full">
        <GigiBalangBorder />
      </header>

      <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* 1. OPENING SECTION */}
        <section
          aria-labelledby="opening-heading"
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-cursive text-4xl text-[#800000] sm:text-5xl">
            Assalamualaikum Wr. Wb.
          </p>
          <h2
            id="opening-heading"
            className="mt-1 font-serif text-lg font-medium tracking-[0.14em] uppercase text-[#5A4F45] sm:text-xl"
          >
            Selamat Datang
          </h2>

          {/* Betawi Pantun in Cursive */}
          <div className="mt-8 space-y-1 font-cursive text-2xl leading-relaxed text-[#2A2A2A] sm:text-3xl">
            <p>Kicir-kicir si burung dara,</p>
            <p>Terbang tinggi di langit Jakarta.</p>
            <p>Hati gembira tiada terkira,</p>
            <p>Menyambut hadirin di hari bahagia.</p>
          </div>

          {/* Q.S. Ar-Rum: 21 */}
          <blockquote className="mx-auto mt-10 max-w-xl border-y border-[#D4AF37]/35 py-7">
            <p className="font-serif text-sm italic leading-relaxed text-[#3F3A35] sm:text-base">
              “Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu
              pasangan-pasangan dari jenismu sendiri, agar kamu cenderung dan merasa
              tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.
              Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi
              kaum yang berpikir.”
            </p>
            <footer className="mt-3 text-xs font-medium tracking-[0.16em] uppercase text-[#800000]">
              Q.S. Ar-Rum · Ayat 21
            </footer>
          </blockquote>
        </section>

        {/* ONDEL-ONDEL GOLD LINE-ART DIVIDER */}
        <OndelOndelDivider />

        {/* 2. THE COUPLE SECTION */}
        <section aria-labelledby="couple-heading" className="text-center">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#800000]">
            Mempelai Berbahagia
          </p>
          <h2
            id="couple-heading"
            className="mt-2 font-serif text-3xl font-semibold text-[#2A2A2A] text-balance sm:text-4xl"
          >
            Abang &amp; None
          </h2>

          <div className="mt-10 grid grid-cols-1 items-start gap-12 md:grid-cols-2 md:gap-10">
            {/* Abang (Groom) */}
            <article className="flex flex-col items-center">
              <span className="font-cursive text-3xl text-[#800000]">Abang</span>
              <div className="mt-3 p-1.5">
                <div className="h-72 w-56 overflow-hidden rounded-t-full rounded-b-xl border-[3px] border-[#D4AF37] bg-[#F4ECE1] shadow-sm sm:h-80 sm:w-64">
                  <HeritageImage
                    src="/images/abang_groom_portrait_1795359203789.jpg"
                    alt="Potret Ahmad Puadi dalam busana beskap Betawi marun"
                    fallbackLabel="Ahmad Puadi"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2A2A2A]">
                Ahmad Puadi
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#575049]">
                Putra ketiga dari
                <br />
                <span className="font-medium text-[#2A2A2A]">
                  Bapak Nurhadi &amp; Ating Suryati
                </span>
              </p>
            </article>

            {/* None (Bride) */}
            <article className="flex flex-col items-center">
              <span className="font-cursive text-3xl text-[#800000]">None</span>
              <div className="mt-3 p-1.5">
                <div className="h-72 w-56 overflow-hidden rounded-t-full rounded-b-xl border-[3px] border-[#D4AF37] bg-[#F4ECE1] shadow-sm sm:h-80 sm:w-64">
                  <HeritageImage
                    src="/images/none_bride_portrait_1795359202949.jpg"
                    alt="Potret Miftakhul Kholifah mengenakan kebaya encim dan kembang goyang Betawi"
                    fallbackLabel="Miftakhul Kholifah"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2A2A2A]">
                Miftakhul Kholifah
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#575049]">
                Putri pertama dari
                <br />
                <span className="font-medium text-[#2A2A2A]">
                  Bapak Kholidi Saputra (Bang Jabing) &amp; Maesaroh
                </span>
              </p>
            </article>
          </div>
        </section>

        <OndelOndelDivider />

        {/* 3. EVENT DETAILS SECTION */}
        <section aria-labelledby="events-heading" className="text-center">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#800000]">
            Waktu &amp; Tempat
          </p>
          <h2
            id="events-heading"
            className="mt-2 font-serif text-3xl font-semibold text-[#2A2A2A] text-balance sm:text-4xl"
          >
            Rangkaian Acara
          </h2>

          <GigiBalangDivider className="mt-6" />

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {EVENTS.map((ev) => (
              <article
                key={ev.id}
                className="flex flex-col items-center justify-between rounded-3xl border border-[#D4AF37]/35 bg-white/80 p-7 text-center shadow-[0_12px_36px_-18px_rgba(128,0,0,0.14)] sm:p-9"
              >
                <div className="w-full">
                  <h3 className="font-serif text-2xl font-semibold text-[#800000]">
                    {ev.title}
                  </h3>

                  <GigiBalangDivider className="my-4 opacity-80" />

                  <div className="space-y-3 text-sm text-[#3E3934]">
                    <p className="flex items-center justify-center gap-2 font-medium">
                      <Calendar className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                      <span>{ev.date}</span>
                    </p>
                    <p className="flex items-center justify-center gap-2 font-medium tabular-nums">
                      <Clock className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                      <span>{ev.time}</span>
                    </p>
                    <div className="pt-2">
                      <p className="font-serif text-lg font-medium text-[#2A2A2A]">
                        {ev.venue}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#5C544B] sm:text-sm">
                        {ev.address}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedVenue(ev)}
                  className="mt-7 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D4AF37]/60 bg-[#800000] px-6 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#F5D77F] transition-colors duration-200 hover:bg-[#660000] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <MapPin className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>Lihat Lokasi</span>
                </button>
              </article>
            ))}
          </div>
        </section>

        <OndelOndelDivider />

        {/* 4. GALLERY SECTION (4 Photos with Grayscale Hover) */}
        <section aria-labelledby="gallery-heading" className="text-center">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#800000]">
            Potret Kebahagiaan
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-serif text-3xl font-semibold text-[#2A2A2A] text-balance sm:text-4xl"
          >
            Galeri Kenangan
          </h2>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY_PHOTOS.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-white/60 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#800000] focus-visible:outline-none cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE8DC]">
                  <HeritageImage
                    src={photo.src}
                    alt={photo.alt}
                    fallbackLabel={photo.alt}
                    className="h-full w-full object-cover grayscale transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0 group-focus-visible:grayscale-0"
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        <OndelOndelDivider />

        {/* 5. RSVP & GIFT SECTION */}
        <section
          aria-labelledby="rsvp-heading"
          className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12"
        >
          {/* RSVP Form (Minimalist Underline Inputs) */}
          <div className="lg:col-span-7">
            <div className="text-center lg:text-left">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#800000]">
                Buku Tamu
              </p>
              <h2
                id="rsvp-heading"
                className="mt-2 font-serif text-3xl font-semibold text-[#2A2A2A] sm:text-4xl"
              >
                Konfirmasi Kehadiran
              </h2>
              <p className="mt-2 text-sm text-[#5C544B]">
                Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kehormatan bagi kami.
              </p>
            </div>

            <form onSubmit={handleRsvpSubmit} className="mt-8 space-y-6" noValidate>
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-[#5C544B]"
                >
                  Nama Lengkap
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Contoh: Abang Fauzan Ramadhan"
                  className="mt-1.5 w-full border-b-2 border-[#D4AF37]/45 bg-transparent py-2.5 text-sm text-[#2A2A2A] placeholder:text-[#9A9188] focus:border-[#800000] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <span className="block text-xs font-medium tracking-[0.14em] uppercase text-[#5C544B]">
                    Konfirmasi Kehadiran
                  </span>
                  <div className="mt-2 flex gap-2">
                    {(['Hadir', 'Berhalangan'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setAttendance(option)}
                        className={`min-h-[44px] flex-1 cursor-pointer rounded-full px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors focus-visible:ring-2 focus-visible:ring-[#800000] focus-visible:outline-none whitespace-nowrap ${
                          attendance === option
                            ? 'bg-[#800000] text-[#F5D77F]'
                            : 'border border-[#D4AF37]/45 bg-white/70 text-[#2A2A2A] hover:border-[#800000]/50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-[#5C544B]"
                  >
                    Jumlah Tamu
                  </label>
                  <select
                    id="rsvp-guests"
                    value={guestCount}
                    disabled={attendance === 'Berhalangan'}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="mt-1.5 min-h-[44px] w-full border-b-2 border-[#D4AF37]/45 bg-transparent py-2.5 text-sm text-[#2A2A2A] tabular-nums focus:border-[#800000] focus:outline-none disabled:opacity-45 transition-colors"
                  >
                    <option value={1}>1 Orang</option>
                    <option value={2}>2 Orang</option>
                    <option value={3}>3 Orang</option>
                    <option value={4}>4 Orang</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsvp-wish"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-[#5C544B]"
                >
                  Ucapan &amp; Doa Restu
                </label>
                <textarea
                  id="rsvp-wish"
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Tuliskan doa dan pesan hangat untuk Ahmad Puadi & Miftakhul Kholifah..."
                  className="mt-1.5 w-full resize-none border-b-2 border-[#D4AF37]/45 bg-transparent py-2.5 text-sm text-[#2A2A2A] placeholder:text-[#9A9188] focus:border-[#800000] focus:outline-none transition-colors"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#800000]">
                  {formError}
                </p>
              )}

              {rsvpSubmitted && (
                <p
                  role="status"
                  className="flex items-center gap-2 text-xs font-medium text-[#2A5C3B]"
                >
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Terima kasih, konfirmasi dan doa Anda telah tercatat.</span>
                </p>
              )}

              <button
                type="submit"
                disabled={rsvpSubmitting}
                className={`inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#800000] px-7 py-3 text-xs font-medium tracking-[0.16em] uppercase text-[#F5D77F] shadow-sm transition-all duration-200 hover:bg-[#660000] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.98] sm:w-auto whitespace-nowrap shrink-0 ${
                  rsvpSubmitting ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                {rsvpSubmitting ? (
                  <svg
                    className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <Send className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                )}
                <span>{rsvpSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi'}</span>
              </button>
            </form>

            {/* Recent Guest Wishes (Clean unboxed editorial feed) */}
            <div className="mt-10 border-t border-[#D4AF37]/30 pt-7">
              <h3 className="font-serif text-lg font-medium text-[#2A2A2A]">
                Doa &amp; Ucapan Tamu ({wishes.length})
              </h3>
              <ul className="mt-4 max-h-72 space-y-5 overflow-y-auto pr-2">
                {wishes.map((w) => (
                  <li
                    key={w.id}
                    className="border-b border-[#D4AF37]/20 pb-4 last:border-b-0"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C544B]">
                      <span className="font-serif text-sm font-semibold text-[#2A2A2A]">
                        {w.name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#800000] font-medium">
                        {w.attendance}
                        {w.attendance === 'Hadir' && w.guests > 0 ? ` (${w.guests} tamu)` : ''}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#3E3934]">
                      {w.message}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 6. GIFT (Tanda Kasih) Section */}
          <div className="lg:col-span-5">
            <div className="text-center lg:text-left">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#800000]">
                Tanda Kasih
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2A2A2A] sm:text-4xl">
                Hadiah Pernikahan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5C544B]">
                Doa restu Anda adalah karunia terindah. Bagi kerabat yang ingin
                mengirimkan tanda kasih, dapat melalui rekening berikut:
              </p>
            </div>

            <div className="mt-8 space-y-5">
              {BANK_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-br from-white/95 to-[#F8F2E8] p-6 shadow-[0_10px_30px_-16px_rgba(128,0,0,0.12)]"
                  >
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#800000]">
                      {acc.bank}
                    </p>
                    <p className="mt-3 font-serif text-2xl font-semibold tracking-wider text-[#2A2A2A] tabular-nums">
                      {acc.number}
                    </p>
                    <p className="mt-1 text-sm text-[#5C544B]">
                      a.n. <span className="font-medium text-[#2A2A2A]">{acc.holder}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => handleCopy(acc.id, acc.rawNumber)}
                      className={`mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-[#800000] focus-visible:outline-none whitespace-nowrap shrink-0 ${
                        isCopied
                          ? 'bg-[#2A5C3B] text-white'
                          : 'border border-[#D4AF37]/60 bg-[#800000]/8 text-[#800000] hover:bg-[#800000] hover:text-[#F5D77F]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Salin Rekening</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <OndelOndelDivider />

        {/* 7. FOOTER */}
        <footer className="pb-6 pt-2 text-center">
          <p className="font-cursive text-4xl text-[#800000] sm:text-5xl">
            Terima Kasih &amp; Hatur Nuhun
          </p>
          <p className="mt-3 font-serif text-lg font-medium tracking-wide text-[#2A2A2A]">
            Ahmad Puadi &amp; Miftakhul Kholifah
          </p>
          <p className="mt-1.5 text-xs tracking-[0.2em] uppercase text-[#5C544B]">
            06 Desember 2026 · Keluarga Besar Betawi
          </p>
        </footer>
      </div>

      {/* Bottom Gigi Balang Border */}
      <div className="relative z-10 w-full">
        <GigiBalangBorder flip />
      </div>

      {/* Venue Details Modal */}
      <AnimatePresence>
        {selectedVenue && (
          <motion.div
            key="venue-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1815]/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedVenue(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="venue-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#D4AF37]/50 bg-[#FDFBF7] p-6 text-[#2A2A2A] shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#800000]">
                    {selectedVenue.title}
                  </p>
                  <h3
                    id="venue-modal-title"
                    className="mt-1 font-serif text-2xl font-semibold text-[#2A2A2A]"
                  >
                    {selectedVenue.venue}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVenue(null)}
                  aria-label="Tutup informasi lokasi"
                  className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#5C544B] transition-colors hover:bg-[#800000]/10 hover:text-[#800000] focus-visible:ring-2 focus-visible:ring-[#800000] focus-visible:outline-none"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <GigiBalangDivider className="my-4" />

              <div className="space-y-3 text-sm leading-relaxed text-[#3E3934]">
                <p className="font-medium text-[#2A2A2A]">{selectedVenue.address}</p>
                <p className="text-xs text-[#5C544B]">{selectedVenue.landmark}</p>
                <p className="text-xs font-medium text-[#800000] tabular-nums">
                  {selectedVenue.date} · {selectedVenue.time}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopy(`addr-${selectedVenue.id}`, selectedVenue.address)}
                  className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D4AF37]/60 bg-white px-4 py-2.5 text-xs font-medium tracking-wider uppercase text-[#800000] transition-colors hover:bg-[#800000]/5 focus-visible:ring-2 focus-visible:ring-[#800000] focus-visible:outline-none whitespace-nowrap"
                >
                  {copiedId === `addr-${selectedVenue.id}` ? (
                    <>
                      <Check className="h-4 w-4 text-[#2A5C3B]" aria-hidden="true" />
                      <span className="text-[#2A5C3B]">Alamat Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Salin Alamat</span>
                    </>
                  )}
                </button>

                <a
                  href={selectedVenue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#800000] px-4 py-2.5 text-xs font-medium tracking-wider uppercase text-[#F5D77F] transition-colors hover:bg-[#660000] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none whitespace-nowrap"
                >
                  <span>Buka Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            key="gallery-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1815]/80 p-4 backdrop-blur-sm"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedPhoto.alt}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#D4AF37] bg-[#FDFBF7] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Tutup foto galeri"
                className="absolute right-3 top-3 z-10 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-[#FDFBF7]/90 text-[#2A2A2A] shadow-md transition-colors hover:bg-[#800000] hover:text-[#F5D77F] focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="aspect-[4/3] w-full bg-[#EFE8DC]">
                <HeritageImage
                  src={selectedPhoto.src}
                  alt={selectedPhoto.alt}
                  fallbackLabel={selectedPhoto.alt}
                  className="h-full w-full object-cover"
                />
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
