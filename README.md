# Portofolio Berjalan

MVP web app untuk mahasiswa arsitektur/desain junior: catat progres kerja
kamu tiap minggu, biarkan aplikasi menyusunnya jadi linimasa yang terus
bertambah, lalu compile beberapa entri jadi draf studi kasus untuk
portofolio. Di dalamnya juga ada **Jejak**, alat pelengkap yang mendeteksi
kandidat proyek dari berkas yang kamu unggah.

Ini adalah MVP client-only — belum ada backend/server. Semua data (entri
linimasa, draf studi kasus, hasil deteksi berkas) disimpan di `localStorage`
browser, tidak ada database.

## Dua alat dalam satu aplikasi

| | Portofolio Berjalan (utama) | Jejak (sekunder) |
|---|---|---|
| Rute | `/timeline` → `/add-entry` → `/compile` → `/result` | `/onboarding` → `/review-drafts` → `/portfolio` |
| Input | Catatan manual mingguan (apa dikerjakan + tantangan + 1 gambar opsional) | Berkas yang diunggah/di-drag-and-drop |
| Proses | Pilih beberapa entri → "compile" jadi narasi gabungan | Deteksi otomatis pengelompokan berkas jadi draf proyek |
| Output | Draf studi kasus yang bisa disunting bebas | Daftar entri portofolio yang sudah dikonfirmasi |

Keduanya bisa diakses lewat dua tab kecil di header aplikasi ("Portofolio
Berjalan" / "Jejak"), dan masing-masing punya state serta halaman sendiri
— lihat "Struktur folder" di bawah untuk pemisahannya.

## Menjalankan project

Butuh [Node.js](https://nodejs.org/) versi 18 ke atas.

```bash
npm install
npm run dev
```

Buka URL yang muncul di terminal (biasanya `http://localhost:5173`). Untuk
build produksi:

```bash
npm run build
npm run preview   # untuk mencoba hasil build secara lokal
```

## Alur pemakaian — Portofolio Berjalan

1. **`/timeline`** — linimasa aktivitas mingguan, tersusun kronologis
   (dari lama ke baru) dengan garis penghubung vertikal antar kartu. Berisi
   3 entri contoh (dummy) saat pertama kali dibuka, supaya linimasa terasa
   "hidup" sejak awal. Centang beberapa entri untuk melanjutkan ke compile.
2. **`/add-entry`** — form singkat 3 input: apa yang dikerjakan, tantangan
   utama, dan 1 gambar opsional. Setelah disimpan, entri baru muncul di
   ujung linimasa.
3. **`/compile`** — merekap entri yang kamu centang, lalu tombol **Susun
   draf narasi** menjalankan logika penggabungan (lihat "Bagaimana compile
   bekerja" di bawah).
4. **`/result`** — draf studi kasus gabungan, judul & narasinya bisa
   disunting bebas, lalu diekspor ke **Markdown** atau **JSON**.

## Bagaimana compile bekerja

Lihat komentar lengkap di `src/services/compileNarrative.js` — ini bagian
paling penting untuk dipahami kalau kamu berencana mengembangkan proyek ini
lebih lanjut (lihat "Rencana pengembangan lanjutan" di bawah).

Untuk MVP, compile **bukan** proses AI — murni penggabungan teks yang
deterministik:

1. Entri yang dipilih diurutkan kronologis (lama → baru).
2. Judul disusun dari rentang tanggalnya (mis. "Studi Kasus: 1 Juli 2026 -
   22 Juli 2026").
3. Tiap entri jadi satu bagian terstruktur ("Yang dikerjakan" + "Tantangan
   utama"), digabung di bawah satu paragraf pembuka.

Ini sengaja dibuat jujur — tidak mengklaim "pintar" — tapi tetap memberi
draf awal yang urut secara kronologis dan siap disunting manual di
`/result`, bukan hasil akhir.

## Alur pemakaian — Jejak

1. **`/onboarding`** — seret & lepas beberapa berkas, atau klik "pilih
   folder utuh" untuk memilih satu folder sekaligus. Klik **Deteksi
   proyek** untuk lanjut.
2. **`/review-drafts`** — Jejak mengelompokkan berkas menjadi kandidat
   proyek (lihat "Bagaimana deteksi bekerja" di bawah). Setiap draf bisa
   disunting judul & ringkasannya, lalu **Terima** atau **Tolak**.
3. **`/portfolio`** — daftar entri yang sudah diterima, siap diekspor ke
   **Markdown** atau **JSON**.

## Bagaimana deteksi proyek bekerja (Jejak)

Lihat komentar lengkap di `src/services/detectProjects.js`. Ringkasnya, ada
tiga lapis heuristik yang dicoba berurutan:

1. **Struktur folder** — kalau kamu memilih folder utuh, berkas yang
   berada di folder atas yang sama dianggap satu proyek.
2. **Pola nama berkas** — untuk berkas lepas, `sketsa-01.jpg`,
   `sketsa-02.jpg`, `sketsa (3).jpg` akan dikelompokkan jadi "Sketsa".
3. **Tanggal modifikasi** — sisanya (tidak ada folder, tidak ada pola nama
   yang cocok) dikelompokkan berdasarkan tanggal terakhir diubah.

Ini juga bukan AI/machine learning — murni aturan sederhana yang
menghasilkan draf awal yang **wajib ditinjau manusia**, bukan hasil akhir.

## Struktur folder

```
src/
  config/
    steps.js                # Daftar langkah breadcrumb untuk masing-masing
                             # tool (TIMELINE_STEPS, JEJAK_STEPS) — dipakai
                             # AppShell untuk tahu langkah mana yang aktif.

  state/
    TimelineContext.jsx      # State Portofolio Berjalan: entries,
                             # selectedEntryIds, compileDraft.
    JejakContext.jsx         # State Jejak: uploadedFiles, draftCandidates,
                             # portfolioEntries. Kedua context terpisah
                             # sengaja — bentuk datanya tidak berkaitan.

  data/
    seedTimelineEntries.js   # 3 entri dummy yang muncul saat linimasa
                             # masih kosong (localStorage belum pernah diisi).

  services/                  # Logika murni (tanpa JSX):
    compileNarrative.js       # !! Baca dulu kalau mau kembangkan fitur AI.
                             # Logika penggabungan entri jadi narasi.
    exportTimeline.js          # Ubah draf compile jadi Markdown/JSON.
    fileSource.js              # Abstraksi "sumber file" untuk Jejak.
    detectProjects.js           # Algoritma pengelompokan berkas Jejak.
    thumbnails.js                # Preview gambar + ikon fallback — dipakai
                             # ulang oleh Jejak maupun form tambah-entri.
    exportPortfolio.js            # Ubah portfolioEntries Jejak jadi Markdown/JSON.
    download.js                    # Primitif unduh-file generik, dipakai
                             # exportPortfolio.js maupun exportTimeline.js.

  components/
    ui/                     # Komponen kecil & generik (Button, Card, Tag,
                            # FileIcon, EmptyState, StepProgress) — dipakai
                            # ulang di kedua tool.
    AppShell.jsx            # Header "Portofolio Berjalan" + tab switcher
                            # antar tool + step progress + container.
    timeline/
      TimelineEntryCard.jsx  # Satu kartu linimasa (baca-saja + checkbox).
      AddEntryForm.jsx        # Form 3 input tambah entri mingguan.
    Dropzone.jsx             # Area drag-and-drop Jejak.
    DraftCard.jsx            # Satu kartu draf Jejak (judul, ringkasan,
                            # thumbnail, tombol terima/tolak).

  pages/
    TimelinePage.jsx         # /timeline
    AddEntryPage.jsx         # /add-entry
    CompilePage.jsx          # /compile
    ResultPage.jsx           # /result
    OnboardingPage.jsx       # /onboarding
    ReviewDraftsPage.jsx     # /review-drafts
    PortfolioPage.jsx        # /portfolio

  App.jsx                   # Definisi route (react-router-dom) + kedua provider.
  index.css                  # Token desain: warna, font, radius (lihat di
                            # bawah).
```

## Kenapa localStorage, dan batasannya

Tidak ada database/server di MVP ini. Dua context menyimpan datanya
masing-masing di key `localStorage` terpisah:

- `TimelineContext` → key `portofolio-berjalan:timeline-state`, menyimpan
  `entries` dan `compileDraft`. `selectedEntryIds` (centang di /timeline)
  sengaja **tidak** disimpan — itu cuma status kerja sesaat, bukan data
  yang perlu bertahan lewat refresh.
- `JejakContext` → key `jejak:portfolio-entries`, menyimpan
  `portfolioEntries` (entri yang sudah **diterima**) saja.
  `uploadedFiles`/`draftCandidates` sengaja **tidak** disimpan, karena
  keduanya masih memegang referensi ke `File` browser asli yang tidak bisa
  disimpan ke `localStorage` — jadi refresh saat masih di
  `/onboarding`/`/review-drafts` akan menghilangkan progres. Ini
  trade-off yang disengaja untuk MVP, bukan bug.

Thumbnail gambar (baik di Jejak maupun di form tambah-entri Portofolio
Berjalan) diubah jadi data URL base64 kecil sebelum disimpan — itulah
alasan keduanya aman di-serialize ke JSON. `localStorage` sendiri punya
kuota sekitar 5MB per situs — cukup untuk puluhan entri dengan gambar
kecil, tapi bukan solusi jangka panjang untuk banyak gambar resolusi
tinggi.

## Rencana pengembangan lanjutan

Ini MVP yang sengaja dibuat sederhana dulu untuk memvalidasi pengalaman
inti ("melihat progres terakumulasi") sebelum membangun otomasi penuh. Dua
arah pengembangan berikutnya:

### 1. Integrasi otomatis pengganti input manual

Saat ini entri linimasa & sumber berkas Jejak sama-sama input
manual/manual-trigger. Rencana ke depan:

- **Jejak → Google Drive**: `src/services/fileSource.js` sudah dipisah
  sebagai *interface* (`LocalUploadSource.listFiles()`). Tambahkan
  `GoogleDriveSource` baru di file yang sama, dengan `listFiles()` yang
  memanggil Drive API (`files.list`) dan memetakan hasilnya ke bentuk
  normalisasi yang sama persis — `detectProjects.js`, `thumbnails.js`, dan
  semua halaman review/portofolio tidak perlu diubah sama sekali.
- **Portofolio Berjalan → aktivitas otomatis**: entri mingguan bisa
  ditarik otomatis dari commit GitHub atau perubahan berkas di Drive,
  alih-alih diketik manual di `/add-entry`. Pola implementasinya sama:
  buat sumber data baru yang menghasilkan objek `{ whatWasDone,
  mainChallenge, imageDataUrl }`, lalu dispatch `ADD_ENTRY` seperti yang
  dilakukan `AddEntryPage.jsx` sekarang — tidak perlu mengubah
  `TimelineContext.jsx` atau `TimelinePage.jsx`.

### 2. Compile berbasis AI (Claude API)

`src/services/compileNarrative.js` saat ini murni menggabungkan teks
secara mekanis (lihat komentar lengkap di file tersebut). Iterasi
berikutnya bisa mengganti isi fungsi `compileEntriesToNarrative(entries)`
dengan pemanggilan Claude API: kirim entri terpilih sebagai konteks
terstruktur dalam prompt, minta model menulis satu narasi yang mengalir
dan saling terhubung antar minggu (bukan daftar per-minggu yang kaku
seperti sekarang). Signature fungsinya (`entries masuk -> { title,
narrative } keluar`) bisa tetap sama — hanya isinya yang berubah dari
penyusunan string jadi `async function` yang memanggil API, sehingga
`CompilePage.jsx` cukup ditambah `await` saat memanggilnya.

## Desain

Palet warna, font, dan skala radius semuanya didefinisikan sebagai token di
`src/index.css` (blok `@theme`), dipakai bersama oleh kedua tool. Kalau
ingin mengubah nuansa visual aplikasi, ubah token-token di situ — komponen
lain memakainya lewat kelas Tailwind (`bg-clay`, `text-ink-soft`,
`rounded-card`, dst), bukan kode warna manual, jadi perubahan di satu
tempat akan konsisten di semua halaman.
