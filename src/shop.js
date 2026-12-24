// Everything the shop may need to change lives in this file.

// Public "Appointment Hotline" from the bio of instagram.com/barclay.barbeiro
export const WA_NUMBER = "6282246862021";
export const WA_DISPLAY = "+62 822-4686-2021";
export const IG_URL = "https://www.instagram.com/barclay.barbeiro/";
export const MAPS_URL = "https://maps.app.goo.gl/vhq7HuJ8Ua6GteiU7";

/*
  THE TEAM
  - Someone left?      set active: false. Card, hero line-up, dropdown and barber count all update.
  - Someone new?       copy a row, change name / services / look.
  - `look` is a drawn character, not a portrait. Options are listed in Avatar.jsx.
*/
const TEAM = [
  { id: "DK",   active: true, services: [{ label: "Full Services", price: 100000 }],
    look: { skin: "tan",   hair: "cap",     top: "cream",  pose: "wave",     mouth: "grin" } },
  { id: "KAY",  active: true, services: [{ label: "Only Cut", price: 70000 }, { label: "Full Services", price: 90000 }],
    look: { skin: "light", hair: "sidepart", top: "ink",   pose: "scissors", mouth: "smile", glasses: "square" } },
  { id: "UYA",  active: true, services: [{ label: "Full Services", price: 70000 }],
    look: { skin: "tan",   hair: "fringe",  top: "stripe", pose: "palms",    mouth: "open" } },
  { id: "ALDI", active: true, services: [{ label: "Full Services", price: 70000 }],
    look: { skin: "light", hair: "quiff",   top: "rust",   pose: "point",    mouth: "smirk" } },
  { id: "RAN",  active: true, services: [{ label: "Full Services", price: 100000 }],
    look: { skin: "deep",  hair: "curly",   top: "ink",    pose: "comb",     mouth: "grin",  glasses: "round" } },
  { id: "AFAN", active: true, services: [{ label: "Full Services", price: 100000 }],
    look: { skin: "tan",   hair: "curtain", top: "stone",  pose: "clipper",  mouth: "smile", beard: "goatee" } },
];

export const BARBERS = TEAM.filter((b) => b.active);

export const formatIDR = (n) => "Rp " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const lowest = (label) => {
  const prices = BARBERS.flatMap((b) => b.services).filter((s) => s.label === label).map((s) => s.price);
  return prices.length ? Math.min(...prices) : null;
};

export const SERVICES = [
  { title: "Only Cut", tag: "cut + styling" },
  { title: "Full Services", tag: "cut + wash + hot towel + style" },
]
  .map((s) => ({ ...s, from: lowest(s.title) }))
  .filter((s) => s.from !== null);

// Default booking choice, so a booking never depends on one person still being on the team.
export const ANY = "ANY";
export const ANY_LABEL = "Any available barber";

export const servicesFor = (barberId) => {
  const b = BARBERS.find((x) => x.id === barberId);
  return b
    ? b.services.map((s) => `${s.label} - ${formatIDR(s.price)}`)
    : SERVICES.map((s) => `${s.title} - from ${formatIDR(s.from)}`);
};

/*
  OPENING HOURS, from the shop's own poster (Instagram, 8 Dec 2026):
  open every day 12-21, Friday 14-21, Saturday 12-19.
  Keys are JS weekdays: 0 = Sunday ... 6 = Saturday.
*/
const WEEK = { 0: [12, 21], 1: [12, 21], 2: [12, 21], 3: [12, 21], 4: [12, 21], 5: [14, 21], 6: [12, 19] };

export const HOURS_ROWS = [
  { label: "Sunday to Thursday", days: [0, 1, 2, 3, 4] },
  { label: "Friday", days: [5] },
  { label: "Saturday", days: [6] },
].map((r) => ({ ...r, time: WEEK[r.days[0]].map((h) => `${h}:00`).join(" to ") }));

// Balikpapan is UTC+8 all year. Read the shop's clock, not the visitor's.
export const shopNow = () => {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay(), hour: d.getUTCHours() };
};

export const openStatus = () => {
  const { day, hour } = shopNow();
  const [open, close] = WEEK[day];
  if (hour >= open && hour < close) return { open: true, text: `Open now, until ${close}:00` };
  if (hour < open) return { open: false, text: `Opens today at ${open}:00` };
  return { open: false, text: `Closed now, opens tomorrow at ${WEEK[(day + 1) % 7][0]}:00` };
};

// Hourly slots for a yyyy-mm-dd date. Hours already gone today are dropped.
export const slotsFor = (iso) => {
  const now = shopNow();
  const [open, close] = WEEK[iso ? new Date(`${iso}T00:00:00Z`).getUTCDay() : 0];
  const first = iso === now.iso ? Math.max(open, now.hour + 1) : open;
  return Array.from({ length: Math.max(0, close - first) }, (_, i) => `${first + i}:00`);
};
