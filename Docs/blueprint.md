# TECHNICAL BLUEPRINT: WEBSITE SD NEGERI WONOCOLO 4

Dokumen ini adalah cetak biru teknis resmi untuk pengembangan sistem website SD Negeri Wonocolo 4 berbasis Next.js App Router, Tailwind CSS v4, Supabase, dan Vercel dengan estetika **Nestoria Navy-White**. Arsitektur ini dirancang dengan prinsip **Single Source of Truth (SSOT)** dan **Separation of Concerns (SoC)**, sehingga perubahan tema global, bentuk komponen kartu, maupun layout dapat dilakukan dari satu titik konfigurasi terpusat.

---

## 1. Arsitektur Sistem & Tech Stack

| Layer | Teknologi | Peran & Justifikasi |
| :--- | :--- | :--- |
| **Framework** | Next.js 16+ (App Router, Turbopack, React 19, TypeScript) | Server-Side Rendering (SSR) & Incremental Static Regeneration (ISR) untuk performa SEO dan loading cepat institusi pendidikan. |
| **Database** | Supabase (PostgreSQL 15) | Relational database cloud untuk mengelola data profil, guru, fasilitas, program, prestasi, berita, dan dokumen PPID. |
| **Asset Storage** | Supabase Storage Bucket | Hosting foto kegiatan, profil guru, fasilitas, artikel, dan dokumen PPID (PDF). |
| **Styling & Tokens** | Tailwind CSS v4 (`@theme` di `src/app/globals.css`) | Implementasi semantic design tokens terpusat bertema Navy-White yang sepenuhnya decouple dari elemen UI langsung. |
| **Tipografi** | Plus Jakarta Sans (`next/font/google`) | Tipografi tunggal (`--font-plus-jakarta` -> `font-sans`) untuk keterbacaan modern, bersih, dan konsisten lintas perangkat. |
| **Animation Engine** | Framer Motion | Animasi clean bertipe *Nestoria modern institutional* dengan kurva deselerasi halus dan fallback `prefers-reduced-motion`. |
| **Iconography** | Lucide React | Ikon minimalis dengan konsistensi stroke width (`1.5px`). |
| **Deployment** | Vercel Platform | Edge delivery, automated deployment pipeline, dan serverless functions. |

---

## 2. Global Theme & Design Token Architecture (Centralized)

Untuk mencegah modifikasi komponen satu per satu saat ada perubahan visual, seluruh parameter desain diisolasi ke dalam konfigurasi terpusat pada `src/app/globals.css` dan `src/config/theme.config.ts`.

### 2.1. Semantic Color Tokens (`src/app/globals.css` `@theme`)

Semua warna dan tipografi didefinisikan sebagai CSS custom properties di `@theme` pada `src/app/globals.css` dan dipetakan langsung ke utilitas Tailwind CSS v4:

```css
@theme {
  --color-navy-50:  #EDF3F8; /* Surface tint lembut, section soft-navy, badge soft */
  --color-navy-100: #D7E4EE; /* Border kartu halus, divider ringan */
  --color-navy-200: #B7CBDD; /* Teks sekunder di permukaan gelap, focus ring gelap */
  --color-navy-300: #8FB0C9; /* Border tombol outline, aksen muted */
  --color-navy-400: #5F8FAE; /* Aksen ikon sekunder */
  --color-navy-500: #2C7DA0; /* Focus-visible ring terang, selection highlight */
  --color-navy-600: #24618B; /* Eyebrow, label metadata (lolos WCAG AA di light surface) */
  --color-navy-700: #1B4E73; /* Teks sekunder/deskripsi light surface, tombol secondary */
  --color-navy-800: #16405F; /* Hover state tombol primary, teks badge soft/outline */
  --color-navy-900: #12314A; /* Foreground utama, heading, tombol primary, banner navy */
  --color-navy-950: #0A1B2A; /* Background dark-blue section & footer institusional */

  --color-background: #F7F9FC; /* Canvas halaman utama */
  --color-foreground: #12314A; /* Warna teks default */
  --color-surface:    #FFFFFF; /* Surface kartu & header bersih */

  --font-sans: var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif;
}
```

### 2.2. Global Theme Config (`src/config/theme.config.ts`)

File konfigurasi ini mengatur estetika kartu, layout, motion, dan tipografi seluruh website:

```typescript
export const siteTheme = {
  card: {
    baseStyle: "nestoria",
    borderRadius: "rounded-2xl",
    borderWidth: "border",
    borderColor: "border-navy-100",
    shadow:
      "shadow-[0_1px_3px_rgba(10,27,42,0.06)] hover:shadow-[0_8px_24px_rgba(10,27,42,0.10)]",
    transition: "transition-all duration-300 ease-out",
  },
  layout: {
    containerMaxWidth: "max-w-7xl",
    sectionPaddingY: "py-16 md:py-24",
    sectionGap: "space-y-24",
  },
  motion: {
    easing: [0.16, 1, 0.3, 1] as const,
    durationSlow: 0.7,
    durationMedium: 0.5,
    durationFast: 0.25,
    staggerDelay: 0.08,
  },
  typography: {
    headingFont: "font-sans", // Plus Jakarta Sans
    bodyFont: "font-sans",    // Plus Jakarta Sans
  },
} as const;
```

---

## 3. Komponen Layout Modular (Decoupled Layout System)

Setiap elemen halaman dibungkus oleh komponen layout yang independen dari konten:

1. **`Navbar` (`src/components/layout/Navbar.tsx`)**:
   - Header sticky putih (`bg-white`) dengan logo resmi sekolah (`public/logo-sekolah.png`), nama pendek instansi dari Supabase `school_profile`, link & dropdown navigasi dari `src/config/navigation.ts`, serta CTA kanan dan mobile drawer `< 1024px`.
2. **`SectionWrapper` (`src/components/layout/SectionWrapper.tsx`)**:
   - Mengontrol padding seragam, container width (`max-w-7xl`), dan styling header section (`number`, `eyebrow`, `title`, `description`, `actionButton`).
   - Menyediakan pilihan background Navy-White (`default`, `muted`, `soft-navy`, `white`, `dark-blue`, `navy`) dengan kontras teks WCAG AA otomatis untuk permukaan terang maupun gelap.
3. **`BaseCard` (`src/components/ui/BaseCard.tsx`)**:
   - Komponen induk untuk seluruh kartu di website (`FacilityCard`, `ProgramCard`, `ArticleCard`, `StaffCard`).
   - Mengonsumsi `siteTheme.card` secara otomatis sehingga semua kartu memiliki radius (`rounded-2xl`), border (`border-navy-100`), dan hover elevation yang seragam.
4. **`Footer` (`src/components/layout/Footer.tsx`)**:
   - Footer institusional bernuansa gelap (`bg-navy-950`) yang merender kolom navigasi dari `src/config/navigation.ts` serta alamat, kontak, dan tautan media sosial dari Supabase `school_profile`.

---

## 4. Struktur Direktori Proyek

```text
website-sdn4wonocolo/
├── Docs/                               # Dokumentasi & Sumber Kebenaran Sekolah
│   ├── Stack.md
│   ├── informasi-sekolah.md
│   ├── struktur-web.md
│   ├── schema.sql
│   ├── blueprint.md
│   └── Logo Sekolah.PNG                # Aset master logo resmi instansi
├── public/
│   └── logo-sekolah.png                # Logo resmi teroptimasi untuk Navbar & metadata
├── src/
│   ├── app/                            # Next.js App Router (Multi-pages)
│   │   ├── globals.css                 # Tailwind CSS v4 @theme tokens & a11y rules
│   │   ├── layout.tsx                  # Root HTML, Plus Jakarta Sans, Navbar & Footer
│   │   ├── not-found.tsx               # Halaman 404 Navy-White
│   │   ├── page.tsx                    # Beranda (7 section + HeroSearchBar)
│   │   ├── tentang-kami/
│   │   │   └── page.tsx                # Profil Sekolah & Kepala Sekolah
│   │   ├── akademik/
│   │   │   ├── page.tsx                # Daftar Program Akademik
│   │   │   └── [slug]/page.tsx         # Detail Program Akademik
│   │   ├── non-akademik/
│   │   │   ├── page.tsx                # Daftar Program Non-Akademik
│   │   │   └── [slug]/page.tsx         # Detail Program Non-Akademik
│   │   ├── tenaga-pendidik/
│   │   │   └── page.tsx                # Profil Dewan Guru & Staff
│   │   ├── fasilitas/
│   │   │   └── page.tsx                # Galeri & Daftar Fasilitas Lengkap
│   │   ├── prestasi/
│   │   │   └── page.tsx                # Daftar Prestasi Siswa & Sekolah
│   │   ├── berita/
│   │   │   ├── page.tsx                # Arsip Berita & Kegiatan
│   │   │   └── [slug]/page.tsx         # Detail Berita
│   │   ├── ppid/
│   │   │   └── page.tsx                # Layanan Dokumen Informasi Publik
│   │   └── kontak/
│   │       └── page.tsx                # Informasi Kontak, Media Sosial & Peta
│   ├── components/
│   │   ├── home/                       # Komponen khusus Beranda
│   │   │   └── HeroSearchBar.tsx       # Bar pencarian/filter cepat Hero
│   │   ├── layout/                     # Komponen Struktur Global
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── SectionWrapper.tsx
│   │   │   └── Container.tsx
│   │   ├── ui/                         # Primitif Komponen (Decoupled Style)
│   │   │   ├── BaseCard.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── AnimatedWrapper.tsx     # Framer Motion wrapper (supports immediate & reduced-motion)
│   │   └── shared/                     # Feature-specific Card & State Components
│   │       ├── EmptyState.tsx
│   │       ├── FacilityCard.tsx
│   │       ├── ProgramCard.tsx
│   │       ├── ArticleCard.tsx
│   │       ├── StaffCard.tsx
│   │       └── StatCounter.tsx
│   ├── config/                         # SINGLE SOURCE OF TRUTH (Pusat Konfigurasi)
│   │   ├── site.config.ts              # Metadata sekolah & profil fallback terverifikasi
│   │   ├── theme.config.ts             # Global theme, card styling, motion tokens
│   │   └── navigation.ts               # Menu items, footer columns & CTA
│   ├── lib/
│   │   ├── constants/
│   │   │   └── placeholders.ts         # URL placeholder foto sekolah/pendidikan (Unsplash)
│   │   ├── data/
│   │   │   └── dummy.ts                # Fallback terverifikasi (hanya data dari Docs/)
│   │   ├── supabase/
│   │   │   ├── client.ts               # Browser client
│   │   │   ├── server.ts               # Server & cookie-less public read-only client
│   │   │   └── queries.ts              # Type-safe database fetchers + try/catch resilience
│   │   └── utils.ts                    # Class merger (clsx + tailwind-merge) & formatter
│   └── types/
│       ├── database.ts                 # Supabase schema types (Row, Insert, Update, Enums)
│       └── components.ts               # Interface props UI
├── scripts/
│   ├── blast-teachers.ts               # Script injeksi massal data 47 guru + 4 staff
│   └── seed-data.ts                    # Seeder awal fasilitas & profil
├── next.config.ts                      # Turbopack & images.remotePatterns
├── tsconfig.json
└── package.json
```

---

## 5. Tata Kelola Data, Empty State, Placeholder Foto & Blasting Massal

1. **Public Query Resilience & SSOT Data**:
   - Seluruh halaman membaca data dari Supabase melalui `src/lib/supabase/queries.ts` menggunakan cookie-less public client (`createPublicClient`) dengan proteksi `try/catch`.
   - Tidak ada klaim teks hardcoded di luar `Docs/informasi-sekolah.md` atau database Supabase. Saat tabel database kosong, UI merender komponen `EmptyState` secara rapi; saat env/DB belum tersedia, profil sekolah menggunakan `fallbackProfile` yang bersumber langsung dari `Docs/informasi-sekolah.md`.
2. **Placeholder Foto Sekolah/Pendidikan (`src/lib/constants/placeholders.ts`)**:
   - Ketika kolom foto di database (`photo_url`, `cover_image_url`, `principal_photo_url`) kosong atau bernilai `null`, utilitas `resolveMediaUrl()` menyediakan URL foto bertema sekolah/pendidikan dari `images.unsplash.com` yang telah diverifikasi dan terdaftar pada `next.config.ts`.
3. **Blast Ingestion Script (`scripts/blast-teachers.ts`)**:
   - Script CLI Node.js/TypeScript menerima input CSV:
     - Kolom yang didukung: `NIP`, `Nama Lengkap`, `Kategori (guru/staff)`, `Jabatan`, `Mata Pelajaran`, `URL Foto`, `Urutan Tampil`.
     - Script melakukan sanitasi teks, validasi format, dan *bulk upsert* ke Supabase melalui Service Role Key.
4. **Konvensi Supabase Storage Bucket**:
   - `photos` -> foto guru/staff, fasilitas, dan kegiatan.
   - `documents` -> dokumen PPID (PDF).
   - `articles` -> gambar sampul (cover) berita.

---

## 6. Standar Kualitas, Aksesibilitas & Keamanan

1. **Aksesibilitas (WCAG AA/AAA)**:
   - Seluruh kombinasi warna teks dan background wajib memiliki contrast ratio minimal `4.5:1` untuk normal text dan `3:1` untuk large text serta komponen UI.
   - Semua elemen interaktif memiliki `focus-visible` ring bertema **navy** (`outline: 2px solid var(--color-navy-500); outline-offset: 2px;` pada permukaan terang dan `var(--color-navy-200)` pada permukaan navy gelap di `src/app/globals.css`).
   - Wajib menerapkan `@media (prefers-reduced-motion: reduce)` di `src/app/globals.css` serta `useReducedMotion()` pada animasi Framer Motion.
2. **Optimasi Aset & Konfigurasi Media (`next.config.ts`)**:
   - Seluruh gambar wajib menggunakan `next/image` dengan format otomatis WebP/AVIF dan lazy loading.
   - `images.remotePatterns` di `next.config.ts` hanya mengizinkan `images.unsplash.com`, `*.supabase.co` (`/storage/v1/object/public/**`), serta hostname dari `NEXT_PUBLIC_SUPABASE_URL`, tanpa domain placeholder acak (`picsum.photos`, `i.pravatar.cc`).
3. **Database Security (RLS)**:
   - Seluruh tabel database diproteksi oleh Row Level Security (RLS). Operasi publik dari website hanya diizinkan untuk `SELECT` (read-only).

---

## 7. Multi-Device Responsive Architecture (Mobile -> 4K TV)

Untuk menjamin tampilan tetap proporsional dan bebas horizontal overflow dari viewport HP (320px/375px) sampai monitor lebar/Smart TV (1280px–3840px), sistem menerapkan 5 pilar engineering:

1. **Fluid Clamped Typography & Spacing + Overflow Safety**:
   - Menggunakan skala tipografi responsif (`Plus Jakarta Sans`) dan `overflow-x: clip` pada `html, body` di `src/app/globals.css` untuk mencegah horizontal overflow tanpa merusak `position: sticky` pada `Navbar`.
2. **Strict Aspect-Ratio & Image Lock**:
   - Semua kartu gambar (hero, program, fasilitas, prestasi, berita, profil guru) dikunci menggunakan rasio tetap (`aspect-[4/3]`, `aspect-video`, atau `aspect-square`) dipadu `object-cover` agar bebas layout shift (CLS = 0).
3. **Ultra-Wide & Smart TV Protection (Viewport Clamping)**:
   - Konten utama dikunci dalam container `max-w-7xl` (1280px) dengan auto-margin (`mx-auto`). Background section membentang penuh (edge-to-edge) sementara teks dan grid konten tetap nyaman dibaca.
4. **Adaptive Touch & Navigation Target (Mobile-First)**:
   - Minimum target sentuh (touch target) pada seluruh tombol, link interaktif, dan kontrol navigasi adalah `44x44px` (`min-h-11 min-w-11`) sesuai standar WCAG.
   - Navigasi otomatis beralih dari desktop horizontal bar menjadi mobile drawer di bawah breakpoint `1024px`.
5. **Dynamic Grid Reflow**:
   - Program unggulan: 1 kolom (HP) -> 2 kolom (Tablet) -> 3 kolom (Laptop & Desktop).
   - Berita & Kegiatan: 1 kolom (HP) -> 2 kolom (Tablet) -> 3 kolom (Laptop & Desktop).
   - Fasilitas & Prestasi: 1 kolom (HP) -> 2 kolom (Tablet) -> 3–4 kolom (Laptop & Desktop).
   - Counter Statistik: 2 kolom (HP) -> 4 kolom (Tablet ke atas).
