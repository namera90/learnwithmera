/*
  ============================================================
  CELL & STORY — YOUR CONTENT
  ============================================================
  This is the only file you need to edit for day-to-day changes:
  prices, class dates, form links and dashboards.
  Save, then upload the folder again (see README.md).
  Tip: if the page goes blank after an edit, you are probably
  missing a comma or a quote. Press F12 > Console to see the line.
  ============================================================
*/

window.SITE = {
  brand: "Learn with Mera",
  owner: "Amera",
  email: "", // leave empty to hide email everywhere
  threads: "https://www.threads.com/@ameraxnazmi",
  threadsHandle: "@ameraxnazmi",
  // your photo for the About section: put it in media/ and write its name here, e.g. "media/amera.jpg"
  photo: "",
};

/* ---------- The recording you sell all year ---------- */
window.REPACK = {
  name: "Excel Repack",
  price: "RM20",
  // Google Form where people order and pay
  order: "https://forms.gle/GmWaPBbFVvvBYuSw7",
  // set to false to show "Sold out for now" instead of the buy button
  open: true,
};

/* ---------- Free download ----------
   Files live in your Google Drive folder (shared as "Anyone with the link").
   To swap the file: right-click it in Drive > Share > Copy link, take the long id
   between /d/ and /view, and paste it below. */
window.FREEBIE = {
  title: { en: "Power BI for Beginners", ms: "Power BI untuk Pemula" },
  kind: { en: "Practice Ebook + practice files", ms: "Practice Ebook + fail latihan" },
  pdfId: "1yp3ae_HZrFO1fJN9HArT1Uw3Ox54UIdE",
  pdfSize: "3.1 MB",
  zipId: "101i9oyUa8IjkZspK4mdyh2iG5DSofOaZ",
  folder: "https://drive.google.com/drive/folders/17lhg45mHMOUY1URU3zIL6-pRG4z77XxV",
};

/* ---------- Live classes ----------
   A class hides itself after its date has passed.
   status: "open"  -> Register button
           "full"  -> "Fully booked" + a nudge to buy the Repack
   date: "YYYY-MM-DD", start / end: 24-hour "HH:MM", Malaysia time.
*/
window.CLASSES = [
  {
    tool: "Excel",
    title: { en: "Excel + AI for Beginners", ms: "Excel + AI untuk Pemula" },
    kind: { en: "Intensive live class", ms: "Kelas intensif secara langsung" },
    date: "2027-01-30",
    start: "10:00",
    end: "12:30",
    price: "RM30",
    status: "open",
    register: "https://forms.gle/MZ1uvaVYrTr8pgK77",
    topics: {
      en: ["Data cleaning", "XLOOKUP and VLOOKUP", "PivotTables", "Dashboard design", "Using AI to work faster in Excel"],
      ms: ["Kemaskan data", "XLOOKUP dan VLOOKUP", "PivotTable", "Reka bentuk dashboard", "Guna AI untuk siapkan kerja Excel lebih cepat"],
    },
    includes: {
      en: ["Full class recording", "Learning materials", "E-certificate of participation"],
      ms: ["Rakaman penuh kelas", "Bahan pembelajaran", "E-sijil penyertaan"],
    },
  },
];

/* ---------- Dashboards ----------
   One block per dashboard. Files go in media/<slug>/ :
   reel.mp4 (short screen recording) and 1.webp, 2.webp ... (stills).
   room = the colours the gallery takes on while this dashboard is in view.
*/
window.PROJECTS = [
  {
    slug: "lembayu-excel",
    title: "Lembayu Kitchen",
    subtitle: "Excel edition, kampung heritage restaurant",
    tool: "Excel",
    date: "2026-12",
    summary:
      "The same restaurant data as the Power BI version, rebuilt in Excel. It opens on a kampung house by day or by night, then moves through Overview, Menu and Service pages that all answer to the same slicers.",
    question: "Which dishes, sessions and booking channels drive the year?",
    features: [
      "Cover page with day and night artwork",
      "Month, session and booking-channel slicers on every page",
      "Light and dark mode across all pages",
      "Overview, Menu and Service pages with plain-word headlines",
    ],
    pages: [
      { img: "1.webp", caption: "Cover page, day" },
      { img: "2.webp", caption: "Overview, light mode" },
      { img: "3.webp", caption: "Menu, light mode" },
      { img: "4.webp", caption: "Service, light mode" },
      { img: "5.webp", caption: "Cover page, night" },
      { img: "6.webp", caption: "Overview, dark mode" },
      { img: "7.webp", caption: "Menu, dark mode" },
    ],
    room: { bg: "#2a1626", ink: "#f6ecf2", accent: "#d58ac0" },
  },
  {
    slug: "sales-report",
    title: "Electronics Sales Report",
    subtitle: "34 stores across Malaysia, 2024 to 2025",
    tool: "Power BI",
    date: "2026-12",
    reel: false,
    summary:
      "A sales report for an electronics chain. It opens on a product-showcase cover, then moves through Overview, Products, Stores and Customers pages, with a store map that replays two years of revenue month by month.",
    question: "Which products, stores and regions drive revenue?",
    features: [
      "Cover page with device artwork, in light and dark",
      "Year, region and category filters with a one-line summary",
      "Store map that plays January 2024 to December 2025",
      "Product leaderboard and region scorecard",
    ],
    pages: [
      { img: "1.webp", caption: "Cover page, light" },
      { img: "2.webp", caption: "Overview" },
      { img: "3.webp", caption: "Products, light mode" },
      { img: "4.webp", caption: "Products, dark mode" },
      { img: "5.webp", caption: "Stores, with the animated map" },
      { img: "6.webp", caption: "Cover page, dark" },
    ],
    room: { bg: "#0b1220", ink: "#eef3ff", accent: "#4da3ff" },
  },
  {
    slug: "kinora",
    title: "Kinora",
    subtitle: "Cinema box office, 14 cinemas",
    tool: "Excel",
    date: "2026-12",
    reel: false,
    summary:
      "A year of ticket and snack sales for a fictional cinema chain. It opens on a ticket-stub cover, then one page shows monthly sales, top films, show times, regions and booking channels, filtered by quarter, region, day type and film origin.",
    question: "Which films, show times and channels sold the most tickets?",
    features: [
      "Ticket-stub cover page with light and dark themes",
      "Slicers for quarter, region, day type and film origin",
      "Heatmap of tickets by show time and day",
      "No. 1 film card that updates with every filter",
    ],
    pages: [
      { img: "1.webp", caption: "Cover page, light" },
      { img: "2.webp", caption: "Box Office 2025, dark mode" },
      { img: "3.webp", caption: "Filtered to Asian films, light mode" },
      { img: "4.webp", caption: "Filtered to Hollywood, dark mode" },
    ],
    room: { bg: "#2a1838", ink: "#f6eefa", accent: "#f4a7c8" },
  },
  {
    slug: "orchid-ember",
    title: "Orchid & Ember",
    subtitle: "Coffee and tea house, fifteen cafés",
    tool: "Power BI",
    date: "2026-11",
    summary:
      "Two years of sales for a Malaysian café brand. It opens like a magazine cover with a latte seen from above, and moves from morning to evening with one switch.",
    question: "What do Malaysians order, and when do they come in?",
    features: [
      "Cover page with links straight to each section",
      "Morning and evening themes with matching artwork",
      "Bubble chart that weighs popular items against profitable ones",
      "Promotion table showing orders, discount and net sales",
    ],
    pages: [
      { img: "1.webp", caption: "Cover page, morning mode" },
      { img: "2.webp", caption: "The Daily Grind, sales overview" },
      { img: "3.webp", caption: "What Malaysia Sips, the menu" },
      { img: "4.webp", caption: "Guests and Moments, evening mode" },
      { img: "5.webp", caption: "Cover page, evening mode" },
      { img: "6.webp", caption: "Guests and Moments, morning mode" },
    ],
    room: { bg: "#2B1B2F", ink: "#F4EEE8", accent: "#E0AE63" },
  },
  {
    slug: "lembayu",
    title: "Lembayu",
    subtitle: "Power BI edition, kampung heritage restaurant",
    tool: "Power BI",
    date: "2026-12",
    summary:
      "A full-year performance report for a Malay heritage restaurant. It opens on a cover page with a kampung house at sunset, and switches to night with one click.",
    question: "Which dishes, days and guests bring in the most money?",
    features: [
      "Cover page with day and night artwork",
      "Month filter shared across every page",
      "Key findings written in plain words, not just charts",
      "Food cost by category to show where the margin is",
    ],
    pages: [
      { img: "1.webp", caption: "Cover page, day mode" },
      { img: "2.webp", caption: "Sales overview" },
      { img: "3.webp", caption: "Menu performance, night mode" },
      { img: "4.webp", caption: "Guests and bookings" },
      { img: "5.webp", caption: "Cover page, night mode" },
    ],
    room: { bg: "#2B1A10", ink: "#F7E9D7", accent: "#F0A04B" },
  },
  {
    slug: "muse-coffee",
    title: "Muse Coffee",
    subtitle: "Ten outlets across the peninsula",
    tool: "Excel",
    date: "2026-11",
    summary:
      "A coffee chain report with five pages, from a year-to-date receipt to an hour-by-hour rush map. Region and menu filters change every page at once.",
    question: "When and where do people buy their coffee?",
    features: [
      "Bubble map of outlets across Peninsular Malaysia",
      "Heatmap of sales by day and hour",
      "Year-to-date summary styled like a receipt",
      "Light and dark mode switch",
    ],
    pages: [
      { img: "1.webp", caption: "Overview, dark mode" },
      { img: "2.webp", caption: "Stores and outlet ranking" },
      { img: "3.webp", caption: "Daily rhythm, light mode" },
      { img: "4.webp", caption: "Daily rhythm, dark mode" },
      { img: "5.webp", caption: "Overview, light mode" },
    ],
    room: { bg: "#1C2550", ink: "#E8ECFA", accent: "#AEB8FF" },
  },
  {
    slug: "pearl-tide",
    title: "Pearl Tide",
    subtitle: "Hotel intelligence",
    tool: "Excel",
    date: "2026-11",
    summary:
      "A hotel report covering revenue, occupancy and guest channels. The light theme is Pearl Tide, the dark theme is Abyss, and the filters stay in sync across all pages.",
    question: "Which rooms, channels and guests fill the hotel?",
    features: [
      "Five slicer groups synced on every page",
      "Key insights that rewrite themselves when you filter",
      "Revenue and bookings on one combined chart",
      "Two full themes: Pearl Tide and Abyss",
    ],
    pages: [
      { img: "1.webp", caption: "Hotel performance overview" },
      { img: "2.webp", caption: "Guests and channels" },
      { img: "3.webp", caption: "Overview in the Abyss theme" },
      { img: "4.webp", caption: "Rooms and stays in the Abyss theme" },
    ],
    room: { bg: "#0E3A4F", ink: "#E6F6F8", accent: "#7FD3DE" },
  },
  {
    slug: "smartpay-meetings",
    title: "SmartPay",
    subtitle: "Project meetings tracker",
    tool: "Excel",
    date: "2026-11",
    summary:
      "A tracker for a project team's meetings, action items and decisions. It shows who is carrying the most work and which tasks are running late.",
    question: "Is the team keeping up with what it agreed to do?",
    features: [
      "Overdue tasks listed by how many days late",
      "Workload by person, split into done and open",
      "Decision log with the latest entries",
      "Porcelain and Titanium themes",
    ],
    pages: [
      { img: "1.webp", caption: "Overview" },
      { img: "2.webp", caption: "Action items" },
      { img: "3.webp", caption: "Decisions, Porcelain theme" },
      { img: "4.webp", caption: "Decisions, Titanium theme" },
    ],
    room: { bg: "#221C3A", ink: "#F1ECF6", accent: "#B3A6FF" },
  },
  {
    slug: "cafe-orders",
    title: "Café Orders",
    subtitle: "Weekly sales dashboard",
    tool: "Excel",
    date: "2026-11",
    summary:
      "A one-page sales dashboard for a small café, built from a cleaned orders sheet. Click any button on the left and every chart answers at once.",
    question: "What sold, who sold it, and how did customers pay?",
    features: [
      "Slicer buttons for category, payment and shift",
      "Daily sales trend with labelled points",
      "Staff performance ranking",
      "Dark and light versions of the same page",
    ],
    pages: [
      { img: "1.webp", caption: "Dark version, filtered to coffee" },
      { img: "2.webp", caption: "Light version, all orders" },
      { img: "3.webp", caption: "Light version, filtered by payment" },
    ],
    room: { bg: "#2A1B3D", ink: "#F4F0FA", accent: "#3FE0C5" },
  },
];

/* ---------- What learners say ----------
   Words are copied exactly as people typed them (typos and all). Only first names are shown.
   "img" is the original screenshot, shown when a visitor taps "See the original". */
window.VOICES = {
  pull: { text: "…everything felt clear, practical and easy to execute.", who: "Power BI class · Aug 2026" },
  cards: [
    { text: "Ms. Amera is such a patient and clear teacher, guiding us slowly step by step, and this was really my first time getting to try Power BI properly. Thank you so much also for the recording and bahan-bahan provided, saya boleh practice lagi so I can understand better…", tag: "Power BI", when: "Aug 2026", via: "after", img: "media/voices/v-pbi-aug-1.webp" },
    { text: "I joined your class yesterday..masyaAllah sgt2 bg value add for my job. Thank you so much. Cant wait for powerBI class", tag: "Excel", when: "Nov 2026", via: "dm", img: "media/voices/v-dm-excel-job.webp" },
    { text: "i really enjoyed the power bi class! the trainer was very professional, eloquent and excellent at explaining each step in a way that was easy to understand and follow. the pace was just right - not too fast or too slow.", tag: "Power BI", when: "Aug 2026", via: "after", img: "media/voices/v-pbi-aug-2.webp" },
    { text: "Hi dear thank you so much sangat mudah paham ur power bi class, walaupun i guna yang recorder version… Semoga segala ilu dihalalkan dan nak join next class dec nnt!", tag: "Power BI", when: "Nov 2026", via: "dm", rec: true, img: "media/voices/v-dm-pbi-rec.webp" },
    { text: "Good experience! The pace was well-structured, and the teaching style was very engaging. I was able to follow along effortlessly and feel much more confident using Power BI now", tag: "Power BI", when: "Aug 2026", via: "after", img: "media/voices/v-pbi-aug-3.webp" },
    { text: "Assalamualaikum sis, sy br abis tgk video kelas excel. Alhamdulillah. Senang faham dan bnyk ilmu baru sy dpt.", tag: "Excel", when: "Nov 2026", via: "dm", rec: true, img: "media/voices/v-dm-excel-rec.webp" }
  ],
  chat: [
    [
      ["Maslina", "Thank you. The training was very clear and easy to follow. I'll definitely use AI in Excel.", "Excel"],
      ["Liyana", "best,.senang faham. sebelum ni training excel takde ajar mcm ni", "Excel"],
      ["Fatihah", "best sangat, senang faham, pace sedang2", "Excel"],
      ["Alvis", "bestt, terpegun part AI tu", "Excel"],
      ["Siti", "Best2...boleh tambah ilmu baru...x pernah guna AI lagi untuk Excel...", "Excel"],
      ["Mahalia", "jelas sng phm.", "Excel"],
      ["Nina", "Best dan mudah faham", "Excel"],
      ["Amirah", "banyak ilmu dapat", "Excel"]
    ],
    [
      ["Siti", "Cant believe i dpt buat my first dashboard🥹", "Power BI"],
      ["Hana", "thank you for the knowledge! well delivered", "Power BI"],
      ["Abu", "Alhamdulillah. Terima kasih Amera ajar. This is my first time kenal Power BI. Allahummabareek", "Power BI"],
      ["Najwa", "The class content was valuable and relevant", "Power BI"],
      ["Aida", "thank youu , very easy to follow and understand 👍", "Power BI"],
      ["Nasra", "tq for the extra AI sharing", "Power BI"],
      ["Putri", "tapi once faham excel and join power BI class easy sangat nak faham power BI lagi easy sangat sangat", "Power BI"],
      ["Nornasuha", "explain sgt details.. good job!", "Power BI"],
      ["Muhammad", "Very informative", "Power BI"]
    ]
  ]
};
