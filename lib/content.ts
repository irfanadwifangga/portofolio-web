import type { Period } from "@/lib/i18n/format";
import type { Localized } from "@/lib/i18n/locales";

/*
 * Everything the site says about the work, in both languages.
 *
 * Every human-readable field is `{ en, id }`; ids, URLs, pictures and tech
 * names are written once, so the two languages cannot drift apart on facts.
 * Interface text (buttons, labels, messages) lives in lib/i18n/dictionaries.
 *
 * Only type imports: the tests and scripts/check-locale-leaks.mjs load this
 * file into Node.
 */

/** Names a product's anchor on the home page and its colour in app/globals.css. */
export type ProjectId = "seria" | "seria-store" | "seria-cms" | "gm-workspace" | "rstpos" | "kaseto";

/** A WebP file in public/. The page reserves its space before it arrives. */
export interface Picture {
  src: string;
  width: number;
  height: number;
}

export interface Project {
  id: ProjectId;
  name: Localized<string>;
  /** What it is, on the product's panel. */
  summary: Localized<string>;
  /** The same in one or two sentences, at the end of its case studies. */
  about?: Localized<string>;
  role: Localized<string>;
  period: Period;
  /** What a visitor should know about the picture, or why there is no link. */
  notes?: Localized<string>[];
  /** The panel shows the first one, a case study shows all of them. */
  links: { label: Localized<string>; href: string }[];
  picture: { alt: Localized<string>; wide: Picture; phone?: Picture };
}

const SAMPLE_DATA: Localized<string> = {
  en: "The dashboard picture uses sample data",
  id: "Gambar dashboard memakai data contoh"
};

const FREELANCE: Localized<string> = {
  en: "Fullstack developer, freelance",
  id: "Fullstack developer, freelance"
};

/** In the order the owner chose for the home page. */
export const projects: Project[] = [
  {
    id: "seria",
    name: { en: "Seria", id: "Seria" },
    summary: {
      en: "The website of the Seria Minecraft server. It shows who is online, how to join from a PC or a phone, and the monthly vote board.",
      id: "Situs server Minecraft Seria. Menampilkan pemain yang sedang online, cara masuk dari PC dan HP, dan papan vote bulanan."
    },
    about: {
      en: "The website of an Indonesian Minecraft server, for players on PC and on phones. Its source code is private, but anyone can open the site.",
      id: "Situs server Minecraft Indonesia, untuk pemain PC dan HP. Kode sumbernya private, situsnya bisa dibuka siapa saja."
    },
    role: FREELANCE,
    period: { start: "2026-01", end: "present" },
    links: [
      { label: { en: "Open seria.id", id: "Buka seria.id" }, href: "https://www.seria.id" },
      { label: { en: "Open the vote page", id: "Buka halaman vote" }, href: "https://www.seria.id/vote" }
    ],
    picture: {
      alt: {
        en: "The Seria home page: the server address and the number of players online",
        id: "Halaman depan situs Seria: alamat server dan jumlah pemain online"
      },
      wide: { src: "/project/seria.webp", width: 2480, height: 1860 },
      phone: { src: "/project/seria-phone.webp", width: 1170, height: 2532 }
    }
  },
  {
    id: "seria-store",
    name: { en: "Seria Store", id: "Toko Seria" },
    summary: {
      en: "The top-up store of the Seria Minecraft server. Players pay through Duitku, and their items arrive in the game automatically.",
      id: "Toko top up untuk server Minecraft Seria. Pemain membayar lewat Duitku, lalu itemnya masuk otomatis ke akun mereka."
    },
    about: {
      en: "The top-up store of the Seria Minecraft server. Its source code is private, but anyone can open the store.",
      id: "Toko top up untuk server Minecraft Seria. Kode sumbernya private, tokonya bisa dibuka siapa saja."
    },
    role: FREELANCE,
    period: { start: "2026-01", end: "present" },
    links: [
      { label: { en: "Open store.seria.id", id: "Buka store.seria.id" }, href: "https://www.store.seria.id" }
    ],
    picture: {
      alt: {
        en: "The Seria Store home page: a field for a Minecraft username and a button to check it",
        id: "Halaman depan Toko Seria: kolom username Minecraft dan tombol cek username"
      },
      wide: { src: "/project/seria-store.webp", width: 2480, height: 1860 },
      phone: { src: "/project/seria-store-phone.webp", width: 1170, height: 2532 }
    }
  },
  {
    id: "seria-cms",
    name: { en: "Seria CMS", id: "Seria CMS" },
    summary: {
      en: "The admin dashboard behind Seria's website and store. Staff schedule news that goes out to Discord, build bundles and vouchers, send failed deliveries again, and keep the cash book.",
      id: "Dashboard admin di balik situs dan toko Seria. Staf menjadwalkan berita yang ikut terkirim ke Discord, meracik bundling dan voucher, mengirim ulang item yang gagal masuk, dan mencatat buku kas."
    },
    about: {
      en: "The admin dashboard of the Seria Minecraft server, for its staff. It only opens after a sign-in, so there is no link to open.",
      id: "Dashboard admin server Minecraft Seria, untuk para stafnya. Hanya bisa dibuka setelah login, jadi tidak ada tautan untuk dibuka."
    },
    role: FREELANCE,
    period: { start: "2026-07", end: "present" },
    notes: [{ en: "Internal tool, behind a sign-in", id: "Alat internal, perlu login" }, SAMPLE_DATA],
    links: [],
    picture: {
      alt: {
        en: "The Seria CMS news editor with sample data: an article's cover, where it appears, and the Discord switch",
        id: "Editor berita Seria CMS dengan data contoh: sampul berita, tempat berita tampil, dan tombol Discord"
      },
      wide: { src: "/project/seria-cms.webp", width: 2480, height: 1860 }
    }
  },
  {
    id: "gm-workspace",
    name: { en: "GM Workspace", id: "GM Workspace" },
    summary: {
      en: "The internal platform of a YouTube production team: automatic payroll, and bonuses in tiers based on view counts.",
      id: "Platform internal tim produksi YouTube: penggajian otomatis dan bonus bertingkat dari jumlah view."
    },
    about: {
      en: "The internal platform of a YouTube production team. It is a private client project, so there is no link to open.",
      id: "Platform internal tim produksi YouTube. Ini proyek private milik klien, jadi tidak ada tautan untuk dibuka."
    },
    role: FREELANCE,
    period: { start: "2026-07", end: "present" },
    notes: [{ en: "Private client project", id: "Proyek private milik klien" }, SAMPLE_DATA],
    links: [],
    picture: {
      alt: {
        en: "The GM Workspace dashboard with sample data: pay, bonuses and attendance of the team",
        id: "Dashboard GM Workspace dengan data contoh: ringkasan gaji, bonus, dan kehadiran tim"
      },
      wide: { src: "/project/gm-workspace.webp", width: 1036, height: 777 }
    }
  },
  {
    id: "rstpos",
    name: { en: "RSTPOS", id: "RSTPOS" },
    summary: {
      en: "A multi-branch point of sale for retail and food service. I built its REST API and internal dashboard.",
      id: "Point of Sale multi-cabang untuk retail dan F&B. Saya membangun REST API dan dashboard internalnya."
    },
    about: {
      en: "A multi-branch point of sale for retail and food service, built during my internship at PT Rizq Sanjaya Teknologi.",
      id: "Point of Sale multi-cabang untuk retail dan F&B, dibangun saat magang di PT Rizq Sanjaya Teknologi."
    },
    role: { en: "Backend developer, intern", id: "Backend developer, magang" },
    period: { start: "2026-02", end: "2026-06" },
    notes: [SAMPLE_DATA],
    links: [],
    picture: {
      alt: {
        en: "The RSTPOS dashboard, rebuilt with sample data: revenue, low stock and revenue per branch",
        id: "Tampilan ulang dashboard RSTPOS dengan data contoh: pendapatan, stok rendah, dan pendapatan per cabang"
      },
      wide: { src: "/project/rstpos.webp", width: 2480, height: 2130 }
    }
  },
  {
    id: "kaseto",
    name: { en: "Kaseto", id: "Kaseto" },
    summary: {
      en: "A desktop app that downloads and converts audio and video. Go backend, React interface, open source.",
      id: "Aplikasi desktop untuk mengunduh dan mengonversi audio dan video. Backend Go, antarmuka React, kode terbuka."
    },
    // Counted from the repository on 2026-12-18, not estimated. Count again
    // when the project moves on, or these stop being true.
    about: {
      en: "An open-source desktop app with a Go backend and a React interface. Its repository holds 290+ Go test functions, runs them on 3 operating systems, and builds for 5 targets without cgo.",
      id: "Aplikasi desktop open source dengan backend Go dan antarmuka React. Repositorinya berisi 290+ fungsi tes Go, dites di 3 sistem operasi, dan dibangun untuk 5 target tanpa cgo."
    },
    role: { en: "Personal project", id: "Proyek pribadi" },
    period: { start: "2026-09", end: "present" },
    links: [
      {
        label: { en: "View the code on GitHub", id: "Lihat kode di GitHub" },
        href: "https://github.com/irfanadwifangga/kaseto"
      },
      { label: { en: "Open the website", id: "Buka situsnya" }, href: "https://kaseto.vercel.app" }
    ],
    picture: {
      alt: {
        en: "The Kaseto app: the download queue and its history",
        id: "Aplikasi Kaseto: antrean dan riwayat unduhan"
      },
      wide: { src: "/project/kaseto-app.webp", width: 1919, height: 1058 }
    }
  }
];

export interface CaseStudy {
  /** Its address in both languages: /work/<slug> and /id/work/<slug>. */
  slug: string;
  project: ProjectId;
  title: Localized<string>;
  /** Names the product and my part in it, under the title. */
  lead: Localized<string>;
  /** For search results and link previews, 70 to 160 characters. */
  description: Localized<string>;
  problem: Localized<string>;
  steps: { title: Localized<string>; text: Localized<string> }[];
  /** What changed because of it. Left out until there are facts to give. */
  result?: Localized<string>;
  /** The tech behind this part, not behind the whole product. */
  stack: string[];
}

/** In reading order: each one links to the next, the last one to the first. */
export const caseStudies: CaseStudy[] = [
  {
    slug: "seria-voting",
    project: "seria",
    title: {
      en: "Website votes that reach the game lobby",
      id: "Vote di website yang sampai ke lobby game"
    },
    lead: {
      en: "Players vote for the Seria Minecraft server on seria.id and collect the reward in the game. I have been building Seria's websites as a freelance fullstack developer since January 2026.",
      id: "Pemain bisa vote untuk server Minecraft Seria di seria.id, lalu mengambil hadiahnya di dalam game. Saya membangun situs-situs Seria sebagai fullstack developer freelance sejak Januari 2026."
    },
    description: {
      en: "How a vote on seria.id becomes a reward in the Minecraft lobby: through the store's API and the game's proxy, and never rewarded twice.",
      id: "Cara vote di seria.id menjadi hadiah di lobby Minecraft: lewat API toko dan proxy game, tanpa hadiah yang diberikan dua kali."
    },
    problem: {
      en: "Seria's site needed modern features that catch a player's eye, above all a daily vote. The vote happens on the web, but the reward is given in the game. Any server in between can be down, and still no vote may get lost or be rewarded twice.",
      id: "Situs Seria butuh fitur modern yang menarik perhatian pemain, terutama vote harian. Vote terjadi di web, tapi hadiahnya diberikan di dalam game. Salah satu server di antaranya bisa saja sedang mati, tapi vote tidak boleh hilang dan hadiahnya tidak boleh diberikan dua kali."
    },
    steps: [
      {
        title: { en: "Top voters in 3D", id: "Pemain teratas dalam 3D" },
        text: {
          en: "The month's ten most active voters stand on the home page as 3D players in their own skins, on ground that rises with their votes. The 3D code is only downloaded when they are about to come into view.",
          id: "Sepuluh pemain yang paling rajin vote bulan ini berdiri di halaman depan sebagai karakter 3D dengan skin mereka sendiri, di atas tanah yang naik sesuai jumlah vote. Kode 3D baru diunduh saat mereka hampir terlihat."
        }
      },
      {
        title: { en: "From the site to the lobby", id: "Dari situs sampai ke lobby" },
        text: {
          en: "The site calls the store's API. It checks the captcha, the player and the 24-hour limit, then sends a signed vote to the game's proxy over the Votifier protocol. The lobby gives the player a Vote Key.",
          id: "Situs memanggil API toko. API ini memeriksa captcha, nama pemain, dan batas 24 jam, lalu mengirim vote dengan signature ke proxy game lewat protokol Votifier. Pemain menerima Vote Key dari lobby."
        }
      },
      {
        title: { en: "Send again only when it is safe", id: "Dikirim ulang hanya jika aman" },
        text: {
          en: "Every vote is saved first. If the proxy cannot be reached, it is sent again for up to 24 hours. If only the answer gets lost, it waits for a manual check, so nobody is rewarded twice.",
          id: "Setiap vote disimpan dulu. Jika proxy tidak bisa dihubungi, vote dikirim ulang sampai 24 jam. Jika hanya jawabannya yang hilang, vote menunggu dicek manual, jadi tidak ada hadiah yang diberikan dua kali."
        }
      }
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "skinview3d",
      "Prisma",
      "PostgreSQL",
      "Supabase",
      "Cloudflare Turnstile",
      "Votifier"
    ]
  },
  {
    slug: "seria-payments",
    project: "seria-store",
    title: {
      en: "Payments that can't double-charge",
      id: "Pembayaran yang tidak bisa menagih dua kali"
    },
    lead: {
      en: "Seria Store takes its payments through Duitku. I have been building it as a freelance fullstack developer since January 2026.",
      id: "Toko Seria menerima pembayaran lewat Duitku. Saya membangunnya sebagai fullstack developer freelance sejak Januari 2026."
    },
    description: {
      en: "How the Seria Minecraft store gives exactly one item for every paid order, however often Duitku's payment webhook arrives.",
      id: "Cara Toko Seria memberikan tepat satu item untuk setiap pesanan yang dibayar, sesering apa pun webhook Duitku datang."
    },
    problem: {
      en: "Duitku's payment webhook can retry, arrive out of order, or fire more than once for the same order. Every one of those has to end with exactly one item given: never zero, never two.",
      id: "Webhook Duitku bisa dikirim ulang, datang tidak berurutan, atau terpicu lebih dari sekali untuk pesanan yang sama. Semuanya harus berakhir dengan tepat satu item diberikan: tidak nol, tidak dua."
    },
    steps: [
      {
        title: { en: "Check the signature first", id: "Signature diperiksa dulu" },
        text: {
          en: "Every callback is verified against Duitku's HMAC-SHA256 signature before the database is touched.",
          id: "Setiap callback diverifikasi dengan signature HMAC-SHA256 dari Duitku sebelum database disentuh."
        }
      },
      {
        title: { en: "Let the order status decide", id: "Status pesanan yang menentukan" },
        text: {
          en: "The order row is the source of truth. A webhook for an order that is already PAID stops right there, so the item is not given again.",
          id: "Baris pesanan jadi sumber kebenaran. Webhook untuk pesanan yang sudah PAID langsung dihentikan, jadi itemnya tidak diberikan lagi."
        }
      },
      {
        title: { en: "Deliver the item last", id: "Item dikirim paling akhir" },
        text: {
          en: "The RCON bridge to the game server is only called after the new order status has been saved.",
          id: "Jembatan RCON ke server game baru dipanggil setelah perubahan status pesanan tersimpan."
        }
      }
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Prisma",
      "Supabase",
      "PostgreSQL",
      "AWS",
      "Duitku"
    ]
  },
  {
    slug: "seria-game-bridge",
    project: "seria-store",
    title: { en: "A real-time bridge to a game server", id: "Jembatan real-time ke server game" },
    lead: {
      en: "Seria Store sells items for a running Minecraft server. I built the bridge between the two, as a freelance fullstack developer since January 2026.",
      id: "Toko Seria menjual item untuk server Minecraft yang sedang berjalan. Saya membangun jembatan di antara keduanya, sebagai fullstack developer freelance sejak Januari 2026."
    },
    description: {
      en: "How purchases in the Seria store reach a live Minecraft server: a small RCON client in Java, one path for every item, and a plugin that does little.",
      id: "Cara pembelian di Toko Seria sampai ke server Minecraft: klien RCON kecil di Java, satu jalur untuk semua item, dan plugin dengan tugas yang sempit."
    },
    problem: {
      en: "The store and the Minecraft server are two separate processes. A purchase on the web has to reach the game server reliably, and the plugin side has to speak RCON correctly under load.",
      id: "Toko dan server Minecraft adalah dua proses terpisah. Pembelian di web harus sampai ke server game dengan andal, dan sisi plugin harus menjalankan RCON dengan benar saat beban sedang tinggi."
    },
    steps: [
      {
        title: { en: "A small RCON client of my own", id: "Klien RCON kecil buatan sendiri" },
        text: {
          en: "I wrote the client in Java and implemented the packet protocol directly (auth, exec, response), instead of pulling in a heavier framework.",
          id: "Kliennya saya tulis di Java dan langsung mengimplementasikan protokol paketnya (auth, exec, response), tanpa framework yang lebih berat."
        }
      },
      {
        title: { en: "One path for every item", id: "Satu jalur untuk semua item" },
        text: {
          en: "Every item goes through a single sendCommand path, so retries and failures are handled in one place.",
          id: "Setiap item dikirim lewat satu jalur sendCommand, jadi retry dan kegagalan ditangani di satu tempat."
        }
      },
      {
        title: { en: "A plugin that does little", id: "Plugin dengan tugas yang sempit" },
        text: {
          en: "The plugin grants permissions and sends notifications in the game. It does nothing else.",
          id: "Plugin hanya memberi izin dan mengirim notifikasi di dalam game. Tidak ada tugas lain."
        }
      }
    ],
    stack: ["Java", "Spigot", "RCON"]
  },
  {
    slug: "seria-cms-announce",
    project: "seria-cms",
    title: {
      en: "Discord posts that follow the article",
      id: "Pengumuman Discord yang mengikuti beritanya"
    },
    lead: {
      en: "Seria CMS is the dashboard where Seria's staff write the news and run the store. I have been building it as a freelance fullstack developer since July 2026.",
      id: "Seria CMS adalah dashboard tempat staf Seria menulis berita dan mengelola toko. Saya membangunnya sebagai fullstack developer freelance sejak Juli 2026."
    },
    description: {
      en: "How Seria CMS posts each article to Discord exactly once, edits the message when the article changes, and removes it when the article comes down.",
      id: "Cara Seria CMS mengirim setiap berita ke Discord tepat sekali, mengubah pesannya saat berita diedit, dan menghapusnya saat berita ditarik."
    },
    problem: {
      en: "Publishing an article also posts it in the server's Discord channel and pings its roles. The publish button and the scheduler can send the same article at the same moment, Discord can time out without saying whether the message arrived, and an article can change or come down after it went out. Nobody should be pinged twice, and no message may stay up for an article that is gone.",
      id: "Menerbitkan berita juga mengirimnya ke channel Discord server dan mem-ping role-nya. Tombol terbitkan dan penjadwal bisa mengirim berita yang sama di saat bersamaan, Discord bisa timeout tanpa memberi tahu pesannya sampai atau tidak, dan berita bisa berubah atau ditarik setelah terkirim. Tidak boleh ada yang di-ping dua kali, dan tidak boleh ada pesan yang tertinggal untuk berita yang sudah tidak ada."
    },
    steps: [
      {
        title: { en: "Claim it before sending", id: "Diklaim dulu sebelum dikirim" },
        text: {
          en: "One database update marks the announcement as being sent, and only the request that wins it calls Discord. If Discord gives no answer, the CMS asks an admin to look at the channel instead of sending it again.",
          id: "Satu update di database menandai pengumumannya sedang dikirim, dan hanya request yang memenangkannya yang memanggil Discord. Jika Discord tidak menjawab, CMS meminta admin mengecek channel-nya, bukan mengirim ulang."
        }
      },
      {
        title: { en: "The message follows the article", id: "Pesannya mengikuti berita" },
        text: {
          en: "Saving a published article edits its message on Discord without pinging anyone again. Taking the article down deletes the message, and if someone already deleted it on Discord, the CMS simply lets it go.",
          id: "Menyimpan berita yang sudah terbit mengubah pesannya di Discord tanpa mem-ping siapa pun lagi. Menarik berita menghapus pesannya, dan jika pesannya sudah dihapus orang di Discord, CMS cukup melepasnya."
        }
      },
      {
        title: { en: "Scheduled posts go out by themselves", id: "Berita terjadwal terkirim sendiri" },
        text: {
          en: "A pg_cron job in Supabase calls the CMS every 5 minutes, and each call sends at most 3 articles so it always answers in time. When Discord is busy it tries again next time. Any other problem shows up on the dashboard's home page.",
          id: "Job pg_cron di Supabase memanggil CMS setiap 5 menit, dan setiap panggilan mengirim paling banyak 3 berita supaya selalu menjawab tepat waktu. Jika Discord sedang sibuk, dicoba lagi di panggilan berikutnya. Masalah lain muncul di halaman beranda dashboard."
        }
      }
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Supabase", "pg_cron", "Discord webhooks"]
  },
  {
    slug: "seria-cms-cash-book",
    project: "seria-cms",
    title: {
      en: "A cash book that never loses a row",
      id: "Buku kas yang tidak pernah kehilangan baris"
    },
    lead: {
      en: "Seria CMS also keeps Seria's cash book: store sales, costs and debts in one place. I have been building it as a freelance fullstack developer since July 2026.",
      id: "Seria CMS juga menyimpan buku kas Seria: penjualan toko, biaya, dan utang di satu tempat. Saya membangunnya sebagai fullstack developer freelance sejak Juli 2026."
    },
    description: {
      en: "How the Seria CMS cash book books every store sale once, finds the ones staff also typed in, and voids rows instead of deleting them.",
      id: "Cara buku kas Seria CMS mencatat setiap penjualan toko sekali, menemukan yang juga diketik staf, dan membatalkan baris tanpa menghapusnya."
    },
    problem: {
      en: "Store sales reach the cash book by themselves, but staff also write money down by hand and bring in older records from Excel. The same sale can end up in the book twice, the same file can be imported twice, and a row deleted by mistake takes the reason behind a total with it.",
      id: "Penjualan toko masuk ke buku kas dengan sendirinya, tapi staf juga mencatat uang secara manual dan memasukkan catatan lama dari Excel. Penjualan yang sama bisa tercatat dua kali, file yang sama bisa diimpor dua kali, dan baris yang terhapus tidak sengaja ikut membawa pergi alasan di balik sebuah total."
    },
    steps: [
      {
        title: { en: "Sales book themselves, once", id: "Penjualan tercatat sendiri, sekali" },
        text: {
          en: "The store's payment callback writes every paid order into the book under a unique key made from the order, and a cron job in the database adds the ones it missed. A sale cannot be booked twice.",
          id: "Callback pembayaran toko mencatat setiap pesanan yang dibayar ke buku kas dengan key unik dari pesanannya, dan cron job di database menambahkan yang terlewat. Satu penjualan tidak bisa tercatat dua kali."
        }
      },
      {
        title: { en: "Doubles are found, not guessed", id: "Catatan dobel dicari, bukan ditebak" },
        text: {
          en: "Rows typed by hand are matched with store sales by buyer, amount and day, closest first. An exact match is listed as a double. One that is a few days or a little money off waits for a person to decide.",
          id: "Baris yang diketik manual dicocokkan dengan penjualan toko lewat pembeli, jumlah, dan tanggal, yang paling mirip lebih dulu. Yang sama persis ditandai dobel. Yang beda beberapa hari atau beda sedikit nominalnya menunggu diputuskan orang."
        }
      },
      {
        title: { en: "Void instead of delete", id: "Dibatalkan, bukan dihapus" },
        text: {
          en: "A wrong row is voided: it leaves every total but stays in the book, with who voided it and why, and it can be counted again. An Excel file is recognised by its content, so the same file cannot go in twice.",
          id: "Baris yang salah dibatalkan: keluar dari semua total, tapi tetap ada di buku beserta siapa yang membatalkan dan alasannya, dan bisa dihitung lagi. File Excel dikenali dari isinya, jadi file yang sama tidak bisa masuk dua kali."
        }
      }
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Supabase", "pg_cron", "ExcelJS"]
  },
  {
    slug: "gm-workspace-payroll",
    project: "gm-workspace",
    title: {
      en: "A payroll engine that can't pay twice",
      id: "Mesin penggajian yang tidak bisa membayar dua kali"
    },
    lead: {
      en: "GM Workspace runs payroll and view-based bonuses for a YouTube production team. I have been building it as a freelance fullstack developer since July 2026.",
      id: "GM Workspace mengurus gaji dan bonus berdasarkan jumlah view untuk tim produksi YouTube. Saya membangunnya sebagai fullstack developer freelance sejak Juli 2026."
    },
    description: {
      en: "How GM Workspace keeps a bonus from being paid twice when view counts sync, retry and overlap with a payroll run.",
      id: "Cara GM Workspace mencegah bonus dibayar dua kali saat sinkronisasi jumlah view diulang atau bertumpuk dengan penggajian."
    },
    problem: {
      en: "Bonus tiers depend on view counts that sync in the background. If a sync overlaps with a payroll run, or retries after a partial failure, the same bonus can get queued more than once.",
      id: "Tingkatan bonus bergantung pada jumlah view yang disinkronkan di latar belakang. Jika sinkronisasi bertumpuk dengan proses penggajian, atau diulang setelah gagal sebagian, bonus yang sama bisa masuk antrean lebih dari sekali."
    },
    steps: [
      {
        title: { en: "Pending becomes paid only once", id: "Pending hanya bisa jadi paid sekali" },
        text: {
          en: "Ordered guards around the payout step let a bonus move from 'pending' to 'paid' only once.",
          id: "Langkah pembayaran dijaga pemeriksaan yang berurutan, jadi sebuah bonus hanya bisa berpindah dari 'pending' ke 'paid' satu kali."
        }
      },
      {
        title: { en: "The sync never holds up payroll", id: "Sinkronisasi tidak menahan penggajian" },
        text: {
          en: "Syncing view counts is separate from calculating payouts. A slow or repeated sync does not stop payroll from running on schedule.",
          id: "Sinkronisasi jumlah view dipisahkan dari perhitungan pembayaran. Sinkronisasi yang lambat atau diulang tidak menghambat penggajian sesuai jadwal."
        }
      },
      {
        title: { en: "Tiers are data, not code", id: "Tingkatan bonus adalah data" },
        text: {
          en: "Bonus tiers are modelled as data rather than as conditions in the code. A new tier is a configuration change, not a deploy.",
          id: "Tingkatan bonus dimodelkan sebagai data, bukan percabangan kondisi di kode. Tingkatan baru cukup diubah lewat konfigurasi, tanpa deploy."
        }
      }
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "HeroUI",
      "Prisma",
      "Supabase",
      "PostgreSQL",
      "NextAuth",
      "YouTube API",
      "Google Drive API"
    ]
  },
  {
    slug: "rstpos-inventory",
    project: "rstpos",
    title: {
      en: "Inventory that survives concurrent branches",
      id: "Inventaris yang aman saat banyak cabang bekerja bersamaan"
    },
    lead: {
      en: "RSTPOS is a point of sale for businesses with several branches. I built its REST API and internal dashboard as a backend developer intern, from February to June 2026.",
      id: "RSTPOS adalah point of sale untuk usaha dengan banyak cabang. Saya membangun REST API dan dashboard internalnya saat magang sebagai backend developer, Februari sampai Juni 2026."
    },
    description: {
      en: "How RSTPOS keeps stock correct when several branches adjust the same product at once: row locks, no negative stock, and a log of every change.",
      id: "Cara RSTPOS menjaga stok tetap benar saat banyak cabang menyesuaikan produk yang sama: kunci baris, stok minus ditolak, dan semua perubahan dicatat."
    },
    problem: {
      en: "Several branches can adjust the stock of the same product at the same moment. Without a lock, two requests can read the same quantity, and one adjustment silently overwrites the other.",
      id: "Beberapa cabang bisa menyesuaikan stok produk yang sama di waktu yang bersamaan. Tanpa penguncian, dua request bisa membaca jumlah yang sama, dan satu penyesuaian diam-diam menimpa yang lain."
    },
    steps: [
      {
        title: { en: "Lock the stock row", id: "Baris stoknya dikunci" },
        text: {
          en: "Each adjustment runs in an atomic transaction and locks its stock row with select_for_update() until it is done.",
          id: "Setiap penyesuaian berjalan di dalam transaksi atomik dan mengunci baris stoknya dengan select_for_update() sampai selesai."
        }
      },
      {
        title: { en: "Refuse negative stock", id: "Stok minus ditolak" },
        text: {
          en: "An adjustment that would push the quantity below zero is rejected before anything is written.",
          id: "Penyesuaian yang akan membuat jumlah stok negatif ditolak sebelum ada data yang ditulis."
        }
      },
      {
        title: { en: "Log every change", id: "Setiap perubahan dicatat" },
        text: {
          en: "Branch, product, quantity and reason are recorded for every adjustment, for audits and reconciliation.",
          id: "Cabang, produk, jumlah, dan alasannya dicatat untuk setiap penyesuaian, sebagai bahan audit dan rekonsiliasi."
        }
      }
    ],
    stack: ["Django REST Framework", "Python", "PostgreSQL", "Docker"]
  },
  {
    slug: "kaseto-cancel",
    project: "kaseto",
    title: {
      en: "Cancel that kills the whole process tree",
      id: "Cancel yang mematikan seluruh pohon proses"
    },
    lead: {
      en: "Kaseto is my own desktop app for downloading and converting audio and video. It runs yt-dlp and FFmpeg as child processes, and Cancel has to stop all of them.",
      id: "Kaseto adalah aplikasi desktop buatan saya untuk mengunduh dan mengonversi audio dan video. Kaseto menjalankan yt-dlp dan FFmpeg sebagai child process, dan Cancel harus menghentikan semuanya."
    },
    description: {
      en: "How Kaseto's Cancel button ends yt-dlp, FFmpeg and every other child process on Windows, macOS and Linux before it cleans up.",
      id: "Cara tombol Cancel di Kaseto menghentikan yt-dlp, FFmpeg, dan semua child process di Windows, macOS, dan Linux sebelum bersih-bersih."
    },
    problem: {
      en: "yt-dlp starts FFmpeg, and on Windows killing a process does not kill its children. A naive cancel leaves an orphaned FFmpeg still writing, and a temporary file the system refuses to delete because something still holds it open.",
      id: "yt-dlp menjalankan FFmpeg, dan di Windows mematikan sebuah proses tidak ikut mematikan proses anaknya. Cancel yang naif meninggalkan FFmpeg yatim yang masih menulis, dan file sementara yang tidak bisa dihapus karena masih dipakai."
    },
    steps: [
      {
        title: { en: "One handle for the whole tree", id: "Satu handle untuk seluruh pohon" },
        text: {
          en: "Every child process joins a Windows Job Object with KILL_ON_JOB_CLOSE. Closing one handle ends the entire tree, grandchildren included.",
          id: "Setiap child process dimasukkan ke Windows Job Object dengan KILL_ON_JOB_CLOSE. Menutup satu handle mengakhiri seluruh pohon proses, termasuk cucunya."
        }
      },
      {
        title: { en: "Ask first, then force", id: "Diminta dulu, baru dipaksa" },
        text: {
          en: "Cancel sends a soft CTRL_BREAK and closes the job after a grace period. Process groups on Unix get the same two steps.",
          id: "Cancel mengirim CTRL_BREAK yang lembut, lalu menutup job setelah masa tenggang. Process group di Unix mendapat dua langkah yang sama."
        }
      },
      {
        title: { en: "Clean up after the exit", id: "Bersih-bersih setelah berhenti" },
        text: {
          en: "Temporary files are removed only once the process has really exited. CI proves that the tree ends on Windows, macOS and Linux.",
          id: "File sementara baru dihapus setelah prosesnya benar-benar berhenti. CI membuktikan pohon prosesnya berakhir di Windows, macOS, dan Linux."
        }
      }
    ],
    stack: ["Go", "FFmpeg", "yt-dlp"]
  },
  {
    slug: "kaseto-live-progress",
    project: "kaseto",
    title: {
      en: "Live progress that survives a reconnect",
      id: "Progres langsung yang tetap utuh saat tersambung ulang"
    },
    lead: {
      en: "Kaseto is my own desktop app for downloading and converting audio and video. Its interface follows every job live, even after the connection drops.",
      id: "Kaseto adalah aplikasi desktop buatan saya untuk mengunduh dan mengonversi audio dan video. Tampilannya mengikuti setiap job secara langsung, juga setelah koneksinya sempat putus."
    },
    description: {
      en: "How Kaseto shows live job progress over Server-Sent Events without losing a change of state when a tab reconnects.",
      id: "Cara Kaseto menampilkan progres job lewat Server-Sent Events tanpa kehilangan perubahan status saat tab tersambung ulang."
    },
    problem: {
      en: "The interface follows each job over Server-Sent Events. Reading the stored history and then subscribing leaves a gap: an event fired between the two steps is lost for good, and a reconnecting tab can miss the one change that mattered.",
      id: "Tampilan mengikuti setiap job lewat Server-Sent Events. Membaca riwayat tersimpan lalu berlangganan meninggalkan celah: event yang terjadi di antara dua langkah itu hilang selamanya, dan tab yang tersambung ulang bisa melewatkan satu perubahan yang paling penting."
    },
    steps: [
      {
        title: { en: "Subscribe first, then read", id: "Berlangganan dulu, baru membaca" },
        text: {
          en: "The live stream is opened before the stored history is read. Live events whose sequence number the history already delivered are dropped.",
          id: "Stream langsung dibuka sebelum riwayat tersimpan dibaca. Event langsung yang nomor urutnya sudah dikirim oleh riwayat dibuang."
        }
      },
      {
        title: { en: "Keep what matters", id: "Yang penting disimpan" },
        text: {
          en: "Only state, error and done are stored and can be replayed. Progress may be lost: it is limited to four updates a second, and a reconnect gets one fresh snapshot.",
          id: "Hanya state, error, dan done yang disimpan dan bisa diputar ulang. Progres boleh hilang: dibatasi empat pembaruan per detik, dan koneksi ulang mendapat satu snapshot baru."
        }
      },
      {
        title: { en: "Nobody slows the publisher down", id: "Publisher tidak pernah ditahan" },
        text: {
          en: "A slow subscriber may lose progress, but never a change of state. If sending one would block, that connection is closed.",
          id: "Pelanggan yang lambat boleh kehilangan progres, tapi tidak pernah perubahan status. Jika pengirimannya akan tertahan, koneksi itu ditutup."
        }
      }
    ],
    stack: ["Go", "React", "TypeScript", "SQLite"]
  },
  {
    slug: "kaseto-retries",
    project: "kaseto",
    title: { en: "Retries that know when to give up", id: "Retry yang tahu kapan harus berhenti" },
    lead: {
      en: "Kaseto is my own desktop app for downloading and converting audio and video. When a download fails, it decides by itself whether trying again makes sense.",
      id: "Kaseto adalah aplikasi desktop buatan saya untuk mengunduh dan mengonversi audio dan video. Saat unduhan gagal, Kaseto memutuskan sendiri apakah layak dicoba lagi."
    },
    description: {
      en: "How Kaseto decides which failed downloads to retry, how long to wait, and when to stop asking a source that has said no.",
      id: "Cara Kaseto memutuskan unduhan gagal mana yang diulang, berapa lama menunggu, dan kapan berhenti meminta ke sumber yang menolak."
    },
    problem: {
      en: "A download can fail because the network dropped for a moment, because the source limits how often it can be asked, or because the video is private. Treating all three the same means giving up too early, or hammering a source that has already said no.",
      id: "Unduhan bisa gagal karena jaringan sempat putus, karena sumbernya membatasi laju permintaan, atau karena videonya privat. Memperlakukan ketiganya dengan cara yang sama berarti menyerah terlalu cepat, atau terus membombardir sumber yang sudah menolak."
    },
    steps: [
      {
        title: { en: "Name the failure first", id: "Kenali dulu kegagalannya" },
        text: {
          en: "Every failure is classed as transient, throttled, tool outdated, permanent or local. Only transient and throttled failures are retried, at most three times.",
          id: "Setiap kegagalan digolongkan sebagai sementara, dibatasi, tool usang, permanen, atau lokal. Hanya kegagalan sementara dan dibatasi yang diulang, maksimal tiga kali."
        }
      },
      {
        title: { en: "Wait longer each time", id: "Jedanya makin lama" },
        text: {
          en: "Throttled retries back off from 30 seconds to 5 minutes with ±20% jitter, so jobs that were limited together do not all come back at once.",
          id: "Retry yang dibatasi mundur bertahap dari 30 detik hingga 5 menit dengan jitter ±20%, jadi job yang dibatasi bersamaan tidak kembali serentak."
        }
      },
      {
        title: { en: "One at a time after a 429", id: "Satu per satu setelah 429" },
        text: {
          en: "After an HTTP 429 the scheduler runs one job at a time for five minutes, because parallel downloads only extend the limit.",
          id: "Setelah HTTP 429, scheduler hanya menjalankan satu job selama lima menit, karena unduhan paralel justru memperpanjang pembatasan."
        }
      }
    ],
    stack: ["Go", "SQLite"]
  }
];

/** The case study at an address. */
export function caseStudyAt(slug: string): CaseStudy {
  const study = caseStudies.find((entry) => entry.slug === slug);
  if (!study) throw new Error(`No case study at ${slug}`);
  return study;
}

/** The product a case study is about. */
export function projectOf(study: CaseStudy): Project {
  const project = projects.find((item) => item.id === study.project);
  if (!project) throw new Error(`No product "${study.project}" for the case study ${study.slug}`);
  return project;
}

/** The case study to read after `slug`; after the last one, the first. */
export function nextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.indexOf(caseStudyAt(slug));
  return caseStudies[(index + 1) % caseStudies.length];
}

export interface ExperienceEntry {
  /** Tells the structured data which entry is an employer and which a school. */
  kind: "job" | "freelance" | "education";
  /** Organisation name, the same in both languages. */
  org: string;
  role: Localized<string>;
  period: Period;
  summary: Localized<string>;
}

export const experience: ExperienceEntry[] = [
  {
    kind: "job",
    org: "PT Megatama Inti Solusi",
    role: { en: "Functional Consultant", id: "Functional Consultant" },
    period: { start: "2026-11", end: "present" },
    summary: {
      en: "Working on Microsoft Dynamics 365 Business Central in the AI division.",
      id: "Mengerjakan Microsoft Dynamics 365 Business Central di divisi AI."
    }
  },
  {
    kind: "freelance",
    org: "GM Workspace",
    role: FREELANCE,
    period: { start: "2026-07", end: "present" },
    summary: {
      en: "Designed the payroll engine and its tiered bonuses from start to finish, plus a Google Drive integration with encrypted tokens.",
      id: "Merancang mesin penggajian dan bonus bertingkat dari awal sampai akhir, plus integrasi Google Drive dengan token terenkripsi."
    }
  },
  {
    kind: "job",
    org: "PT Rizq Sanjaya Teknologi",
    role: { en: "Backend developer, intern", id: "Backend developer, magang" },
    period: { start: "2026-02", end: "2026-06" },
    summary: {
      en: "Built the REST API and internal dashboard of RSTPOS, including stock adjustments that are safe from race conditions between branches.",
      id: "Membangun REST API dan dashboard internal RSTPOS, termasuk penyesuaian stok yang aman dari race condition antarcabang."
    }
  },
  {
    kind: "freelance",
    org: "Seria",
    role: FREELANCE,
    period: { start: "2026-01", end: "present" },
    summary: {
      en: "Built the server's website and its store, including the admin CMS, payments through Duitku, and a Java plugin that connects the web to the game server.",
      id: "Membangun situs server dan toko webnya, termasuk CMS admin, pembayaran lewat Duitku, dan plugin Java yang menghubungkan web ke server game."
    }
  },
  {
    kind: "education",
    org: "Politeknik Negeri Lampung",
    role: { en: "D3 Informatics Management", id: "D3 Manajemen Informatika" },
    period: { start: "2023-08", end: "2026-09" },
    summary: {
      en: "Graduated with a GPA of 3.76. Won Best Presentation at Expo 2025 for a campus building reservation system.",
      id: "Lulus dengan IPK 3,76. Juara Best Presentation di Expo 2025 untuk sistem reservasi gedung kampus."
    }
  }
];
