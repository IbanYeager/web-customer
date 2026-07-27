# 🎨 PROMPT REDESIGN TOTAL UI — TUNAS TOYOTA SHOWROOM DIGITAL

## 📋 Ringkasan Proyek

**Proyek:** Website Showroom Digital Tunas Toyota Kiaracondong  
**Tujuan:** Redesign total UI semua halaman dengan tampilan yang **segar, modern, premium, dan berbeda total dari desain saat ini**  
**Prioritas Utama:** Responsif untuk mobile (mobile-first) + desktop yang elegan

---

## 🚫 Desain Saat Ini (YANG HARUS DIHINDARI)

Desain saat ini menggunakan:
- Tema gelap navy dengan aksen merah Toyota
- Glassmorphism berlebihan (blur, transparansi)
- Bottom navigation berbentuk kapsul
- Efek floating orb dan mesh gradient di background
- Banyak micro-animasi idle (bounce, pulse, shimmer)
- Header sticky dengan efek glass
- Card dengan border dan shadow bertumpuk
- Warna merah tua (#d6182a) sebagai primary

**JANGAN tiru elemen-elemen di atas. Buat desain yang benar-benar baru dan berbeda.**

---

## 🎯 ARAH DESAIN BARU (Pilih Salah Satu atau Kombinasi)

### Opsi A: "Luxury Minimalist" (Rekomendasi)
- **Palet:** Putih bersih (#FAFAFA), abu-abu hangat (#F5F5F0), aksen emas/mustard (#C9A84C) atau hijau forest (#2D6A4F)
- **Tipografi:** Serif elegan (Playfair Display) untuk judul, sans-serif clean (Inter) untuk body
- **Karakter:** Ruang negatif luas, tipografi besar, grid asimetris, foto full-bleed
- **Inspirasi:** Apple, Mercedes-Benz, Lexus, website fashion premium

### Opsi B: "Bold & Vibrant"
- **Palet:** Latar gelap (#0A0A0A) dengan aksen neon (#00F5D4, #FF3366, #7B2FF7)
- **Tipografi:** Sans-serif geometric bold (Space Grotesk, Plus Jakarta Sans)
- **Karakter:** Gradien berani, bentuk geometris besar, overlap, glitch effect minimal
- **Inspirasi:** Website mobil sport, Balenciaga, Nike, Spotify

### Opsi C: "Nature & Organic"
- **Palet:** Krem (#F5F0EB), terracotta (#D4764A), olive (#6B8E4E), navy lembut (#1B3A4B)
- **Tipografi:** Sans-serif hangat (Nunito, DM Sans) dengan aksen handwriting
- **Karakter:** Ilustrasi custom, bentuk organik/rounded, bayangan lembut, tekstur natural
- **Inspirasi:** Aesop, Patagonia, website sustainable brand

---

## 📐 PRINSIP DESAIN

1. **Mobile-First:** Semua komponen harus sempurna di layar 320px-430px
2. **Hierarki Visual Jelas:** Satu fokus utama per halaman, gunakan ukuran dan kontras
3. **Konsistensi:** Sistem desain seragam (spacing 4/8/12/16/24/32/48/64px, border-radius konsisten)
4. **Aksesibilitas:** Kontras warna memadai, target sentuh minimal 44px, font size minimal 14px body
5. **Performa:** Minimal animasi, optimasi gambar, hindari CSS/JS berlebihan
6. **Storytelling:** Setiap halaman bercerita, bukan sekadar daftar informasi

---

## 🧩 HALAMAN YANG HARUS DIREDESIGN

### 1. Beranda (index.html) — Halaman Paling Penting
- **Hero Section:** Full-screen visual dengan headline besar, tanpa carousel otomatis. Gunakan foto showroom/mobil berkualitas tinggi sebagai background. CTA jelas dan menonjol.
- **Value Proposition:** 3-4 poin unik (resmi, kredit mudah, tukar tambah, layanan purna jual) dalam grid atau card horizontal
- **Katalog Preview:** Grid 2-4 mobil unggulan dengan foto besar, nama, harga mulai, CTA "Lihat Detail"
- **Testimonial:** 1-2 testimoni kuat dengan foto asli (bukan ikon), bukan slider horizontal
- **Lokasi & CTA:** Peta statis atau embed Google Maps, jam operasional, tombol "Hubungi Kami"
- **Footer:** Minimalis dengan logo, nav links, sosial media, copyright

### 2. Katalog Mobil (mobil.html)
- **Header:** Judul besar + search bar yang elegan
- **Filter:** Horizontal chip atau dropdown minimalis, bukan scroll horizontal
- **Grid Mobil:** 2 kolom (mobile) / 3-4 kolom (desktop). Setiap card: foto besar (3:2 ratio), nama model, badge jenis, harga mulai, tombol "Simulasi Kredit" dan "Detail"
- **Wishlist:** Tombol simpan dengan ikon bookmark/buku, bukan heart
- **Loading State:** Skeleton screen yang halus

### 3. Promo (promo.html)
- **Layout:** List/accordion per paket promo, bukan card grid
- **Setiap Promo:** Nama paket, skema, tabel tenor (bukan card per tenor), tombol "Ajukan"
- **Filter:** Dropdown unit + dropdown paket yang rapi
- **Modal Detail:** Sheet dari bawah (mobile) / modal tengah (desktop) dengan informasi lengkap

### 4. Price List (pricelist.html)
- **Tabel Harga:** Tabel responsif yang bisa di-scroll horizontal, dengan sticky header
- **Grouping:** Per model mobil, dengan sub-baris per tipe/transmisi
- **Search + Filter:** Cepat dan akurat
- **Download:** Tombol download PDF price list

### 5. Merchandise (merchandise.html)
- **Grid Produk:** 2 kolom (mobile) / 3-4 kolom (desktop) dengan foto produk konsisten
- **Card:** Foto (1:1 ratio), nama, harga, stok per cabang (badge kecil), tombol "Tanya Stok"
- **Filter:** Kategori produk (jika ada)

### 6. Kalkulator Kredit (kalkulator.html)
- **Layout:** Dua kolom (kiri: form, kanan: hasil) di desktop, stack di mobile
- **Form:** Slider/input untuk harga, DP, tenor. Desain interaktif dan menyenangkan
- **Hasil:** Visual chart (pie/donut) untuk komposisi pembayaran, tabel simulasi per tenor
- **CTA:** "Ajukan Kredit" atau "Konsultasi"

### 7. Configurator (configurator.html)
- **Visual:** Foto mobil besar di atas, bisa di-zoom
- **Pilihan:** Warna (palette bulat), velg, interior (gallery thumbnails)
- **Info:** Harga update real-time, spesifikasi singkat
- **Bottom Bar:** Sticky di bawah dengan harga total + CTA "Simpan" / "Tanya Sales"

### 8. Halaman Lainnya (compare, tradein, tracking, garasi, olx, service)
- **Compare:** Side-by-side dengan tabel perbandingan yang rapi, drag untuk reorder
- **Trade-in:** Form multi-step (step indicator), upload foto dengan preview
- **Tracking:** Timeline vertikal dengan status, progress bar
- **Garasi:** Grid wishlist dengan opsi hapus, tombol "Bandingkan" / "Simulasi"
- **OLX:** Grid mobil bekas dengan foto, harga, lokasi, tombol "Detail"
- **Service:** Form booking dengan date picker, pilihan layanan

---

## 🎨 SPESIFIKASI DESAIN TEKNIS

### Warna
- Pilih palet baru yang **sama sekali berbeda** dari merah-hitam saat ini
- Maksimal 3 warna utama + 2 aksen
- Sediakan mode terang (default) dan mode gelap (opsional)

### Tipografi
- Gunakan Google Fonts yang berbeda dari Inter + Sora
- Kombinasi: 1 font display (judul besar) + 1 font body
- Ukuran: heading (32-48px), subheading (20-24px), body (15-16px), caption (12-13px)

### Spacing & Layout
- Gunakan sistem spacing 4px base (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80)
- Padding konten: 16px (mobile), 32px (tablet), 48px (desktop)
- Max width konten: 1200px

### Komponen UI
- **Button:** Pill atau rounded rectangle, dengan hover state jelas, ukuran minimal 44px height
- **Card:** Border-radius 12-16px, shadow lembut, tanpa border (kecuali perlu)
- **Input:** Minimalis, border-bottom style atau filled dengan label floating
- **Navigation Mobile:** Bottom tab bar atau hamburger menu (bukan kapsul)
- **Navigation Desktop:** Top navbar fixed dengan dropdown mega menu
- **Modal:** Bottom sheet (mobile) / centered modal (desktop)
- **Loading:** Skeleton screen dengan animasi halus

### Responsivitas
- **Mobile (320-767px):** 1 kolom, bottom nav, full-width
- **Tablet (768-1023px):** 2 kolom, top nav atau hamburger
- **Desktop (1024px+):** Multi-kolom, top navbar, sidebar opsional

---

## 📁 STRUKTUR FILE YANG DIHARAPKAN

```
styles/
  redesign.css          # Semua styling baru (ganti total)
  redesign-variables.css # Design tokens (warna, font, spacing)

js/
  redesign-layout.js    # Layout & navigasi baru
  redesign-animations.js # Animasi minimal & intersection observer

images/
  (ganti dengan foto berkualitas tinggi, hindari gambar dari API eksternal)
```

---

## ✅ KRITERIA KEBERHASILAN

1. **Tidak ada kemiripan** dengan desain lama (warna, layout, komponen)
2. **Mobile-first:** Semua halaman nyaman digunakan di HP dengan satu tangan
3. **Cepat:** Waktu muat < 2 detik, tanpa animasi berlebihan
4. **Konsisten:** Setiap halaman terasa bagian dari satu sistem desain
5. **Profesional:** Tampil sebagai dealer resmi Toyota yang terpercaya
6. **Aksesibel:** Tombol cukup besar, kontras baik, font readable

---

## 🚀 CARA MEMULAI

1. Buat file `styles/redesign.css` — mulai dari design tokens (warna, font, spacing)
2. Buat layout dasar: header, main content, footer
3. Kerjakan halaman per halaman, mulai dari **Beranda (index.html)**
4. Uji di Chrome DevTools dengan ukuran layar 375px (iPhone), 768px (iPad), 1280px (Desktop)
5. Iterasi berdasarkan feedback

---

> **Catatan:** Prompt ini bisa digunakan untuk:
> - Dikerjakan sendiri dengan panduan di atas
> - Diberikan ke AI coding assistant (seperti BLACKBOXAI, Claude, ChatGPT, dll)
> - Diberikan ke desainer/developer freelance sebagai brief
>
> **Selamat mendesain! 🎉**
