import { useState, useMemo, useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Avatar from "./Avatar.jsx";
import {
  WA_NUMBER, WA_DISPLAY, IG_URL, MAPS_URL, BARBERS, SERVICES, ANY, ANY_LABEL,
  HOURS_ROWS, formatIDR, servicesFor, slotsFor, openStatus, shopNow,
} from "./shop.js";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// The shop's own photos, from @barclay.barbeiro. Customers' faces are cropped out or blurred.
const GALLERY = [
  { src: "/shop/cape.webp", wide: true, caption: "The cape", alt: "Pinstripe barber cape embroidered with the Barclay de Barbeiro name" },
  { src: "/shop/scissor-over-comb.webp", caption: "Scissor over comb", alt: "Barber blending a low fade with scissors over a brush" },
  { src: "/shop/tools.webp", caption: "The tools", alt: "Barber case with a white clipper on its stand and a hair dryer" },
  { src: "/shop/fade-detail.webp", caption: "Clean taper", alt: "Close-up of a clean taper around the ear, top section clipped up" },
  { src: "/shop/sticker.webp", caption: "The mark", alt: "Barclay de Barbeiro sticker on rough concrete" },
  { src: "/shop/chair.webp", caption: "The chair", alt: "Classic leather barber chair with the team standing around it" },
];

export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const rootRef = useRef(null);

  useGSAP((context, contextSafe) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // ScrollTriggers are created top-to-bottom (page order) so refresh + pin spacing compute correctly.

    // 1) Parallax — About image drifts within its frame on scroll
    const aboutImg = rootRef.current.querySelector("#about [data-parallax]");
    if (aboutImg) {
      gsap.fromTo(aboutImg, { yPercent: -12 }, {
        yPercent: 12, ease: "none",
        scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true },
      });
    }

    // 2) Pin Services and scrub-reveal the price rows (animate children, never the pinned element)
    const rows = gsap.utils.toArray(rootRef.current.querySelectorAll("#services .row"));
    if (rows.length) {
      gsap.timeline({
        scrollTrigger: { trigger: "#services", start: "top top", end: "+=70%", pin: true, scrub: 0.6 },
      }).from(rows, { xPercent: -6, opacity: 0, stagger: 0.5, ease: "power2.out" });
    }

    // 3) Footer wordmark drifts horizontally on scroll
    const word = rootRef.current.querySelector("[data-marquee-word]");
    if (word) {
      gsap.fromTo(word, { xPercent: 6 }, {
        xPercent: -6, ease: "none",
        scrollTrigger: { trigger: word, start: "top bottom", end: "bottom top", scrub: true },
      });
    }

    // 4) Hero headline — letter-by-letter (SplitText). Runs after fonts load so glyph widths are final.
    //    contextSafe so the split + tween are tracked by useGSAP and reverted on cleanup; then refresh
    //    ScrollTrigger since the split changes the hero's layout.
    const h1 = rootRef.current.querySelector("#top h1");
    const runHero = contextSafe(() => {
      const split = new SplitText(h1, { type: "chars" });
      gsap.set(split.chars, { display: "inline-block" });
      gsap.from(split.chars, {
        yPercent: 120, opacity: 0, ease: "power4.out", duration: 1, stagger: 0.03, delay: 0.1,
      });
      ScrollTrigger.refresh();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(runHero);
    else runHero();
  }, { scope: rootRef });

  const [form, setForm] = useState({
    nama: "",
    wa: "",
    barber: ANY,
    layanan: servicesFor(ANY)[0],
    tanggal: "",
    jam: "",
  });

  const layananOptions = useMemo(() => servicesFor(form.barber), [form.barber]);
  const slots = slotsFor(form.tanggal);
  const jam = slots.includes(form.jam) ? form.jam : slots[0] ?? "";
  const status = openStatus();

  const pickBarber = (barber) => setForm((p) => ({ ...p, barber, layanan: servicesFor(barber)[0] }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "barber") pickBarber(value);
    else setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const barber = form.barber === ANY ? ANY_LABEL : form.barber;
    const message = `Hi Barclay de Barbeiro, I'd like to book an appointment.\nName: ${form.nama}\nBarber: ${barber}\nService: ${form.layanan}\nDate: ${form.tanggal}\nTime: ${jam}\nWhatsApp: ${form.wa}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
  };

  useAvatarEyes(rootRef);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setNavOpen(false);
  };

  return (
    <div ref={rootRef} className="font-body bg-[#F3EEE3] text-[#1A1714] antialiased selection:bg-[#1A1714] selection:text-[#F3EEE3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,500;1,700&family=Instrument+Serif:ital@0;1&display=swap');
        html { scroll-behavior: smooth; }
        body { font-family: 'Archivo', sans-serif; background: #F3EEE3; }
        .font-display { font-family: 'Archivo', sans-serif; letter-spacing: -0.02em; }
        .font-body { font-family: 'Archivo', sans-serif; }
        .serif { font-family: 'Instrument Serif', serif; font-style: italic; letter-spacing: 0; }
        .accent { color: #B4532B; }

        /* Entrance + reveal */
        @keyframes rise { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes drawx { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .anim-rise { opacity: 0; animation: rise 1s cubic-bezier(0.16,1,0.3,1) forwards; }
        .anim-fade { opacity: 0; animation: fade 1s ease-out forwards; }
        .anim-drawx { transform: scaleX(0); transform-origin: left; animation: drawx 1s cubic-bezier(0.65,0,0.35,1) forwards; }
        .reveal { opacity: 0; transform: translateY(26px); transition: opacity .9s cubic-bezier(0.16,1,0.3,1), transform .9s cubic-bezier(0.16,1,0.3,1); }
        .reveal.in-view { opacity: 1; transform: translateY(0); }

        /* Underline link */
        .ulink { position: relative; }
        .ulink::after { content:''; position:absolute; left:0; bottom:-3px; height:1px; width:100%; background:#1A1714; transform:scaleX(0); transform-origin:right; transition:transform .4s cubic-bezier(0.65,0,0.35,1); }
        .ulink:hover::after { transform:scaleX(1); transform-origin:left; }

        /* Bracket button fill */
        .btn { display:inline-block; position: relative; overflow: hidden; isolation: isolate; transition: color .4s ease; }
        .btn::before { content:''; position:absolute; inset:0; background:#1A1714; transform:translateY(101%); transition:transform .45s cubic-bezier(0.65,0,0.35,1); z-index:-1; }
        .btn:hover { color:#F3EEE3; }
        .btn:hover::before { transform:translateY(0); }
        .btn-inv { display:inline-block; background:#1A1714; color:#F3EEE3; position:relative; overflow:hidden; isolation:isolate; transition:color .4s ease; }
        .btn-inv::before { content:''; position:absolute; inset:0; background:#B4532B; transform:translateY(101%); transition:transform .45s cubic-bezier(0.65,0,0.35,1); z-index:-1; }
        .btn-inv:hover::before { transform:translateY(0); }

        /* Cards */
        .card { transition: transform .5s cubic-bezier(0.16,1,0.3,1); }
        .card:hover { transform: translateY(-5px); }
        .card img { transition: transform .8s cubic-bezier(0.16,1,0.3,1); }
        .card:hover img { transform: scale(1.05); }
        .row { transition: background-color .3s ease, padding-left .4s cubic-bezier(0.65,0,0.35,1); }
        .row:hover { background:#EDE7D8; padding-left: 1.25rem; }
        .arrow { display:inline-block; transition: transform .4s cubic-bezier(0.65,0,0.35,1); }
        .group:hover .arrow { transform: translateX(6px); }

        /* Avatars */
        .av { display:block; width:100%; height:100%; overflow:visible; }
        .av-pupil { transform: translate(calc(var(--ex,0) * 1px), calc(var(--ey,0) * 1px)); transition: transform .18s ease-out; }
        .av-head { transform-origin: 200px 330px; transition: transform .6s cubic-bezier(.34,1.56,.64,1); }
        .av-brows { transition: transform .35s cubic-bezier(.34,1.56,.64,1); }
        .av-eyes { transform-origin: 200px 214px; animation: av-blink 5.6s var(--blink,0s) infinite; }
        .av-hand { transform-origin: 0 170px; transition: transform .6s cubic-bezier(.34,1.56,.64,1); }
        .av-blade-a, .av-blade-b { transform-origin: 0 -42px; }
        .av-blade-a { transform: rotate(9deg); } .av-blade-b { transform: rotate(-9deg); }
        @keyframes av-blink { 0%,94%,100% { transform: scaleY(1); } 97% { transform: scaleY(.06); } }
        @keyframes av-wave { 0%,100% { transform: rotate(-7deg); } 50% { transform: rotate(9deg); } }
        @keyframes av-push { 0%,100% { transform: scale(1); } 50% { transform: scale(1.09); } }
        @keyframes av-snip-a { 0%,100% { transform: rotate(11deg); } 50% { transform: rotate(0); } }
        @keyframes av-snip-b { 0%,100% { transform: rotate(-11deg); } 50% { transform: rotate(0); } }
        @media (hover:hover) {
          .card:hover .av-head { transform: translateY(-6px) rotate(-3deg); }
          .card:hover .av-brows { transform: translateY(-5px); }
          .card:hover .av-wave { animation: av-wave .7s ease-in-out infinite; }
          .card:hover .av-push { animation: av-push .8s ease-in-out infinite; }
          .card:hover .av-lift { transform: translateY(-14px) rotate(-5deg); }
          .card:hover .av-blade-a { animation: av-snip-a .4s ease-in-out infinite; }
          .card:hover .av-blade-b { animation: av-snip-b .4s ease-in-out infinite; }
        }

        /* Custom cursor (desktop) */
        .cursor-dot { position:fixed; top:0; left:0; z-index:9999; pointer-events:none; width:12px; height:12px; border-radius:9999px; border:1.5px solid #1A1714; background:transparent; display:grid; place-items:center; opacity:0; transition:width .35s cubic-bezier(.16,1,.3,1), height .35s cubic-bezier(.16,1,.3,1), background-color .35s, border-color .35s, opacity .25s; }
        .cursor-dot.on { opacity:1; }
        .cursor-dot.labeled { width:74px; height:74px; background:#1A1714; border-color:#1A1714; }
        .cursor-dot span { font-family:'Archivo',sans-serif; font-weight:600; font-size:10px; letter-spacing:.22em; text-transform:uppercase; color:#F3EEE3; opacity:0; transform:scale(.6); transition:opacity .25s, transform .25s; }
        .cursor-dot.labeled span { opacity:1; transform:scale(1); }
        body.has-custom-cursor, body.has-custom-cursor a, body.has-custom-cursor button, body.has-custom-cursor select, body.has-custom-cursor [data-cursor] { cursor:none; }
        @media (pointer:coarse){ .cursor-dot{ display:none!important; } }

        /* Marquee */
        .marquee { overflow:hidden; white-space:nowrap; }
        .marquee-track { display:inline-flex; align-items:center; animation: marquee var(--mq,30s) linear infinite; }
        .marquee.rev .marquee-track { animation-direction: reverse; }
        .marquee:hover .marquee-track { animation-play-state: paused; }
        @keyframes marquee { from{ transform:translateX(0); } to{ transform:translateX(-50%); } }

        /* Drag filmstrip */
        .filmstrip { scrollbar-width:none; -ms-overflow-style:none; cursor:grab; }
        .filmstrip::-webkit-scrollbar { display:none; }
        .filmstrip.dragging { cursor:grabbing; scroll-behavior:auto; }
        .filmstrip.dragging img { pointer-events:none; }

        /* Magnetic */
        .magnetic { transition: transform .35s cubic-bezier(.16,1,.3,1); will-change: transform; }

        /* Heading mask reveal */
        .maskline { clip-path: inset(0 0 108% 0); transition: clip-path 1s cubic-bezier(.16,1,.3,1) .05s; }
        .reveal.in-view .maskline { clip-path: inset(-14% 0 -14% 0); }

        @media (prefers-reduced-motion: reduce) {
          .anim-rise,.anim-fade,.anim-drawx,.reveal,.marquee-track,.magnetic { animation:none!important; transition:none!important; opacity:1!important; transform:none!important; }
          .maskline { clip-path:none!important; }
          .av *, .card:hover .av * { animation:none!important; transition:none!important; }
        }
      `}</style>

      <CustomCursor />

      {/* NAVBAR */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-[#F3EEE3]/90 backdrop-blur-sm border-b border-[#1A1714]/15">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <a href="#top" onClick={scrollTo("top")} className="leading-none">
            <span className="block border border-[#1A1714] px-2 py-1 font-display font-extrabold text-[11px] tracking-[0.18em] uppercase">
              Barclay de<br />Barbeiro
            </span>
          </a>

          <ul className="hidden md:flex items-center gap-9 font-display text-xs uppercase tracking-[0.2em] font-medium">
            <li><a href="#about"    onClick={scrollTo("about")}    className="ulink">About</a></li>
            <li><a href="#barbers"  onClick={scrollTo("barbers")}  className="ulink">Barbers</a></li>
            <li><a href="#gallery"  onClick={scrollTo("gallery")}  className="ulink">Gallery</a></li>
            <li><a href="#services" onClick={scrollTo("services")} className="ulink">Services</a></li>
            <li>
              <a href="#booking" onClick={scrollTo("booking")}
                 className="btn border border-[#1A1714] rounded-full px-5 py-2 tracking-[0.2em]">
                ( Book Now )
              </a>
            </li>
          </ul>

          <button aria-label="Menu" onClick={() => setNavOpen((v) => !v)} className="md:hidden flex flex-col gap-[5px] p-2">
            <span className={`block h-[1.5px] w-6 bg-[#1A1714] transition-transform duration-200 ${navOpen ? "translate-y-[6.5px] rotate-45" : ""}`} />
            <span className={`block h-[1.5px] w-6 bg-[#1A1714] transition-opacity duration-200 ${navOpen ? "opacity-0" : ""}`} />
            <span className={`block h-[1.5px] w-6 bg-[#1A1714] transition-transform duration-200 ${navOpen ? "-translate-y-[6.5px] -rotate-45" : ""}`} />
          </button>
        </div>

        <div className={`md:hidden overflow-hidden transition-[max-height] duration-300 ${navOpen ? "max-h-96" : "max-h-0"}`}>
          <ul className="px-5 pb-6 pt-1 font-display uppercase tracking-[0.2em] text-sm border-t border-[#1A1714]/10">
            <li><a href="#about"    onClick={scrollTo("about")}    className="block py-3 border-b border-[#1A1714]/10">About</a></li>
            <li><a href="#barbers"  onClick={scrollTo("barbers")}  className="block py-3 border-b border-[#1A1714]/10">Barbers</a></li>
            <li><a href="#gallery"  onClick={scrollTo("gallery")}  className="block py-3 border-b border-[#1A1714]/10">Gallery</a></li>
            <li><a href="#services" onClick={scrollTo("services")} className="block py-3 border-b border-[#1A1714]/10">Services</a></li>
            <li><a href="#visit"    onClick={scrollTo("visit")}    className="block py-3 border-b border-[#1A1714]/10">Visit</a></li>
            <li><a href="#booking"  onClick={scrollTo("booking")}  className="block py-3 mt-3 border border-[#1A1714] rounded-full text-center">( Book Now )</a></li>
          </ul>
        </div>
      </nav>

      {/* HERO */}
      <section id="top" className="relative isolate min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-5 overflow-hidden bg-[#F3EEE3]">
        <FlowLines />
        <div className="flex items-center justify-between w-full max-w-6xl absolute top-20 left-1/2 -translate-x-1/2 px-5 lg:px-8 anim-fade" style={{ animationDelay: "1.4s" }}>
          <span className="font-display text-[10px] tracking-[0.35em] uppercase text-[#6F6A5E]">Open every single day</span>
          <span className="font-display text-[10px] tracking-[0.35em] uppercase text-[#6F6A5E]">Balikpapan · Indonesia</span>
        </div>

        {/* The team, as drawn characters */}
        <a href="#barbers" onClick={scrollTo("barbers")} aria-label="Meet the barbers" className="flex items-end justify-center mb-8">
          {BARBERS.map((b, i) => (
            <span key={b.id} style={{ animationDelay: `${0.1 + i * 0.08}s`, "--blink": `${i * 0.7}s` }}
              className="anim-rise relative block w-[13vw] max-w-[76px] aspect-[4/5] overflow-hidden border border-[#1A1714]/25 bg-[#E9E3D4] -ml-px">
              <Avatar look={b.look} crop="face" />
            </span>
          ))}
        </a>

        <h1 className="font-display font-extrabold uppercase text-center leading-[0.82] tracking-[-0.03em] text-[12.5vw] sm:text-[12vw] md:text-[9rem] lg:text-[10.5rem] max-w-6xl px-2">
          <span className="block">Barclay</span>
          <span className="block">
            <span className="serif font-normal lowercase tracking-normal mr-2">de</span>Barbeiro
          </span>
        </h1>

        <p className="mt-8 font-display text-xs sm:text-sm uppercase tracking-[0.35em] text-[#4A463E] anim-fade" style={{ animationDelay: "0.6s" }}>
          Precision — Style — Character
        </p>

        <Magnetic strength={0.4} className="mt-9">
          <a href="#booking" onClick={scrollTo("booking")}
             className="btn-inv rounded-full font-display text-xs uppercase tracking-[0.25em] px-9 py-4 anim-fade" style={{ animationDelay: "0.8s" }}>
            ( Book Your Chair )
          </a>
        </Magnetic>

        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 anim-fade" style={{ animationDelay: "1.4s" }}>
          <span className="font-display text-[10px] tracking-[0.4em] uppercase text-[#6F6A5E]">Scroll ↓</span>
        </div>
      </section>

      <Marquee text="Precision — Style — Character" dark speed="32s" />

      {/* ABOUT */}
      <section id="about" className="bg-[#E9E3D4] py-24 lg:py-32 border-b border-[#1A1714]/12">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal>
            <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-6">( 01 — About )</div>
            <h2 className="maskline font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em]">
              A Sharper<br /><span className="serif font-normal lowercase tracking-normal">version</span> of you.
            </h2>
            <p className="mt-8 text-[15px] leading-relaxed text-[#3A362E] max-w-md">
              Set in the heart of <span className="serif">Balikpapan</span>, Barclay de Barbeiro
              is a space for men who value precision, calm, and character. Every cut is treated
              as a craft — never just a service.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#6F6A5E] max-w-md">
              Skilled hands, high-precision tools, and a deliberately calm atmosphere.
              Every visit is a <span className="serif">ritual</span> — not a routine.
            </p>

            <div className="grid grid-cols-3 gap-5 mt-12 border-t border-[#1A1714]/15 pt-7">
              {[[String(BARBERS.length).padStart(2,"0"),"Master Barbers"],[String(SERVICES.length).padStart(2,"0"),"Signature Services"],["07","Days a Week"]].map(([n,l]) => (
                <div key={l}>
                  <div className="font-display text-3xl font-extrabold tracking-tight">{n}</div>
                  <div className="text-[10px] tracking-[0.2em] uppercase text-[#6F6A5E] mt-1">{l}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={150} className="relative aspect-[4/5] overflow-hidden border border-[#1A1714]/20">
            <img src="/shop/shop.webp" alt="A barber at work inside Barclay de Barbeiro" data-parallax loading="lazy"
                 className="absolute inset-x-0 -top-[14%] w-full h-[128%] object-cover grayscale will-change-transform" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1714]/55 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#F3EEE3]">
              <div className="font-display font-extrabold uppercase text-3xl leading-none tracking-tight">The <span className="serif font-normal lowercase">craft</span></div>
              <div className="font-display text-[10px] tracking-[0.3em] uppercase mt-2 opacity-80">Inside the shop · Balikpapan</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BARBERS */}
      <section id="barbers" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-14">
            <div>
              <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-4">( 02 — The Team )</div>
              <h2 className="maskline font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.03em]">
                Our <span className="serif font-normal lowercase tracking-normal">barbers</span>
              </h2>
            </div>
            <p className="text-[15px] text-[#6F6A5E] max-w-xs leading-relaxed">
              Every name below is a true <span className="serif">craftsman</span>. The line-up can change,
              so we always confirm your barber on WhatsApp.
            </p>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {BARBERS.map((b, idx) => (
              <Reveal as="article" key={b.id} delay={(idx % 3) * 100} data-cursor="Book" className="card group">
                <div className="relative aspect-[4/5] overflow-hidden border border-[#1A1714]/20 mb-4 bg-[#E9E3D4]" style={{ "--blink": `${idx * 0.9}s` }}>
                  <span aria-hidden="true" className="absolute right-1 top-4 rotate-180 [writing-mode:vertical-rl] font-display font-black leading-none text-[6.5rem] lg:text-[7rem] text-[#1A1714]/[0.09] select-none">{b.id}</span>
                  <Avatar look={b.look} title={`Illustrated avatar of ${b.id}`} className="absolute inset-0" />
                  <span className="absolute top-3 left-3 font-display text-[10px] tracking-[0.25em] uppercase text-[#6F6A5E]">/{String(idx+1).padStart(2,"0")}</span>
                </div>

                <div className="flex items-baseline justify-between border-b border-[#1A1714]/15 pb-2">
                  <h3 className="font-display font-extrabold uppercase text-2xl tracking-tight">{b.id}</h3>
                  <span className="font-display text-[10px] tracking-[0.25em] uppercase text-[#6F6A5E]">Master</span>
                </div>

                <div className="mt-3 space-y-1.5">
                  {b.services.map((s) => (
                    <div key={s.label} className="flex items-baseline justify-between text-sm">
                      <span className="text-[#3A362E]">{s.label}</span>
                      <span className="font-display font-semibold tracking-tight">{formatIDR(s.price)}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    pickBarber(b.id);
                    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mt-4 font-display text-[11px] tracking-[0.2em] uppercase text-[#1A1714] ulink"
                >
                  Book with {b.id} <span className="arrow">→</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-14">
            <div>
              <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-4">( 03 — The Shop )</div>
              <h2 className="maskline font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.03em]">
                Fresh <span className="serif font-normal lowercase tracking-normal">cuts</span>
              </h2>
            </div>
            <p className="text-[15px] text-[#6F6A5E] max-w-xs leading-relaxed">
              Our tools, our chairs, our hands. Follow{" "}
              <a href={IG_URL} target="_blank" rel="noreferrer" className="serif text-[#1A1714] ulink">@barclay.barbeiro</a>{" "}
              for the latest work.
            </p>
          </Reveal>

          <Filmstrip />
          <div className="mt-5 font-display text-[10px] tracking-[0.35em] uppercase text-[#9A9486]">← Drag to explore →</div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="bg-[#E9E3D4] py-24 lg:py-32 border-y border-[#1A1714]/12">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <Reveal className="text-center mb-14">
            <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-4">( 04 — Price List )</div>
            <h2 className="maskline font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.03em]">
              The <span className="serif font-normal lowercase tracking-normal">menu</span>
            </h2>
          </Reveal>

          <div className="border-t border-[#1A1714]/20">
            {SERVICES.map((s, i) => (
              <div key={s.title}
                className="row group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-7 sm:py-9 border-b border-[#1A1714]/20">
                <div className="flex items-baseline gap-5 sm:gap-8">
                  <span className="font-display text-sm text-[#9A9486]">/{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-display font-extrabold uppercase text-3xl sm:text-4xl tracking-[-0.02em]">{s.title}</h3>
                  <span className="serif text-lg sm:text-xl text-[#6F6A5E] hidden sm:inline">( {s.tag} )</span>
                </div>
                <span className="font-display font-semibold text-base sm:text-lg tracking-tight pl-13 sm:pl-0 whitespace-nowrap">From {formatIDR(s.from)}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-[11px] tracking-[0.25em] uppercase text-[#6F6A5E]">
            Prices may vary depending on your chosen barber
          </p>
        </div>
      </section>

      <Marquee text="Barclay de Barbeiro — Master Barbershop" reverse speed="38s" />

      {/* HOURS & LOCATION */}
      <section id="visit" className="py-24 lg:py-32 border-t border-[#1A1714]/12">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal>
            <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-4">( 05 — Visit Us )</div>
            <h2 className="maskline font-display font-extrabold uppercase text-[2.6rem] sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.03em]">
              Hours <span className="serif font-normal lowercase tracking-normal">&</span> location
            </h2>

            <p className="mt-7 flex items-center gap-2.5 text-sm text-[#3A362E]">
              <span className={`w-2 h-2 rounded-full ${status.open ? "bg-[#4F7A4C]" : "bg-[#B4532B]"}`} />
              {status.text} (Balikpapan time)
            </p>
            <div className="mt-5 border-t border-[#1A1714]/15">
              {HOURS_ROWS.map((r) => {
                const today = r.days.includes(shopNow().day);
                return (
                  <div key={r.label} className={`flex items-baseline justify-between gap-4 py-4 border-b border-[#1A1714]/15 ${today ? "" : "text-[#6F6A5E]"}`}>
                    <span className={`font-display text-[15px] ${today ? "font-bold" : ""}`}>{r.label}</span>
                    <span className="font-display font-semibold tracking-tight tabular-nums">{r.time}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-[#6F6A5E]">Walk-ins and appointments are both welcome.</p>

            <div className="mt-8">
              <div className="font-display text-[10px] tracking-[0.3em] uppercase text-[#6F6A5E] mb-2">Address</div>
              <p className="text-[15px] leading-relaxed text-[#3A362E] max-w-sm">
                Jl. Belibis, Gunung Bahagia,<br />Balikpapan Selatan, Balikpapan,<br />Kalimantan Timur 76114
              </p>
            </div>

            <Magnetic strength={0.4} className="mt-7">
              <a href={MAPS_URL} target="_blank" rel="noreferrer"
                 className="btn-inv rounded-full inline-block font-display text-xs uppercase tracking-[0.25em] px-8 py-4">
                ( Open in Google Maps )
              </a>
            </Magnetic>
          </Reveal>

          <Reveal delay={150} className="relative aspect-square md:aspect-[4/5] overflow-hidden border border-[#1A1714]/20">
            <iframe
              title="Barclay de Barbeiro — Google Maps"
              src="https://maps.google.com/maps?q=-1.2400617,116.8809858&z=16&output=embed"
              className="absolute inset-0 w-full h-full grayscale contrast-[1.05]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="pointer-events-none absolute top-3 left-3 font-display text-[10px] tracking-[0.3em] uppercase text-[#1A1714] bg-[#F3EEE3]/85 px-2 py-1">
              Barclay de Barbeiro · Balikpapan
            </div>
          </Reveal>
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className="py-24 lg:py-32 border-t border-[#1A1714]/12">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <Reveal className="text-center mb-12">
            <div className="font-display text-[11px] tracking-[0.35em] uppercase accent mb-4">( 06 — Reservation )</div>
            <h2 className="maskline font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.03em]">
              Book <span className="serif font-normal lowercase tracking-normal">your</span> chair
            </h2>
            <p className="mt-6 text-[15px] text-[#6F6A5E]">Fill in the form below. We'll confirm your slot via WhatsApp.</p>
          </Reveal>

          <Reveal as="form" delay={120} onSubmit={handleSubmit} className="border border-[#1A1714]/25 p-6 sm:p-10 bg-[#F8F4EA] space-y-6">
            <Field label="Full Name" htmlFor="nama">
              <input id="nama" name="nama" type="text" required value={form.nama} onChange={handleChange}
                placeholder="Your full name" className={inputCls} />
            </Field>
            <Field label="WhatsApp Number" htmlFor="wa">
              <input id="wa" name="wa" type="tel" required value={form.wa} onChange={handleChange}
                placeholder="08xx xxxx xxxx" className={inputCls} />
            </Field>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Select Barber" htmlFor="barber">
                <select id="barber" name="barber" value={form.barber} onChange={handleChange} className={selectCls}>
                  <option value={ANY}>{ANY_LABEL}</option>
                  {BARBERS.map((b) => <option key={b.id} value={b.id}>{b.id}</option>)}
                </select>
              </Field>
              <Field label="Select Service" htmlFor="layanan">
                <select id="layanan" name="layanan" value={form.layanan} onChange={handleChange} className={selectCls}>
                  {layananOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Date" htmlFor="tanggal">
                <input id="tanggal" name="tanggal" type="date" required min={shopNow().iso} value={form.tanggal} onChange={handleChange}
                  className={`${inputCls} [color-scheme:light]`} />
              </Field>
              <Field label="Time" htmlFor="jam">
                <select id="jam" name="jam" required value={jam} onChange={handleChange} className={selectCls}>
                  {slots.length
                    ? slots.map((t) => <option key={t} value={t}>{t}</option>)
                    : <option value="">Fully past for today, pick another date</option>}
                </select>
              </Field>
            </div>

            <button type="submit" className="btn-inv rounded-full w-full mt-2 font-display text-xs uppercase tracking-[0.25em] py-4">
              ( Send via WhatsApp → )
            </button>
            <p className="text-[11px] text-[#9A9486] text-center tracking-wide">
              This opens a WhatsApp chat with our appointment line, {WA_DISPLAY}.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1A1714] text-[#C9C1AE] pt-16 pb-10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8 pb-12 border-b border-[#F3EEE3]/15">
            <div className="space-y-4">
              <span className="inline-block border border-[#F3EEE3]/40 px-2 py-1 font-display font-extrabold text-[11px] tracking-[0.18em] uppercase text-[#F3EEE3] leading-tight">
                Barclay de<br />Barbeiro
              </span>
              <p className="text-[13px] leading-relaxed max-w-xs text-[#9A9486]">
                Master barbershop in Balikpapan, East Kalimantan. Precision, style, character.
              </p>
            </div>

            <div className="flex flex-col gap-3 font-display text-[11px] tracking-[0.2em] uppercase">
              <a href={MAPS_URL} target="_blank" rel="noreferrer" className="ulink inline-flex items-center gap-2 w-fit text-[#F3EEE3]">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>
                View on Google Maps
              </a>
              <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noreferrer" className="ulink w-fit">
                WhatsApp · {WA_DISPLAY}
              </a>
              <a href={IG_URL} target="_blank" rel="noreferrer" className="ulink w-fit">
                Instagram · @barclay.barbeiro
              </a>
              <a href="#visit" onClick={scrollTo("visit")} className="ulink w-fit">Hours &amp; Location</a>
              <a href="#booking" onClick={scrollTo("booking")} className="ulink w-fit">( Book Now )</a>
            </div>
          </div>

          <div data-marquee-word className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.8] text-[#F3EEE3] text-[19vw] lg:text-[15rem] mt-10 select-none will-change-transform">
            Barbeiro
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-8 text-[10px] tracking-[0.25em] uppercase text-[#9A9486]">
            <span>© {new Date().getFullYear()} Barclay de Barbeiro Barber & Shop</span>
            <span>All Rights Reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const inputCls =
  "w-full bg-transparent border border-[#1A1714]/30 text-[#1A1714] px-4 py-3 rounded-none focus:outline-none focus:border-[#B4532B] placeholder-[#9A9486]";
const selectCls =
  "w-full bg-transparent border border-[#1A1714]/30 text-[#1A1714] px-4 py-3 rounded-none focus:outline-none focus:border-[#B4532B] appearance-none";

function useInView(options = { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); obs.disconnect(); }
    }, options);
    obs.observe(el);
    return () => obs.disconnect();
  }, [inView]);
  return [ref, inView];
}

function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...props }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${inView ? "in-view" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

function Field({ label, htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="block font-display text-[10px] tracking-[0.3em] text-[#6F6A5E] mb-2 uppercase">{label}</span>
      {children}
    </label>
  );
}

/* Avatars look at the pointer; on touch screens they glance around on their own */
function useAvatarEyes(rootRef) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const avatars = [...rootRef.current.querySelectorAll("[data-av]")];
    const look = (el, x, y) => { el.style.setProperty("--ex", x.toFixed(2)); el.style.setProperty("--ey", y.toFixed(2)); };
    if (!window.matchMedia("(pointer:fine)").matches) {
      const spots = [[0, 0], [4, 1], [0, 0], [-4, 1], [0, -2]];
      let n = 0;
      const t = setInterval(() => { n++; avatars.forEach((el, i) => look(el, ...spots[(n + i) % spots.length])); }, 1800);
      return () => clearInterval(t);
    }
    let raf = 0;
    const move = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const boxes = avatars.map((el) => el.getBoundingClientRect());
        boxes.forEach((r, i) => {
          if (r.bottom < 0 || r.top > innerHeight) return;
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.43);
          const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 5.5;
          look(avatars[i], (dx / d) * k, (dy / d) * k);
        });
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [rootRef]);
}

/* Custom cursor with contextual label (desktop, fine-pointer only) */
function CustomCursor() {
  const ref = useRef(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia("(pointer:fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    document.body.classList.add("has-custom-cursor");
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const cur = { ...pos };
    let raf;
    const loop = () => {
      cur.x += (pos.x - cur.x) * 0.2;
      cur.y += (pos.y - cur.y) * 0.2;
      if (ref.current) ref.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    const move = (e) => {
      pos.x = e.clientX; pos.y = e.clientY; setOn(true);
      const t = e.target.closest?.("[data-cursor]");
      setLabel(t ? t.getAttribute("data-cursor") : "");
    };
    const leave = () => setOn(false);
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      window.removeEventListener("blur", leave);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className={`cursor-dot ${on ? "on" : ""} ${label ? "labeled" : ""}`}>
      <span>{label}</span>
    </div>
  );
}

/* Flowing topographic contour lines (hero background canvas) */
function FlowLines() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer:fine)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0;
    const m = { x: 0, y: 0, active: false };
    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      m.x = x; m.y = y; m.active = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
    };
    const resize = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const lines = w < 640 ? 9 : 14;
      const step = w < 640 ? 12 : 8;
      for (let l = 0; l < lines; l++) {
        const baseY = (h * (l + 0.5)) / lines;
        const amp = h * 0.05 + (l % 3) * h * 0.02;
        const ph = l * 0.6;
        ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
          let y = baseY + Math.sin(x * 0.004 + t * 0.0009 + ph) * amp + Math.sin(x * 0.0016 - t * 0.0006) * amp * 0.5;
          if (fine && m.active) {
            const dx = x - m.x, dy = baseY - m.y, d = Math.hypot(dx, dy);
            if (d < 150) y += (baseY - m.y) * (1 - d / 150) * 0.45;
          }
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(26,23,20," + (0.05 + l * 0.012) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };
    const loop = (t) => { draw(t); raf = requestAnimationFrame(loop); };
    resize();
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);
    if (fine) window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none -z-10" />;
}

/* Infinite marquee band */
function Marquee({ text, dark = false, reverse = false, speed = "30s" }) {
  const phrase = (
    <span className="inline-flex items-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="inline-flex items-center font-display font-extrabold uppercase tracking-[-0.01em] text-[clamp(1.5rem,4vw,2.75rem)]">
          {text}<span className="accent mx-5 sm:mx-8 font-normal">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className={`marquee ${reverse ? "rev" : ""} py-5 sm:py-7 border-y ${dark ? "bg-[#1A1714] text-[#F3EEE3] border-[#F3EEE3]/15" : "bg-[#F3EEE3] text-[#1A1714] border-[#1A1714]/15"}`} style={{ ["--mq"]: speed }}>
      <div className="marquee-track">
        <span aria-hidden="false">{phrase}</span>
        <span aria-hidden="true">{phrase}</span>
      </div>
    </div>
  );
}

/* Magnetic wrapper (desktop) */
function Magnetic({ children, strength = 0.3, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer:fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };
    const reset = () => { el.style.transform = ""; };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", reset);
    return () => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", reset); };
  }, [strength]);
  return <span ref={ref} className={`magnetic inline-block ${className}`}>{children}</span>;
}

/* Drag-to-scroll for the gallery filmstrip */
function useDragScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false, startX = 0, startScroll = 0, moved = false;
    const onDown = (e) => { down = true; moved = false; startX = e.pageX; startScroll = el.scrollLeft; el.classList.add("dragging"); };
    const onMove = (e) => { if (!down) return; const dx = e.pageX - startX; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = startScroll - dx; };
    const onUp = () => { down = false; el.classList.remove("dragging"); };
    const onClick = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);
  return ref;
}

/* Draggable gallery filmstrip */
function Filmstrip() {
  const ref = useDragScroll();
  return (
    <div ref={ref} data-cursor="Drag" className="filmstrip flex gap-3 lg:gap-4 overflow-x-auto pb-2 select-none">
      {GALLERY.map((g, i) => (
        <figure key={g.src} className={`group relative shrink-0 h-[320px] sm:h-[390px] overflow-hidden border border-[#1A1714]/15 bg-[#E9E3D4] ${g.wide ? "aspect-[1200/712]" : "w-[240px] sm:w-[292px]"}`}>
          <img src={g.src} alt={g.alt} loading="lazy" draggable="false"
            className="w-full h-full object-cover pointer-events-none transition-transform duration-700 ease-out group-hover:scale-105" />
          <figcaption className="absolute bottom-0 left-0 bg-[#F3EEE3] px-3 py-1.5 font-display text-xs font-medium">
            {String(i + 1).padStart(2, "0")} <span className="serif text-sm ml-1">{g.caption}</span>
          </figcaption>
        </figure>
      ))}
      <a href={IG_URL} target="_blank" rel="noreferrer" draggable="false"
        className="shrink-0 w-[240px] sm:w-[292px] h-[320px] sm:h-[390px] bg-[#1A1714] text-[#F3EEE3] p-6 flex flex-col justify-between">
        <span className="serif text-4xl leading-none">More cuts on Instagram</span>
        <span className="font-display text-sm">@barclay.barbeiro →</span>
      </a>
    </div>
  );
}
