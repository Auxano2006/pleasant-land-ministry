"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";

// --- EASY TO EDIT CONTENT ---
const MINISTRY_INFO = {
  name: "Pleasant Land Ministry",
  tagline:
    "A joyful family of faith, real worship, and warm fellowship—gathering twice a month to celebrate God and do life together.",
  location: "Abuja, Nigeria", // Swap with exact street address when ready
  phone: "+234 800 000 0000", // Swap with ministry phone/WhatsApp
  heroVideo: "/videos/hero.mp4", // Place your video in public/videos/hero.mp4
  services: [
    { label: "1st Friday of Every Month", time: "6:00 PM" },
    { label: "3rd Friday of Every Month", time: "6:00 PM" },
  ],
};

const MINISTRIES = [
  {
    name: "Worship & Music",
    description:
      "Singers and instrumentalists leading vibrant, heartfelt praise that lifts the whole room.",
    image: "/images/gallery-1.jpeg",
    tag: "Praise & Worship",
    accent: "bg-[#D96B43]",
  },
  {
    name: "The Word & Teaching",
    description:
      "Honest, scripture-rooted teachings that actually apply to your week, work, and family.",
    image: "/images/gallery-3.jpeg",
    tag: "Teaching",
    accent: "bg-[#1D3557]",
  },
  {
    name: "Prayer & Intercession",
    description:
      "A safe space where we stand together in faith for families, breakthroughs, and our city.",
    image: "/images/gallery-4.jpeg",
    tag: "Intercession",
    accent: "bg-[#3B6E5C]",
  },
  {
    name: "Family & Fellowship",
    description:
      "Celebrating life's sweetest milestones together—from weddings to everyday laughter.",
    image: "/images/gallery-2.jpg",
    tag: "Community",
    accent: "bg-[#C59B27]",
  },
];

// Slight organic tilt angles for the Polaroid gallery feel
const GALLERY_PHOTOS = [
  {
    src: "/images/gallery-5.jpg",
    alt: "Pleasant Land Ministry congregation group photo",
    caption: "Our Church Family",
    tilt: "-rotate-2",
  },
  {
    src: "/images/gallery-1.jpeg",
    alt: "Worship leader singing during ministration",
    caption: "Heartfelt Worship",
    tilt: "rotate-1",
  },
  {
    src: "/images/gallery-3.jpeg",
    alt: "Pastor preaching on stage",
    caption: "The Word Alive",
    tilt: "-rotate-1",
  },
  {
    src: "/images/gallery-4.jpeg",
    alt: "Congregation praying in deep worship",
    caption: "Moments of Prayer",
    tilt: "rotate-2",
  },
  {
    src: "/images/gallery-2.jpg",
    alt: "Pastor officiating a joyful outdoor wedding ceremony",
    caption: "Celebrating Milestones",
    tilt: "-rotate-1",
  },
  {
    src: "/images/gallery-6.jpg",
    alt: "Pleasant Land Ministry members smiling together",
    caption: "Joyful Fellowship",
    tilt: "rotate-2",
  },
];

const FIRST_TIMER_TABS = [
  {
    id: "expect",
    title: "What to Expect",
    body: "Expect a warm welcome at the door, lively heartfelt worship, an encouraging message from the Word, and real people genuinely glad to see you.",
  },
  {
    id: "wear",
    title: "What to Wear",
    body: "Come exactly as you are! Some folks wear traditional attire, others wear smart casual or jeans and a tee—just wear whatever makes you comfortable.",
  },
  {
    id: "duration",
    title: "How Long It Lasts",
    body: "We start right at 6:00 PM on the 1st and 3rd Fridays of each month. Stick around a few minutes afterward to say hello and grab a handshake.",
  },
];

const INITIAL_PRAYERS = [
  {
    id: 1,
    name: "Grace A.",
    text: "Praying for peace, good health, and joyful breakthroughs for every family in our ministry this season.",
    amens: 14,
    prayed: false,
  },
  {
    id: 2,
    name: "Tunde O.",
    text: "Believing God for open doors and wisdom in my career and studies.",
    amens: 9,
    prayed: false,
  },
  {
    id: 3,
    name: "Amaka N.",
    text: "Grateful for the love and warmth at our last Friday gathering—praying we grow even closer as a family.",
    amens: 18,
    prayed: false,
  },
];

// Helper: find the exact next 1st or 3rd Friday at 6:00 PM
function getNextService(): { label: string; date: Date; formatted: string; gcalUrl: string } {
  const now = new Date();
  const findFridays = (year: number, month: number) => {
    const fridays: Date[] = [];
    const d = new Date(year, month, 1);
    while (d.getMonth() === month) {
      if (d.getDay() === 5) fridays.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return [
      { label: "1st Friday Service", date: fridays[0] },
      { label: "3rd Friday Service", date: fridays[2] },
    ].filter((item) => item.date !== undefined);
  };

  const candidates = [
    ...findFridays(now.getFullYear(), now.getMonth()),
    ...findFridays(now.getFullYear(), now.getMonth() + 1),
  ];

  const upcoming =
    candidates.find((c) => {
      const serviceEnd = new Date(c.date);
      serviceEnd.setHours(21, 0, 0, 0);
      return serviceEnd >= now;
    }) || candidates[0];

  const startDate = new Date(upcoming.date);
  startDate.setHours(18, 0, 0, 0);

  const endDate = new Date(upcoming.date);
  endDate.setHours(20, 30, 0, 0);

  const toGCal = (dt: Date) =>
    dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `${MINISTRY_INFO.name} - ${upcoming.label}`
  )}&dates=${toGCal(startDate)}/${toGCal(endDate)}&details=${encodeURIComponent(
    "Join us for worship, teaching, and joyful fellowship!"
  )}&location=${encodeURIComponent(MINISTRY_INFO.location)}`;

  const formatted = startDate.toLocaleDateString("en-NG", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return { label: upcoming.label, date: startDate, formatted, gcalUrl };
}

export default function PleasantLandMinistryPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("expect");
  const [formSent, setFormSent] = useState(false);

  // Interactive Prayer Wall State
  const [prayers, setPrayers] = useState(INITIAL_PRAYERS);
  const [newPrayerName, setNewPrayerName] = useState("");
  const [newPrayerText, setNewPrayerText] = useState("");

  const nextService = useMemo(() => getNextService(), []);

  // Live Countdown State
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    mins: 0,
    secs: 0,
  });

  useEffect(() => {
    const updateTimer = () => {
      const diff = nextService.date.getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [nextService.date]);

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleAmen = (id: number) => {
    setPrayers((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              prayed: !p.prayed,
              amens: p.prayed ? p.amens - 1 : p.amens + 1,
            }
          : p
      )
    );
  };

  const handleAddPrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrayerText.trim()) return;
    const item = {
      id: Date.now(),
      name: newPrayerName.trim() || "Anonymous Friend",
      text: newPrayerText.trim(),
      amens: 1,
      prayed: true,
    };
    setPrayers([item, ...prayers]);
    setNewPrayerName("");
    setNewPrayerText("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSent(true);
    setTimeout(() => setFormSent(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1D3557] font-sans selection:bg-[#C59B27]/30 selection:text-[#1D3557] overflow-x-hidden">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#1D3557]/10">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
          <a
            href="#"
            className="flex items-center gap-3 font-bold text-lg sm:text-xl tracking-tight text-[#1D3557]"
          >
            <span className="w-9 h-9 rounded-full bg-[#1D3557] text-[#E8C868] border-2 border-[#C59B27] flex items-center justify-center font-serif text-lg shadow-sm">
              P
            </span>
            <span>{MINISTRY_INFO.name}</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#1D3557]/80">
            <a href="#gallery" className="hover:text-[#D96B43] transition">
              Gallery
            </a>
            <a href="#prayer-wall" className="hover:text-[#D96B43] transition">
              Prayer Wall
            </a>
            <a href="#ministries" className="hover:text-[#D96B43] transition">
              Ministries
            </a>
            <a href="#sermons" className="hover:text-[#D96B43] transition">
              Sermons
            </a>
          </nav>

          <a
            href="#visit"
            className="px-5 py-2.5 rounded-full text-sm font-bold bg-[#D96B43] text-white hover:bg-[#c25b36] transition shadow-sm"
          >
            Plan a Visit
          </a>
        </div>
      </header>

      {/* HERO SECTION (WARM, JOYFUL & ALIVE) */}
      <section className="relative overflow-hidden bg-[#1D3557] text-[#FDFBF7]">
        {/* Soft warm sunburst & subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#E8C868 1.2px, transparent 1.2px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute -top-28 -right-28 w-[460px] h-[460px] rounded-full bg-[#C59B27]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#D96B43]/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-5 py-14 md:py-20 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#C59B27] text-[#1D3557] shadow-sm">
              Welcome Home • {MINISTRY_INFO.location}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold leading-[1.08] tracking-tight text-white">
              Faith, Laughter &{" "}
              <span className="italic text-[#F3D27A]">True Family</span>
            </h1>

            <p className="text-lg text-[#FDFBF7]/85 leading-relaxed max-w-2xl">
              {MINISTRY_INFO.tagline}
            </p>

            {/* Live Countdown Box */}
            <div className="rounded-2xl bg-[#FDFBF7]/[0.08] border border-[#FDFBF7]/20 p-5 max-w-xl backdrop-blur-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F3D27A]">
                  Next Gathering • {nextService.formatted} at 6:00 PM
                </p>
                <a
                  href={nextService.gcalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold underline text-white hover:text-[#F3D27A] transition"
                >
                  + Save to Calendar
                </a>
              </div>
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { val: timeLeft.days, label: "Days" },
                  { val: timeLeft.hours, label: "Hours" },
                  { val: timeLeft.mins, label: "Mins" },
                  { val: timeLeft.secs, label: "Secs" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-[#162944]/90 border border-[#C59B27]/30 py-2.5 px-1"
                  >
                    <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                      {String(unit.val).padStart(2, "0")}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-[#F3D27A]/90 font-semibold">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#visit"
                className="px-7 py-3.5 rounded-full font-bold bg-[#D96B43] text-white hover:bg-[#c25b36] transition shadow-lg"
              >
                Join Our Next Friday
              </a>
              <a
                href="#prayer-wall"
                className="px-7 py-3.5 rounded-full font-bold bg-transparent border-2 border-[#FDFBF7]/35 text-white hover:bg-white/10 transition"
              >
                Visit the Prayer Wall
              </a>
            </div>
          </div>

          {/* Right Vertical Video Spotlight */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative p-2.5 rounded-[2.25rem] bg-[#FDFBF7] shadow-2xl rotate-1 hover:rotate-0 transition duration-500">
              <div className="relative w-[290px] sm:w-[320px] aspect-[9/16] rounded-[1.75rem] overflow-hidden bg-slate-900">
                {videoError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#162944]">
                    <p className="font-bold text-white text-sm">
                      Video not found at{" "}
                      <code className="bg-white/10 px-1.5 py-0.5 rounded text-[#F3D27A]">
                        {MINISTRY_INFO.heroVideo}
                      </code>
                    </p>
                    <p className="text-xs text-[#FDFBF7]/75 leading-relaxed">
                      Place your clip in{" "}
                      <strong className="text-white">public/videos/hero.mp4</strong>{" "}
                      and restart <code className="text-[#F3D27A]">npm run dev</code>.
                    </p>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      src={MINISTRY_INFO.heroVideo}
                      poster="/images/gallery-5.jpg"
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      onError={() => setVideoError(true)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D3557]/80 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#C59B27] text-[#1D3557]">
                        Worship Highlights
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Pause video" : "Play video"}
                          className="w-9 h-9 rounded-full bg-[#1D3557]/85 border border-white/25 text-white hover:bg-[#1D3557] flex items-center justify-center transition"
                        >
                          {isPlaying ? (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={toggleSound}
                          className="px-3 h-9 rounded-full text-xs font-bold bg-[#1D3557]/85 border border-white/25 text-white hover:bg-[#1D3557] transition"
                        >
                          {isMuted ? "Unmute" : "Mute"}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JOYFUL RIBBON BANNER */}
      <div className="bg-[#C59B27] text-[#1D3557] py-3 border-y border-[#1D3557]/15">
        <div className="max-w-7xl mx-auto px-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 text-xs sm:text-sm font-bold uppercase tracking-wider">
          <span>1st Friday • 6:00 PM</span>
          <span>•</span>
          <span>3rd Friday • 6:00 PM</span>
          <span>•</span>
          <span>Abuja, Nigeria</span>
          <span>•</span>
          <span>All Are Welcome</span>
        </div>
      </div>

      {/* INTERACTIVE "NEW HERE?" TABS */}
      <section className="py-16 max-w-5xl mx-auto px-5">
        <div className="rounded-3xl bg-white border border-[#1D3557]/10 shadow-sm p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B43]">
                First Time Visiting?
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D3557] mt-1">
                Good Things to Know
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {FIRST_TIMER_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    activeTab === t.id
                      ? "bg-[#1D3557] text-white shadow-sm"
                      : "bg-[#FDFBF7] text-[#1D3557]/75 border border-[#1D3557]/15 hover:border-[#D96B43]"
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FDFBF7] border border-[#C59B27]/30 p-6 text-[#1D3557]/85 leading-relaxed text-base">
            {FIRST_TIMER_TABS.find((t) => t.id === activeTab)?.body}
          </div>
        </div>
      </section>

      {/* POLAROID PHOTO GALLERY */}
      <section id="gallery" className="py-20 bg-[#F4EFE6] border-y border-[#1D3557]/10">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#3B6E5C]">
              Real Moments
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mt-2 text-[#1D3557]">
              Life Inside Our Family
            </h2>
            <p className="text-[#1D3557]/75 mt-2 text-sm">
              Hover to straighten, tap any photo to view full size.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxImg(photo.src)}
                className={`group bg-white p-3.5 pb-6 rounded-sm shadow-md hover:shadow-xl transition duration-300 text-left transform ${photo.tilt} hover:rotate-0 hover:-translate-y-1 border border-[#1D3557]/5`}
              >
                <div className="overflow-hidden aspect-[4/3] bg-slate-100">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                  />
                </div>
                <p className="font-serif italic text-lg text-[#1D3557] mt-4 text-center">
                  {photo.caption}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[100] bg-[#1D3557]/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            className="absolute top-5 right-5 px-5 py-2 rounded-full bg-white text-[#1D3557] text-sm font-bold hover:bg-[#F3D27A] transition"
            onClick={() => setLightboxImg(null)}
          >
            Close
          </button>
          <img
            src={lightboxImg}
            alt="Full size ministry photo"
            className="max-w-full max-h-[85vh] rounded-lg shadow-2xl border-4 border-white object-contain"
          />
        </div>
      )}

      {/* INTERACTIVE COMMUNITY PRAYER WALL */}
      <section id="prayer-wall" className="py-20 max-w-7xl mx-auto px-5">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Form */}
          <div className="lg:col-span-5 rounded-3xl bg-[#1D3557] text-white p-8 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3D27A]">
              Prayer Wall
            </span>
            <h2 className="text-3xl font-serif font-bold mt-2">
              Leave a Prayer or Praise Note
            </h2>
            <p className="text-[#FDFBF7]/80 text-sm mt-2 mb-6 leading-relaxed">
              Share something we can stand with you in prayer for, or tap{" "}
              <strong>“Praying”</strong> on a note to encourage someone today.
            </p>

            <form onSubmit={handleAddPrayer} className="space-y-4">
              <input
                type="text"
                value={newPrayerName}
                onChange={(e) => setNewPrayerName(e.target.value)}
                placeholder="Your first name (optional)"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#F3D27A]"
              />
              <textarea
                required
                rows={3}
                value={newPrayerText}
                onChange={(e) => setNewPrayerText(e.target.value)}
                placeholder="Write a prayer request or thankfulness note..."
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#F3D27A]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold bg-[#C59B27] text-[#1D3557] hover:bg-[#d6ac37] transition"
              >
                Post to Wall
              </button>
            </form>
          </div>

          {/* Right Live Notes */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
            {prayers.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-white p-6 border border-[#1D3557]/10 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-sm leading-relaxed text-[#1D3557]/85">
                    “{p.text}”
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#1D3557]/10">
                  <span className="text-xs font-bold text-[#1D3557]">
                    — {p.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAmen(p.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                      p.prayed
                        ? "bg-[#3B6E5C] text-white"
                        : "bg-[#FDFBF7] text-[#1D3557] border border-[#1D3557]/20 hover:border-[#3B6E5C]"
                    }`}
                  >
                    {p.prayed ? "Prayed" : "Praying"} • {p.amens}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MINISTRIES GRID */}
      <section
        id="ministries"
        className="py-20 bg-[#FDFBF7] border-t border-[#1D3557]/10"
      >
        <div className="max-w-7xl mx-auto px-5">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B43]">
              Get Involved
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mt-2 text-[#1D3557]">
              A Place for Everyone
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MINISTRIES.map((m) => (
              <div
                key={m.name}
                className="group rounded-2xl overflow-hidden bg-white border border-[#1D3557]/10 shadow-sm hover:shadow-md transition"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={m.image}
                    alt={m.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                  />
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold text-white shadow ${m.accent}`}
                  >
                    {m.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-[#1D3557]">{m.name}</h3>
                  <p className="text-sm text-[#1D3557]/75 mt-2 leading-relaxed">
                    {m.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERMONS, EVENTS & GIVING (CLEAN PENDING CARDS) */}
      <section id="sermons" className="py-16 max-w-7xl mx-auto px-5">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl p-7 bg-[#1D3557] text-white">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#F3D27A]">
              Coming Soon
            </span>
            <h3 className="text-xl font-serif font-bold mt-2">
              Sermons & Replays
            </h3>
            <p className="text-sm text-white/80 mt-2 leading-relaxed">
              Video sermons and audio messages from our 1st & 3rd Friday
              gatherings are launching soon.
            </p>
          </div>

          <div className="rounded-2xl p-7 bg-[#3B6E5C] text-white">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#E8F5EF]">
              Pending
            </span>
            <h3 className="text-xl font-serif font-bold mt-2">
              Upcoming Events
            </h3>
            <p className="text-sm text-white/85 mt-2 leading-relaxed">
              Special programs and hangouts will appear here shortly. See you
              this coming Friday at 6:00 PM!
            </p>
          </div>

          <div className="rounded-2xl p-7 bg-[#D96B43] text-white">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE8DE]">
              Pending
            </span>
            <h3 className="text-xl font-serif font-bold mt-2">
              Online Giving
            </h3>
            <p className="text-sm text-white/90 mt-2 leading-relaxed">
              Official giving and bank transfer details are being finalized and
              will be posted here soon.
            </p>
          </div>
        </div>
      </section>

      {/* PLAN A VISIT */}
      <section
        id="visit"
        className="py-20 bg-[#F4EFE6] border-t border-[#1D3557]/10"
      >
        <div className="max-w-4xl mx-auto px-5">
          <div className="rounded-3xl bg-white p-8 md:p-12 shadow-sm border border-[#1D3557]/10">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B43]">
                We’d Love to Meet You
              </span>
              <h2 className="text-3xl font-serif font-bold mt-2 text-[#1D3557]">
                Plan a Visit or Say Hello
              </h2>
              <p className="text-[#1D3557]/70 text-sm mt-2">
                {MINISTRY_INFO.location} • 1st & 3rd Fridays at 6:00 PM
              </p>
            </div>

            {formSent ? (
              <div className="p-6 rounded-2xl bg-[#3B6E5C]/10 border border-[#3B6E5C]/30 text-[#1D3557] text-center font-bold">
                Thank you! We received your note and can’t wait to welcome you
                this coming Friday.
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    type="text"
                    placeholder="Your Full Name"
                    className="w-full rounded-xl border border-[#1D3557]/20 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone / WhatsApp Number"
                    className="w-full rounded-xl border border-[#1D3557]/20 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
                  />
                </div>
                <textarea
                  rows={4}
                  placeholder="Let us know which Friday you're visiting or share a question..."
                  className="w-full rounded-xl border border-[#1D3557]/20 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D96B43]"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-bold bg-[#1D3557] text-white hover:bg-[#162944] transition shadow-sm"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1D3557] text-[#FDFBF7]/75 py-10 text-center text-sm border-t-4 border-[#C59B27]">
        <p className="font-serif font-bold text-white text-xl">
          {MINISTRY_INFO.name}
        </p>
        <p className="mt-1">
          1st & 3rd Fridays at 6:00 PM • {MINISTRY_INFO.location}
        </p>
        <p className="mt-4 text-xs text-[#FDFBF7]/50">
          © {new Date().getFullYear()} {MINISTRY_INFO.name}. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}