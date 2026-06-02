import { useState, useMemo, useRef, useEffect } from "react";

// Grayscale Unsplash imagery (desaturated server-side + CSS for strict monochrome)
const ux = (id, w = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70&sat=-100`;

const IMG = {
  heroBg: ux("1585747860715-2ba37e788b70", 1600), // dark barbershop interior
  about: ux("1599351431202-1e0f0137899a", 900),    // clipper fade close-up
};

const BARBERS = [
  { id: "DK",   name: "DK",   img: ux("1519085360753-af0119f7cbe7", 500), services: [{ label: "Full Services", price: 100000 }] },
  { id: "KAY",  name: "KAY",  img: ux("1507003211169-0a1dd7228f2d", 500), services: [{ label: "Only Cut", price: 70000 }, { label: "Full Services", price: 90000 }] },
  { id: "UYA",  name: "UYA",  img: ux("1500648767791-00dcc994a43e", 500), services: [{ label: "Full Services", price: 70000 }] },
  { id: "ALDI", name: "ALDI", img: ux("1506794778202-cad84cf45f1d", 500), services: [{ label: "Full Services", price: 70000 }] },
  { id: "RAN",  name: "RAN",  img: ux("1463453091185-61582044d556", 500), services: [{ label: "Full Services", price: 100000 }] },
  { id: "AFAN", name: "AFAN", img: ux("1521119989659-a83eee488004", 500), services: [{ label: "Full Services", price: 100000 }] },
];

const TIME_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

const WA_NUMBER = "62xxxxxxxxxx";

const MAPS_URL = "https://maps.app.goo.gl/XTxdZXY8u41ULo7k9";

const formatIDR = (n) =>
  "Rp " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export default function App() {
  const [navOpen, setNavOpen] = useState(false);

  const [form, setForm] = useState({
    nama: "",
    wa: "",
    barber: "DK",
    layanan: "",
    tanggal: "",
    jam: "09:00",
  });

  const currentBarber = useMemo(
    () => BARBERS.find((b) => b.id === form.barber) ?? BARBERS[0],
    [form.barber]
  );

  const layananOptions = useMemo(
    () => currentBarber.services.map((s) => `${s.label} - ${formatIDR(s.price)}`),
    [currentBarber]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "barber") {
        const nextBarber = BARBERS.find((b) => b.id === value) ?? BARBERS[0];
        next.layanan = `${nextBarber.services[0].label} - ${formatIDR(nextBarber.services[0].price)}`;
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const layanan =
      form.layanan ||
      `${currentBarber.services[0].label} - ${formatIDR(currentBarber.services[0].price)}`;
    const message = `Halo Kak, saya ${form.nama} ingin booking dengan barber ${form.barber}, layanan ${layanan}, pada ${form.tanggal} jam ${form.jam}. No WA saya: ${form.wa}`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setNavOpen(false);
  };

  return (
    <div className="font-body bg-black text-white antialiased selection:bg-white selection:text-black">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap');
        html { scroll-behavior: smooth; }
        body { font-family: 'Inter', sans-serif; background: #000; }
        .font-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.02em; }
        .font-body { font-family: 'Inter', sans-serif; }
        .gold { color: #c9a96e; }
        .gold-border { border-color: #c9a96e; }
        .hairline { background: linear-gradient(90deg, transparent, #c9a96e 50%, transparent); }
        .vstripe { background-image: repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 24px); }

        /* Hero cinematic entrance */
        @keyframes rise {
          0%   { opacity: 0; transform: translateY(60px); clip-path: inset(0 0 100% 0); }
          60%  { opacity: 1; }
          100% { opacity: 1; transform: translateY(0); clip-path: inset(0 0 0 0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes drawX {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes goldPulse {
          0%, 100% { opacity: 0.6; }
          50%      { opacity: 1; }
        }
        @keyframes scrollDot {
          0%   { transform: translateY(-100%); opacity: 0; }
          30%  { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }

        .anim-rise   { opacity: 0; animation: rise 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-fade   { opacity: 0; animation: fadeIn 0.9s ease-out forwards; }
        .anim-drawx  { transform: scaleX(0); transform-origin: center; animation: drawX 0.9s cubic-bezier(0.65, 0, 0.35, 1) forwards; }
        .anim-pulse  { animation: goldPulse 2.4s ease-in-out infinite; }
        .scroll-cue::after {
          content: ''; position: absolute; left: 50%; top: 0; width: 1px; height: 8px;
          background: #c9a96e; animation: scrollDot 1.8s ease-in-out infinite;
        }

        /* Reveal on scroll */
        .reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1); will-change: opacity, transform; }
        .reveal.in-view { opacity: 1; transform: translateY(0); }

        /* Hover micro-interactions */
        .nav-link { position: relative; }
        .nav-link::after {
          content: ''; position: absolute; left: 0; bottom: -6px; height: 1px; width: 100%;
          background: #c9a96e; transform: scaleX(0); transform-origin: right;
          transition: transform 0.4s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .nav-link:hover::after { transform: scaleX(1); transform-origin: left; }

        .service-row { position: relative; overflow: hidden; }
        .service-row::before {
          content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px;
          background: #c9a96e; transform: scaleY(0); transform-origin: bottom;
          transition: transform 0.5s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .service-row:hover::before { transform: scaleY(1); transform-origin: top; }

        .barber-card { transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s; }
        .barber-card:hover { transform: translateY(-4px); }
        .barber-card .avatar { transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s; }
        .barber-card:hover .avatar { transform: scale(1.06) rotate(-3deg); }
        .barber-card .arrow { display: inline-block; transition: transform 0.4s cubic-bezier(0.65, 0, 0.35, 1); }
        .barber-card:hover .arrow { transform: translateX(8px); }

        .btn-shine { position: relative; overflow: hidden; isolation: isolate; display: inline-block; }
        .btn-shine::before {
          content: ''; position: absolute; inset: 0; background: #ffffff; transform: translateX(-101%);
          transition: transform 0.5s cubic-bezier(0.65, 0, 0.35, 1); z-index: -1;
        }
        .btn-shine:hover::before { transform: translateX(0); }
        .btn-shine:hover { color: #000; }

        @media (prefers-reduced-motion: reduce) {
          .anim-rise, .anim-fade, .anim-drawx, .anim-pulse, .scroll-cue::after,
          .reveal { animation: none !important; transition: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
          <a
            href="#top"
            onClick={scrollTo("top")}
            className="font-display text-lg sm:text-xl font-semibold tracking-widest text-white"
          >
            BARCLAY <span className="gold">·</span> DE BARBEIRO
          </a>

          <ul className="hidden md:flex items-center gap-10 font-display text-sm uppercase tracking-[0.2em]">
            <li><a href="#about"    onClick={scrollTo("about")}    className="nav-link hover:text-white transition-colors duration-200">About</a></li>
            <li><a href="#barbers"  onClick={scrollTo("barbers")}  className="nav-link hover:text-white transition-colors duration-200">Barbers</a></li>
            <li><a href="#services" onClick={scrollTo("services")} className="nav-link hover:text-white transition-colors duration-200">Services</a></li>
            <li>
              <a
                href="#booking"
                onClick={scrollTo("booking")}
                className="btn-shine rounded-none border border-white px-5 py-2 transition-colors duration-200"
              >
                Book Now
              </a>
            </li>
          </ul>

          <button
            aria-label="Toggle menu"
            onClick={() => setNavOpen((v) => !v)}
            className="md:hidden flex flex-col gap-1.5 p-2"
          >
            <span className={`block h-px w-6 bg-white transition-transform duration-200 ${navOpen ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`block h-px w-6 bg-white transition-opacity duration-200 ${navOpen ? "opacity-0" : ""}`} />
            <span className={`block h-px w-6 bg-white transition-transform duration-200 ${navOpen ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>

        {/* Mobile menu */}
        <div className={`md:hidden overflow-hidden transition-[max-height] duration-300 ${navOpen ? "max-h-96" : "max-h-0"}`}>
          <ul className="px-6 pb-6 pt-2 font-display uppercase tracking-[0.2em] text-sm border-t border-zinc-800 bg-black">
            <li><a href="#about"    onClick={scrollTo("about")}    className="block py-3 border-b border-zinc-900">About</a></li>
            <li><a href="#barbers"  onClick={scrollTo("barbers")}  className="block py-3 border-b border-zinc-900">Barbers</a></li>
            <li><a href="#services" onClick={scrollTo("services")} className="block py-3 border-b border-zinc-900">Services</a></li>
            <li><a href="#booking"  onClick={scrollTo("booking")}  className="block py-3 mt-2 border border-white text-center">Book Now</a></li>
          </ul>
        </div>
      </nav>

      {/* HERO */}
      <section id="top" className="relative h-screen flex items-center justify-center bg-black overflow-hidden">
        <img
          src={IMG.heroBg}
          alt=""
          aria-hidden="true"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 vstripe opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />

        {/* Corner marks */}
        <div className="hidden sm:block absolute top-24 left-6 lg:left-10 font-display text-[10px] tracking-[0.4em] text-zinc-500 anim-fade" style={{ animationDelay: "1.6s" }}>EST · 2025</div>
        <div className="hidden sm:block absolute top-24 right-6 lg:right-10 font-display text-[10px] tracking-[0.4em] text-zinc-500 anim-fade" style={{ animationDelay: "1.6s" }}>BALIKPAPAN · KALTIM</div>

        <div className="relative z-10 text-center px-6">
          <div className="font-display text-[10px] sm:text-xs tracking-[0.5em] text-zinc-400 mb-6 anim-fade" style={{ animationDelay: "0.1s" }}>— MASTER BARBERSHOP —</div>

          <h1 className="font-display font-bold leading-[0.85] tracking-tight text-white text-[15vw] sm:text-[12vw] md:text-[9rem] lg:text-[11rem] anim-rise" style={{ animationDelay: "0.3s" }}>
            BARCLAY
          </h1>
          <div className="flex items-center justify-center gap-4 my-2 sm:my-4">
            <span className="h-px w-12 sm:w-20 bg-zinc-600 anim-drawx" style={{ animationDelay: "1.0s" }} />
            <span className="font-display text-xs sm:text-sm tracking-[0.6em] gold anim-fade" style={{ animationDelay: "1.15s" }}>DE</span>
            <span className="h-px w-12 sm:w-20 bg-zinc-600 anim-drawx" style={{ animationDelay: "1.0s" }} />
          </div>
          <h2 className="font-display font-bold leading-[0.85] tracking-tight text-white text-[15vw] sm:text-[12vw] md:text-[9rem] lg:text-[11rem] anim-rise" style={{ animationDelay: "0.7s" }}>
            BARBEIRO
          </h2>

          <p className="mt-8 sm:mt-10 font-body text-sm sm:text-base text-zinc-300 tracking-[0.3em] uppercase anim-fade" style={{ animationDelay: "1.4s" }}>
            Precision <span className="gold">·</span> Style <span className="gold">·</span> Character
          </p>

          <a
            href="#booking"
            onClick={scrollTo("booking")}
            className="btn-shine inline-block mt-10 font-display tracking-[0.4em] text-sm px-10 py-4 rounded-none border border-white text-white transition-colors duration-300 anim-fade"
            style={{ animationDelay: "1.7s" }}
          >
            BOOK NOW
          </a>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-zinc-500 anim-fade" style={{ animationDelay: "2s" }}>
          <span className="font-display text-[10px] tracking-[0.4em]">SCROLL</span>
          <span className="relative h-10 w-px bg-zinc-800 overflow-hidden scroll-cue" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px hairline" />
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-zinc-900 text-white py-24 lg:py-32 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
          <Reveal>
            <div className="font-display text-xs tracking-[0.5em] gold mb-6">— 01 / ABOUT —</div>
            <h3 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95] mb-8">
              A SHARPER<br />
              <span className="text-zinc-500">VERSION</span><br />
              OF YOU.
            </h3>
            <p className="text-zinc-300 leading-relaxed mb-5 text-base">
              Bertempat di jantung kota Balikpapan, Barclay de Barbeiro adalah
              ruang bagi pria yang menjunjung tinggi presisi, ketenangan, dan karakter.
              Setiap potongan diperlakukan sebagai sebuah kerajinan — bukan sekadar layanan.
            </p>
            <p className="text-zinc-400 leading-relaxed text-base">
              Dengan barber bersertifikasi, peralatan presisi tinggi, dan suasana
              yang sengaja dibuat tenang, kami percaya bahwa setiap kunjungan
              adalah ritual — bukan rutinitas.
            </p>

            <div className="grid grid-cols-3 gap-6 mt-12 border-t border-zinc-800 pt-8">
              <div>
                <div className="font-display text-3xl font-bold">06</div>
                <div className="text-[10px] tracking-[0.3em] text-zinc-500 mt-1 uppercase">Master Barbers</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold">2.5K<span className="gold">+</span></div>
                <div className="text-[10px] tracking-[0.3em] text-zinc-500 mt-1 uppercase">Cuts Delivered</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold">5.0</div>
                <div className="text-[10px] tracking-[0.3em] text-zinc-500 mt-1 uppercase">Avg Rating</div>
              </div>
            </div>
          </Reveal>

          {/* Decorative image column */}
          <Reveal delay={200} className="relative aspect-[4/5] border border-zinc-700 overflow-hidden group">
            <img
              src={IMG.about}
              alt="Barber Barclay de Barbeiro sedang melakukan fade presisi"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              className="absolute inset-0 w-full h-full object-cover grayscale transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
            <div className="absolute inset-0 vstripe opacity-20" />

            <div className="absolute top-4 left-4 font-display text-[10px] tracking-[0.4em] text-zinc-300">— BDB —</div>
            <div className="absolute top-4 right-4 font-display text-[10px] tracking-[0.4em] text-zinc-300">EST · 2025</div>

            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="font-display font-bold text-4xl sm:text-5xl tracking-tight leading-none">
                THE <span className="gold">CRAFT</span>
              </div>
              <div className="font-display tracking-[0.4em] text-[10px] text-zinc-300 mt-3">
                MASTER BARBER · BALIKPAPAN
              </div>
            </div>

            {/* Corner crosses */}
            <span className="absolute top-2 left-2 w-3 h-3 border-t border-l border-zinc-500" />
            <span className="absolute top-2 right-2 w-3 h-3 border-t border-r border-zinc-500" />
            <span className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-zinc-500" />
            <span className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-zinc-500" />
          </Reveal>
        </div>
      </section>

      {/* OUR BARBERS */}
      <section id="barbers" className="bg-black py-24 lg:py-32 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6">
            <div>
              <div className="font-display text-xs tracking-[0.5em] gold mb-4">— 02 / THE TEAM —</div>
              <h3 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
                OUR BARBERS
              </h3>
            </div>
            <p className="text-zinc-400 max-w-sm leading-relaxed">
              Setiap nama di bawah ini adalah seorang craftsman. Pilih pasangan ahlimu.
            </p>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-800 border border-zinc-800">
            {BARBERS.map((b, idx) => (
              <Reveal
                as="article"
                key={b.id}
                delay={idx * 90}
                className="barber-card group bg-zinc-900 hover:bg-black p-8 lg:p-10 relative"
              >
                <div className="absolute top-4 right-4 font-display text-[10px] tracking-[0.3em] text-zinc-600">
                  /{String(idx + 1).padStart(2, "0")}
                </div>

                <div className="avatar relative w-24 h-24 rounded-full overflow-hidden mb-6 bg-white text-black flex items-center justify-center ring-1 ring-zinc-700 group-hover:ring-2 group-hover:ring-[#c9a96e]">
                  <span className="font-display text-3xl font-bold">{b.id}</span>
                  <img
                    src={b.img}
                    alt={`Barber ${b.name}`}
                    loading="lazy"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                    className="absolute inset-0 w-full h-full object-cover grayscale"
                  />
                </div>

                <h4 className="font-display font-bold text-3xl tracking-wide mb-1">{b.name}</h4>
                <div className="font-display text-[10px] tracking-[0.4em] text-zinc-500 mb-6">MASTER BARBER</div>

                <div className="border-t border-zinc-800 pt-4 space-y-2">
                  {b.services.map((s) => (
                    <div key={s.label} className="flex items-baseline justify-between text-sm">
                      <span className="text-zinc-300">{s.label}</span>
                      <span className="font-display tracking-wider text-white">{formatIDR(s.price)}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setForm((p) => {
                      const nb = BARBERS.find((x) => x.id === b.id) ?? b;
                      return {
                        ...p,
                        barber: b.id,
                        layanan: `${nb.services[0].label} - ${formatIDR(nb.services[0].price)}`,
                      };
                    });
                    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mt-6 font-display text-xs tracking-[0.3em] text-zinc-400 hover:text-white transition-colors"
                >
                  BOOK WITH {b.id} <span className="arrow">→</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES & PRICING */}
      <section id="services" className="bg-zinc-900 text-white py-24 lg:py-32 border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 lg:px-10">
          <Reveal className="text-center mb-16">
            <div className="font-display text-xs tracking-[0.5em] gold mb-4">— 03 / SERVICES —</div>
            <h3 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              THE MENU
            </h3>
            <p className="text-zinc-400 mt-6 max-w-md mx-auto">
              Dua layanan inti. Dirancang untuk pria yang tahu apa yang dia inginkan.
            </p>
          </Reveal>

          <div className="border-y border-zinc-700 divide-y divide-zinc-800">
            {[
              {
                code: "01",
                title: "ONLY CUT",
                desc: "Konsultasi gaya, potongan presisi, dan finishing.",
                price: "Mulai dari Rp 70.000",
              },
              {
                code: "02",
                title: "FULL SERVICES",
                desc: "Cut, hair wash, hot towel, styling — perawatan lengkap.",
                price: "Mulai dari Rp 70.000",
              },
            ].map((s, idx) => (
              <Reveal
                key={s.title}
                delay={idx * 120}
                className="service-row flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-8 sm:py-10 group hover:bg-black/40 transition-colors duration-300 px-4"
              >
                <div className="flex items-center gap-6 sm:gap-10">
                  <div className="font-display text-zinc-600 text-2xl">/{s.code}</div>
                  <div>
                    <h4 className="font-display font-bold text-3xl sm:text-4xl tracking-wide">{s.title}</h4>
                    <p className="text-zinc-400 text-sm mt-2 max-w-md">{s.desc}</p>
                  </div>
                </div>
                <div className="font-display text-lg sm:text-xl tracking-wider gold whitespace-nowrap pl-12 sm:pl-0">
                  {s.price}
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 text-center text-xs tracking-[0.3em] uppercase text-zinc-500">
            Harga dapat berbeda tergantung barber yang dipilih
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className="bg-black py-24 lg:py-32 border-b border-zinc-900">
        <div className="max-w-3xl mx-auto px-6 lg:px-10">
          <Reveal className="text-center mb-14">
            <div className="font-display text-xs tracking-[0.5em] gold mb-4">— 04 / RESERVATION —</div>
            <h3 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              BOOK YOUR CHAIR
            </h3>
            <p className="text-zinc-400 mt-6">
              Isi formulir di bawah. Konfirmasi akan dilakukan via WhatsApp.
            </p>
          </Reveal>

          <Reveal as="form" delay={150} onSubmit={handleSubmit} className="border border-zinc-800 p-6 sm:p-10 bg-zinc-950 space-y-6">
            <Field label="Nama Pelanggan" htmlFor="nama">
              <input
                id="nama"
                name="nama"
                type="text"
                required
                value={form.nama}
                onChange={handleChange}
                placeholder="Nama lengkap Anda"
                className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] placeholder-zinc-600"
              />
            </Field>

            <Field label="Nomor WhatsApp" htmlFor="wa">
              <input
                id="wa"
                name="wa"
                type="tel"
                required
                value={form.wa}
                onChange={handleChange}
                placeholder="08xx-xxxx-xxxx"
                className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] placeholder-zinc-600"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Pilih Barber" htmlFor="barber">
                <select
                  id="barber"
                  name="barber"
                  value={form.barber}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] appearance-none"
                >
                  {BARBERS.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Pilih Layanan" htmlFor="layanan">
                <select
                  id="layanan"
                  name="layanan"
                  value={form.layanan || layananOptions[0]}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] appearance-none"
                >
                  {layananOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Tanggal" htmlFor="tanggal">
                <input
                  id="tanggal"
                  name="tanggal"
                  type="date"
                  required
                  value={form.tanggal}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] [color-scheme:dark]"
                />
              </Field>

              <Field label="Jam" htmlFor="jam">
                <select
                  id="jam"
                  name="jam"
                  value={form.jam}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-600 text-white px-4 py-3 rounded-none focus:outline-none focus:border-[#c9a96e] appearance-none"
                >
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Field>
            </div>

            <button
              type="submit"
              className="w-full mt-4 font-display tracking-[0.4em] text-sm py-4 border border-white bg-white text-black hover:bg-transparent hover:text-white transition-colors duration-300"
            >
              KIRIM VIA WHATSAPP →
            </button>

            <p className="text-[11px] text-zinc-600 text-center tracking-wider">
              Dengan mengirim, Anda akan diarahkan ke WhatsApp untuk konfirmasi.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-zinc-950 text-zinc-400 py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 text-center space-y-6">
          <div className="font-display text-2xl sm:text-3xl font-bold tracking-[0.3em] text-white">
            BARCLAY <span className="gold">·</span> DE BARBEIRO
          </div>

          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-zinc-700" />
            <span className="font-display text-[10px] tracking-[0.4em]">BALIKPAPAN, KALIMANTAN TIMUR</span>
            <span className="h-px w-12 bg-zinc-700" />
          </div>

          <a
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 font-display text-xs tracking-[0.35em] text-zinc-300 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current group-hover:text-[#c9a96e] transition-colors" aria-hidden="true">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
            </svg>
            LIHAT DI GOOGLE MAPS
          </a>

          <div className="font-display text-[11px] tracking-[0.3em] text-zinc-500">
            <a
              href="https://instagram.com/barclaydebarbeiro"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              INSTAGRAM · @barclaydebarbeiro
            </a>
          </div>

          <div className="pt-8 border-t border-zinc-900 text-[11px] tracking-[0.3em] uppercase text-zinc-600">
            © 2025 Barclay De Barbeiro — All Rights Reserved
          </div>
        </div>
      </footer>
    </div>
  );
}

function useInView(options = { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        obs.disconnect();
      }
    }, options);
    obs.observe(el);
    return () => obs.disconnect();
  }, [inView]);
  return [ref, inView];
}

function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...props }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${inView ? "in-view" : ""} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

function Field({ label, htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="block font-display text-[10px] tracking-[0.4em] text-zinc-400 mb-2 uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}
