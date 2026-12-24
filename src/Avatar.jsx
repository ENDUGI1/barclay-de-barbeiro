import { useId } from "react";

/*
  Hand-drawn SVG characters in the spirit of phone avatars. No image files.

  look = {
    skin:    "light" | "tan" | "deep"
    hair:    "cap" | "sidepart" | "fringe" | "quiff" | "curly" | "curtain"
    top:     "ink" | "cream" | "rust" | "stone" | "stripe"
    pose:    "wave" | "palms" | "point" | "scissors" | "comb" | "clipper"
    mouth:   "smile" | "grin" | "open" | "smirk"
    glasses: "square" | "round"   (optional)
    beard:   "goatee"             (optional)
  }
  Eyes follow the pointer through the --ex / --ey variables set by useAvatarEyes in App.jsx.
*/

const SKIN = {
  light: { hi: "#FFDDBB", base: "#F0BE94", lo: "#D59A6E", deep: "#B0744D", blush: "#E88F72" },
  tan:   { hi: "#F3C89E", base: "#DDA376", lo: "#BC7E53", deep: "#955E3A", blush: "#D27755" },
  deep:  { hi: "#DDAA7E", base: "#BF8559", lo: "#98633D", deep: "#74482A", blush: "#B4613F" },
};

const TOP = {
  ink:    { hi: "#45403A", base: "#26221E", lo: "#12100E", rib: "#0D0B0A" },
  cream:  { hi: "#FFFDF6", base: "#F1EADB", lo: "#CFC5B0", rib: "#DCD2BE" },
  rust:   { hi: "#D4714A", base: "#B4532B", lo: "#83381A", rib: "#8F3F1F" },
  stone:  { hi: "#A9A394", base: "#837D70", lo: "#5B564C", rib: "#665F54" },
  stripe: { hi: "#45403A", base: "#26221E", lo: "#12100E", rib: "#0D0B0A" },
};

const HAIR = { hi: "#5A4A3E", base: "#2A211B", lo: "#0E0A08" };

export default function Avatar({ look, crop = "bust", className = "", title }) {
  const uid = useId().replace(/:/g, "");
  const id = (n) => `${n}-${uid}`;
  const url = (n) => `url(#${id(n)})`;
  const s = SKIN[look.skin];
  const t = TOP[look.top];

  return (
    <svg
      viewBox={crop === "face" ? "68 34 264 330" : "0 0 400 500"}
      preserveAspectRatio="xMidYMax slice"
      className={`av ${className}`}
      data-av=""
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={id("skin")} cx=".4" cy=".3" r=".78">
          <stop offset="0" stopColor={s.hi} /><stop offset=".55" stopColor={s.base} /><stop offset="1" stopColor={s.lo} />
        </radialGradient>
        <linearGradient id={id("limb")} x1="0" x2="1">
          <stop offset="0" stopColor={s.hi} /><stop offset=".5" stopColor={s.base} /><stop offset="1" stopColor={s.lo} />
        </linearGradient>
        <linearGradient id={id("neck")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.deep} /><stop offset=".55" stopColor={s.lo} /><stop offset="1" stopColor={s.base} />
        </linearGradient>
        <radialGradient id={id("blush")}>
          <stop offset="0" stopColor={s.blush} stopOpacity=".5" /><stop offset="1" stopColor={s.blush} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("top")} cx=".36" cy=".12" r=".95">
          <stop offset="0" stopColor={t.hi} /><stop offset=".45" stopColor={t.base} /><stop offset="1" stopColor={t.lo} />
        </radialGradient>
        <radialGradient id={id("hair")} cx=".36" cy=".18" r=".9">
          <stop offset="0" stopColor={HAIR.hi} /><stop offset=".45" stopColor={HAIR.base} /><stop offset="1" stopColor={HAIR.lo} />
        </radialGradient>
        <linearGradient id={id("fade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={HAIR.base} /><stop offset=".45" stopColor={HAIR.base} stopOpacity=".72" /><stop offset="1" stopColor={HAIR.base} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("iris")} cx=".5" cy=".7" r=".7">
          <stop offset="0" stopColor="#8A5A36" /><stop offset=".6" stopColor="#4A2C19" /><stop offset="1" stopColor="#24140B" />
        </radialGradient>
        <linearGradient id={id("steel")} x1="0" x2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".45" stopColor="#C9C6BF" /><stop offset="1" stopColor="#8C8880" />
        </linearGradient>
        <pattern id={id("pin")} width="13" height="13" patternUnits="userSpaceOnUse">
          <rect x="6" width="1.6" height="13" fill="#F3EEE3" opacity=".72" />
        </pattern>
        <clipPath id={id("eyeL")}><ellipse cx="164" cy="214" rx="18" ry="20" /></clipPath>
        <clipPath id={id("eyeR")}><ellipse cx="236" cy="214" rx="18" ry="20" /></clipPath>
      </defs>

      <Torso look={look} t={t} url={url} />

      <g transform="translate(-22 -4) scale(1.110)">
      <g className="av-head">
        <Ears s={s} url={url} />
        {look.hair === "curly" && <HairBack url={url} />}
        <path d="M118 196C116 128 150 96 200 96s84 32 82 100c-1 66-34 124-82 124s-81-58-82-124Z" fill={url("skin")} />
        <Face look={look} s={s} url={url} />
        <Hair kind={look.hair} url={url} t={t} />
        {look.glasses && <Glasses kind={look.glasses} />}
      </g>
      </g>

      {crop !== "face" && <Pose kind={look.pose} s={s} t={t} url={url} />}
    </svg>
  );
}

function Torso({ look, t, url }) {
  const body = "M34 500C38 430 78 396 148 376c14 22 90 22 104 0 70 20 110 54 114 124Z";
  return (
    <g>
      <path d="M162 292h76v70c0 34-76 34-76 0Z" fill={url("neck")} />
      <path d={body} fill={url("top")} />
      {look.top === "stripe" && <path d={body} fill={url("pin")} />}
      <path d="M146 376c16 32 92 32 108 0" fill="none" stroke={t.rib} strokeWidth="11" strokeLinecap="round" />
      <path d="M146 372c16 30 92 30 108 0" fill="none" stroke={t.hi} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 500c-2-26 2-46 10-62M308 500c2-26-2-46-10-62" fill="none" stroke={t.lo} strokeWidth="4" strokeLinecap="round" opacity=".55" />
    </g>
  );
}

function Ears({ s, url }) {
  return (
    <g>
      {[[114, 1], [286, -1]].map(([x, d]) => (
        <g key={x}>
          <ellipse cx={x} cy="218" rx="17" ry="25" fill={url("skin")} />
          <path d={`M${x - 5 * d} 206c${-6 * d} 8 ${-4 * d} 20 ${4 * d} 26`} fill="none" stroke={s.deep} strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

function Eye({ cx, clip, url }) {
  return (
    <g clipPath={clip}>
      <ellipse cx={cx} cy="214" rx="18" ry="20" fill="#FFFDF9" />
      <ellipse cx={cx} cy="198" rx="20" ry="9" fill="#1A1714" opacity=".12" />
      <g className="av-pupil">
        <circle cx={cx} cy="215" r="12.5" fill={url("iris")} />
        <circle cx={cx} cy="215" r="6.4" fill="#0B0605" />
        <circle cx={cx - 4.5} cy="209.5" r="4" fill="#fff" />
        <circle cx={cx + 4.5} cy="220" r="1.8" fill="#fff" opacity=".7" />
      </g>
    </g>
  );
}

function Face({ look, s, url }) {
  const brow = look.mouth === "smirk";
  return (
    <g>
      <ellipse cx="146" cy="256" rx="24" ry="17" fill={url("blush")} />
      <ellipse cx="254" cy="256" rx="24" ry="17" fill={url("blush")} />

      {/* Nose */}
      <path d="M184 252c-2 11 7 15 16 15s18-4 16-15c-1-8-8-13-16-13s-15 5-16 13Z" fill={s.lo} opacity=".55" />
      <ellipse cx="198" cy="248" rx="12" ry="9.5" fill={s.hi} opacity=".85" />

      <Mouth kind={look.mouth} s={s} />
      {look.beard === "goatee" && (
        <g fill={HAIR.base}>
          <path d="M170 276c10-9 22-9 30-4 8-5 20-5 30 4-10 1-20 1-30-1-10 2-20 2-30 1Z" opacity=".92" />
          <path d="M182 306c8 6 28 6 36 0 3 10-4 19-18 19s-21-9-18-19Z" opacity=".94" />
        </g>
      )}

      <g className="av-eyes">
        <Eye cx={164} clip={url("eyeL")} url={url} />
        <Eye cx={236} clip={url("eyeR")} url={url} />
        <path d="M145 207c5-14 33-16 38-1M217 206c5-15 33-13 38 1" fill="none" stroke="#1A1310" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      <g className="av-brows" fill="none" stroke={HAIR.base} strokeWidth="9.5" strokeLinecap="round">
        <path d="M144 183c9-9 26-11 38-4" />
        <path d={brow ? "M218 171c12-9 29-8 39 3" : "M218 179c12-7 29-5 38 4"} />
      </g>
    </g>
  );
}

function Mouth({ kind, s }) {
  if (kind === "smile") {
    return <path d="M172 285c14 17 42 17 56 0" fill="none" stroke={s.deep} strokeWidth="6" strokeLinecap="round" />;
  }
  if (kind === "smirk") {
    return <path d="M176 290c16 9 38 5 52-12" fill="none" stroke={s.deep} strokeWidth="6" strokeLinecap="round" />;
  }
  const deep = kind === "open";
  const d = deep
    ? "M170 278c18 5 42 5 60 0 1 22-10 38-30 38s-31-16-30-38Z"
    : "M168 279c20 6 44 6 64 0-3 18-14 28-32 28s-29-10-32-28Z";
  return (
    <g>
      <path d={d} fill="#5A1F1A" />
      {deep && <ellipse cx="200" cy="309" rx="15" ry="7" fill="#D4695C" />}
      <path d={deep ? "M173 280c17 5 37 5 54 0l-1 9c-15 4-37 4-52 0Z" : "M172 281c18 5 38 5 56 0l-3 10c-14 4-36 4-50 0Z"} fill="#fff" />
    </g>
  );
}

const CURLS = [
  [112, 176, 22], [104, 146, 25], [116, 112, 27], [142, 84, 28], [174, 67, 28], [208, 62, 28], [242, 72, 28],
  [272, 96, 27], [290, 130, 26], [292, 166, 22], [146, 118, 25], [178, 104, 26], [212, 102, 26], [246, 112, 25], [272, 134, 20], [128, 140, 20],
];

function HairBack({ url }) {
  return <path d="M108 186C98 112 136 60 202 58s108 54 92 128Z" fill={url("hair")} />;
}

function Hair({ kind, url, t }) {
  const shine = { fill: "none", stroke: "#fff", strokeLinecap: "round" };
  const sides = (
    <g fill={url("fade")}>
      <path d="M112 128c12-8 22-10 30-8-14 18-18 46-20 92-10-4-20-44-10-84Z" />
      <path d="M288 128c-12-8-22-10-30-8 14 18 18 46 20 92 10-4 20-44 10-84Z" />
    </g>
  );
  switch (kind) {
    case "cap":
      return (
        <g>
          {sides}
          <path d="M108 170C104 92 146 54 200 54s96 38 92 116c-28-18-156-18-184 0Z" fill={url("top")} />
          <path d="M200 54c-20 20-30 60-30 104M200 54c20 20 30 60 30 104" fill="none" stroke={t.lo} strokeWidth="2.5" opacity=".7" />
          <circle cx="200" cy="55" r="7" fill={t.lo} />
          <g fill="none" stroke="#1A1714" strokeWidth="3.6" strokeLinejoin="round">
            <path d="M191 98h9a7.5 7.5 0 0 1 0 15h-9Z" /><path d="M191 117h12a9.500 9.500 0 0 1 0 19h-12Z" />
          </g>
          <path d="M96 176c26-34 182-34 208 0 4 13-12 17-30 11-44-13-104-13-148 0-18 6-34 2-30-11Z" fill="#26221E" />
          <path d="M112 172c34-22 142-22 176 0" {...shine} strokeOpacity=".22" strokeWidth="4" />
        </g>
      );
    case "sidepart":
      return (
        <g>
          {sides}
          <path d="M108 168C98 96 142 58 208 60c62 2 98 42 84 108-6-20-14-32-26-40-36 14-84 12-114-8-10 16-30 24-44 48Z" fill={url("hair")} />
          <path d="M152 120c6-20 18-36 36-48" fill="none" stroke={HAIR.lo} strokeWidth="4" strokeLinecap="round" />
          <path d="M182 92c26-12 58-8 80 14M176 110c28-10 58-8 84 6" {...shine} strokeOpacity=".16" strokeWidth="6" />
        </g>
      );
    case "fringe":
      return (
        <g>
          {sides}
          <path d="M106 184C92 104 136 56 204 56s110 48 92 128c-4-14-10-24-18-32-2 12-10 20-22 24 0-12-4-20-10-26-4 14-14 22-28 26 2-12-2-20-8-26-6 14-18 22-32 24 2-10-2-18-8-24-6 12-16 18-28 20 0-8-2-14-6-20-14 10-24 20-30 34Z" fill={url("hair")} />
          <path d="M138 104c14-18 34-26 54-26M214 80c22 2 40 12 52 28M168 122c8-16 20-24 34-28" {...shine} strokeOpacity=".16" strokeWidth="6" />
        </g>
      );
    case "quiff":
      return (
        <g>
          {sides}
          <path d="M116 146C94 84 146 30 222 40c62 6 88 54 66 106-10-20-26-28-48-28-42-2-84 2-124 28Z" fill={url("hair")} />
          <path d="M140 112c12-32 44-52 80-50M166 108c14-22 40-34 70-30M200 104c14-14 34-20 58-14" {...shine} strokeOpacity=".17" strokeWidth="6" />
          <path d="M262 56c14 10 22 24 24 42" {...shine} strokeOpacity=".1" strokeWidth="6" />
        </g>
      );
    case "curly":
      return (
        <g>
          {CURLS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={url("hair")} />)}
          {CURLS.slice(1, 14).map(([x, y, r]) => (
            <path key={`h${x}-${y}`} d={`M${x - r * 0.5} ${y - r * 0.1}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.62}-${r * 0.42}`} {...shine} strokeOpacity=".2" strokeWidth="3.5" />
          ))}
        </g>
      );
    default: // curtain
      return (
        <g>
          {sides}
          <path d="M206 58C150 44 100 82 102 146c0 18 4 32 12 44 0-10 4-16 12-20 2 6 2 12 0 18 24-14 52-34 68-62 10-18 14-42 12-68Z" fill={url("hair")} />
          <path d="M196 58c60-14 106 26 104 90 0 18-4 32-12 44 0-10-4-16-12-20-2 6-2 12 0 18-24-14-50-36-66-64-10-18-16-42-14-68Z" fill={url("hair")} />
          <path d="M184 78c-32 6-56 28-62 62M186 102c-20 8-38 24-48 46M218 78c32 6 56 28 62 62M216 102c20 8 38 24 48 46" {...shine} strokeOpacity=".16" strokeWidth="6" />
        </g>
      );
  }
}

function Glasses({ kind }) {
  const r = kind === "round" ? 30 : 13;
  const h = kind === "round" ? 60 : 50;
  const y = 214 - h / 2;
  return (
    <g fill="none" stroke="#14110F" strokeWidth="6.5">
      <rect x="134" y={y} width="60" height={h} rx={r} fill="#fff" fillOpacity=".14" />
      <rect x="206" y={y} width="60" height={h} rx={r} fill="#fff" fillOpacity=".14" />
      <path d="M194 210c4-5 8-5 12 0M134 208l-20-4M266 208l20-4" strokeLinecap="round" />
      <path d="M146 228l18-26M218 228l18-26" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

/* Hands. Origin is the centre of the palm; fingers point up. */
function Arm({ s, t, url }) {
  return (
    <g>
      <rect x="-19" y="20" width="38" height="190" rx="18" fill={url("limb")} />
      <path d="M-34 104c20-10 48-10 68 0l8 130h-84Z" fill={url("top")} />
      <path d="M-34 104c20-10 48-10 68 0" fill="none" stroke={t.rib} strokeWidth="7" strokeLinecap="round" />
      <path d="M-17 34c10 7 24 7 34 0" fill="none" stroke={s.deep} strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function OpenHand({ s, url }) {
  const fingers = [[-24, 44, -12], [-8, 54, -4], [9, 52, 4], [25, 40, 13]];
  return (
    <g>
      <rect x="-9" y="-38" width="18" height="46" rx="9" transform="translate(-31 10) rotate(-48)" fill={url("limb")} />
      {fingers.map(([x, len, rot]) => (
        <rect key={x} x="-8.500" y={-len} width="17" height={len + 16} rx="8.500" transform={`translate(${x} -16) rotate(${rot})`} fill={url("limb")} />
      ))}
      <rect x="-34" y="-28" width="68" height="66" rx="27" fill={url("skin")} />
      <path d="M-22 -4c14 8 30 6 42-6M-20 12c10-2 18 2 24 12" fill="none" stroke={s.deep} strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Fist({ s, url, children, index = false }) {
  return (
    <g>
      <rect x="-31" y="-30" width="62" height="64" rx="25" fill={url("skin")} />
      {children}
      {index && <rect x="-29" y="-84" width="19" height="74" rx="9.500" fill={url("limb")} />}
      {[-27, -11, 5, 20].map((y, i) => (index && i === 0 ? null : (
        <g key={y}>
          <rect x="-33" y={y} width="50" height="17" rx="8.500" fill={url("limb")} />
          <path d={`M-26 ${y + 16.5}h36`} stroke={s.deep} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
        </g>
      )))}
      <rect x="-9" y="-24" width="19" height="48" rx="9.500" transform={index ? "translate(12 -4) rotate(-62)" : "translate(20 -2) rotate(16)"} fill={url("limb")} />
    </g>
  );
}

function Pose({ kind, s, t, url }) {
  const p = { s, t, url };
  if (kind === "wave") {
    return (
      <g transform="translate(74 368) rotate(-10)"><g className="av-hand av-wave"><Arm {...p} /><OpenHand {...p} /></g></g>
    );
  }
  if (kind === "palms") {
    return (
      <g>
        <g transform="translate(68 380) rotate(-15) scale(-1.080 1.080)"><g className="av-hand av-push"><Arm {...p} /><OpenHand {...p} /></g></g>
        <g transform="translate(334 370) rotate(15) scale(1.080)"><g className="av-hand av-push"><Arm {...p} /><OpenHand {...p} /></g></g>
      </g>
    );
  }
  const right = "translate(340 384) rotate(11) scale(1.060)";
  if (kind === "point") {
    return <g transform={right}><g className="av-hand av-wave"><Arm {...p} /><Fist {...p} index /></g></g>;
  }
  return (
    <g transform={right}>
      <g className="av-hand av-lift">
        <Arm {...p} />
        <Fist {...p}>
          {kind === "scissors" && (
            <g>
              <g className="av-blade-a"><path d="M-7 -34 2 -128c6 20 8 56 4 94Z" fill={url("steel")} /></g>
              <g className="av-blade-b"><path d="M7 -34-2 -128c-6 20-8 56-4 94Z" fill={url("steel")} /></g>
              <circle cy="-42" r="5.500" fill="#6E6A63" /><circle cy="-42" r="2" fill="#E9E3D4" />
            </g>
          )}
          {kind === "comb" && (
            <g>
              <path d="M-15 -128h10V22h-10a5 5 0 0 1-5-5v-140a5 5 0 0 1 5-5Z" fill="#1A1714" />
              {Array.from({ length: 13 }, (_, i) => <rect key={i} x="-7" y={-126 + i * 7.2} width="24" height="3.600" rx="1.800" fill="#1A1714" />)}
              <path d="M-15 -120v84" stroke="#fff" strokeOpacity=".25" strokeWidth="2.500" strokeLinecap="round" />
            </g>
          )}
          {kind === "clipper" && (
            <g>
              <path d="M-20 -88h40v100h-40Z" fill="#26221E" />
              <path d="M-20 -88h12v100h-12Z" fill="#fff" fillOpacity=".12" />
              <rect x="-22" y="-104" width="44" height="18" rx="4" fill={url("steel")} />
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-20 + i * 5.3} y="-114" width="3" height="12" rx="1.500" fill="#A5A199" />)}
              <rect x="-5" y="-70" width="10" height="22" rx="5" fill="#B4532B" />
            </g>
          )}
        </Fist>
      </g>
    </g>
  );
}
