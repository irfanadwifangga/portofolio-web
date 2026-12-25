import type { Dictionary } from "./en";

/**
 * Indonesian copy. Tone: professional but relaxed. It uses "saya" and never
 * "Anda" or "kamu". Typed against the English dictionary, so the two cannot
 * drift apart in shape.
 */
export const id: Dictionary = {
  meta: {
    title: "Irfana Dwi Fangga — Fullstack Developer",
    description:
      "Fullstack developer dengan fokus backend — sistem pembayaran yang kritis, integrasi real-time, dan REST API. Next.js, TypeScript, Go, Prisma.",
    ogLocale: "id_ID"
  },
  header: {
    label: "Navigasi utama",
    place: "Fullstack developer, Jakarta"
  },
  sections: {
    projects: "Proyek",
    experience: "Pengalaman",
    stack: "Teknologi",
    contact: "Kontak"
  },
  menu: {
    open: "Menu",
    close: "Tutup"
  },
  theme: {
    unknown: "Ganti tema warna",
    toLight: "Ganti ke tema terang",
    toDark: "Ganti ke tema gelap"
  },
  language: {
    label: "English",
    switchLabel: "Ganti ke bahasa Inggris"
  },
  toast: {
    region: "Notifikasi",
    dismiss: "Tutup notifikasi"
  },
  common: {
    newTab: "(terbuka di tab baru)",
    downloadCv: "Unduh CV"
  },
  hero: {
    role: "Fullstack Developer",
    lead: "Saya membangun toko, sistem penggajian, dan kasir yang hitungannya tidak meleset. Fokus saya di backend.",
    contact: "Hubungi saya"
  },
  caseStudy: {
    problem: "Masalahnya",
    approach: "Cara saya menyelesaikannya",
    result: "Hasilnya",
    about: "Tentang proyeknya",
    stack: "Teknologi",
    next: "Berikutnya: {title}",
    writeMessage: "Tulis pesan",
    card: "Studi kasus oleh {name}"
  },
  simulation: {
    title: "Coba kirim berkali-kali",
    lead: "Ini simulasi satu pesanan di browser, bukan sistem aslinya. Notifikasinya boleh dikirim sesering apa pun.",
    received: "Notifikasi masuk",
    given: "Item diberikan",
    log: "Yang terjadi pada notifikasi terakhir",
    empty: "Belum ada. Kirim notifikasi pertama.",
    granted: "Notifikasi {n} sah, item diberikan",
    stopped: "Notifikasi {n} dihentikan, sudah PAID",
    rejected: "Notifikasi {n} ditolak, signature tidak cocok",
    send: "Kirim notifikasi bayar",
    sendFake: "Kirim yang palsu",
    newOrder: "Mulai pesanan baru"
  },
  contact: {
    title: "Mari ngobrol",
    lead: "Saya di Jakarta Barat dan terbuka untuk proyek freelance remote, dengan fokus backend.",
    form: {
      name: "Nama lengkap",
      email: "Email",
      subject: "Subjek",
      body: "Pesan",
      errors: {
        nameRequired: "Nama wajib diisi",
        emailRequired: "Email wajib diisi",
        emailInvalid: "Email tidak valid",
        subjectRequired: "Subjek wajib diisi",
        bodyRequired: "Pesan wajib diisi"
      },
      sending: "Mengirim...",
      sent: "Terkirim!",
      send: "Kirim pesan",
      shortcut: "atau tekan Ctrl + Enter",
      unexpected: "Terjadi kesalahan. Silakan coba lagi.",
      captchaError: "Pemeriksaan spam gagal dimuat. Coba lagi, atau kirim lewat email.",
      captchaClick: "Satu langkah lagi: centang kotak di atas tombol, lalu kirim lagi."
    },
    server: {
      nameRequired: "Nama wajib diisi.",
      nameTooLong: "Nama terlalu panjang.",
      emailInvalid: "Masukkan alamat email yang valid.",
      emailTooLong: "Alamat email terlalu panjang.",
      subjectRequired: "Subjek wajib diisi.",
      subjectTooLong: "Subjek terlalu panjang.",
      bodyRequired: "Pesan wajib diisi.",
      bodyTooLong: "Pesan terlalu panjang (maks. 5.000 karakter).",
      notConfigured: "Layanan email belum dikonfigurasi.",
      captchaFailed: "Pemeriksaan spam gagal. Coba lagi, atau kirim lewat email.",
      rateLimited: "Pesan baru saja terkirim. Tunggu sekitar satu menit sebelum mengirim lagi.",
      sent: "Pesan terkirim! Saya akan segera membalas.",
      failed: "Gagal mengirim pesan. Silakan coba lagi nanti."
    }
  },
  footer: {
    toTop: "Kembali ke atas"
  },
  notFound: {
    title: "Halaman tidak ditemukan — Irfana Dwi Fangga",
    message: "Halaman ini tidak ada, atau sudah dipindah.",
    home: "Kembali ke beranda",
    contact: "Hubungi saya"
  }
};
