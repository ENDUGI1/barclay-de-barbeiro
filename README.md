# BARCLAY DE BARBEIRO

Premium monochrome barbershop website — **Master Barbershop, Balikpapan, Kalimantan Timur**.

Built with **React + Vite + Tailwind CSS**. Single-page, fully responsive, with cinematic
hero entrance, scroll-reveal animations, and a WhatsApp booking flow.

## Fitur

- 🎬 Hero cinematic entrance + scroll-reveal (IntersectionObserver, tanpa library)
- 💈 6 barber cards (DK, KAY, UYA, ALDI, RAN, AFAN) dengan harga per layanan
- 📅 Form booking dinamis → redirect ke WhatsApp dengan pesan otomatis
- 🖤 Cream editorial, avatar SVG gambar sendiri, foto toko asli
- 📱 Mobile responsive, smooth scroll

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Build production

```bash
npm run build      # output ke folder dist/
npm run preview    # preview hasil build
```

## Deploy

Project ini static (Vite). Deploy ke Vercel: import repo ini di
[vercel.com/new](https://vercel.com/new) — framework Vite akan terdeteksi otomatis
(build command `npm run build`, output directory `dist`).

## Konfigurasi

Semua yang sering berubah ada di `src/shop.js`:

- **Barber keluar:** ubah `active: true` jadi `active: false`. Kartu, hero, dropdown, dan jumlah barber ikut berubah.
- **Barber baru:** salin satu baris, ganti nama, harga, dan `look` (pilihan tampilan ada di atas `src/Avatar.jsx`).
- **Jam buka dan slot booking:** `WEEK`
- **Nomor WhatsApp:** `WA_NUMBER` dan `WA_DISPLAY`

Foto toko ada di `public/shop/`.

---

© 2025 BARCLAY DE BARBEIRO
