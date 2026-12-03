import fileOverride from './override.json'
import type {
  AssistantKnowledgeItem,
  CreativeLabItem,
  EducationItem,
  ExperienceItem,
  PortfolioItem,
  ResearchItem,
  SocialLink,
  StatItem,
} from '../types/portfolio'

export const STORAGE_CONTENT_KEY = 'rava_hub_content_v1'

interface ContentOverride {
  profile?: Partial<typeof DEFAULT_PROFILE>
  stats?: StatItem[]
  socialLinks?: SocialLink[]
  education?: EducationItem[]
  researchItems?: ResearchItem[]
  experienceTimeline?: ExperienceItem[]
  coreSkills?: string[]
  careerPortfolio?: PortfolioItem[]
  creativeLabItems?: CreativeLabItem[]
}

function readContentOverride(): ContentOverride | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_CONTENT_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ContentOverride
  } catch {
    return null
  }
}

const DEFAULT_PROFILE = {
  name: 'Muhammad Rava Nabiel',
  shortName: 'RAVA NABIEL',
  monogram: 'MRN',
  backdropWord: 'PSYCHOLOGY',
  greeting: {
    id: 'Halo, saya',
    en: "Hello, I'm",
  },
  roleTitle: {
    id: 'Mahasiswa Psikologi · Pemimpin Organisasi · Inovator Digital',
    en: 'Psychology Scholar · Student Leader · Digital Innovator',
  },
  statusBadge: {
    id: 'Terbuka untuk Kolaborasi & Riset',
    en: 'Open for Collab & Research',
  },
  locationPublic: 'Klaten / Surakarta, Indonesia',
  emailPublic: 'nabielrava114@gmail.com',
  // TODO: Ganti dengan path foto portrait terbarumu di folder public/images/portrait.jpg
  portraitUrl: '',
  bio: {
    id: 'Berangkat dari ketertarikan pada cara manusia berpikir, merasa, dan bertumbuh. Saya memadukan pendekatan psikologi klinis yang humanis dengan kepemimpinan strategis dan transformasi digital.',
    en: 'Driven by curiosity about how people think, feel, and grow. I bridge humanist clinical psychology with strategic student leadership and practical digital innovation.',
  },
  manifesto: {
    quote: {
      id: 'Analitis dalam berpikir, humanis dalam memahami manusia. Sekecil apa pun sebuah gagasan, tetaplah gagasan; siapa pun yang bersuara, tetap layak didengar.',
      en: 'Analytical in thought, humanist in understanding people. No matter how small an idea is, it remains an idea; whoever speaks deserves to be heard.',
    },
    values: ['Aktif', 'Kreatif', 'Solutif', 'Humanis'],
    footerNote: {
      id: 'Menuju Pendidikan Profesi Psikolog',
      en: 'Pathway to Professional Psychologist Education',
    },
  },
}

const localOverride = readContentOverride()
const baseOverride = fileOverride as unknown as ContentOverride
const override: ContentOverride = {
  ...baseOverride,
  ...localOverride,
  profile: {
    ...(baseOverride.profile ?? {}),
    ...(localOverride?.profile ?? {}),
  },
}

export const PROFILE = {
  ...DEFAULT_PROFILE,
  ...(override?.profile ?? {}),
  greeting: override?.profile?.greeting ?? DEFAULT_PROFILE.greeting,
  roleTitle: override?.profile?.roleTitle ?? DEFAULT_PROFILE.roleTitle,
  statusBadge: override?.profile?.statusBadge ?? DEFAULT_PROFILE.statusBadge,
  bio: override?.profile?.bio ?? DEFAULT_PROFILE.bio,
  manifesto: override?.profile?.manifesto ?? DEFAULT_PROFILE.manifesto,
}

export const STATS: StatItem[] = override?.stats ?? [
  {
    value: '2023+',
    label: { id: 'Studi Psikologi UMS', en: 'Psychology Studies UMS' },
  },
  {
    value: '2026',
    label: { id: 'Wakil Ketua SPL DPM', en: 'Vice Chair SPL DPM' },
  },
  {
    value: '4+',
    label: { id: 'Tahun Kepemimpinan', en: 'Years of Leadership' },
  },
]

export const SOCIAL_LINKS: SocialLink[] = override?.socialLinks ?? [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@mrofanabuel_',
    url: 'https://instagram.com/mrofanabuel_?bqrl=MWR4dnFuYzVxY3VjaQ==',
    category: 'social',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'Muhammad Rava Nabiel',
    // TODO: Ganti dengan URL LinkedIn aslimu
    url: 'https://linkedin.com',
    category: 'social',
    isPlaceholder: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@shrekyyy-king',
    url: 'https://github.com/shrekyyy-king',
    category: 'code',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@mrofanabuel_',
    // TODO: Ganti dengan URL profil TikTok aslimu
    url: 'https://www.tiktok.com',
    category: 'social',
    isPlaceholder: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'nabielrava114@gmail.com',
    url: 'mailto:nabielrava114@gmail.com',
    category: 'contact',
  },
]

export const EDUCATION: EducationItem[] = override?.education ?? [
  {
    period: '2023 – Sekarang',
    institution: 'Universitas Muhammadiyah Surakarta (UMS)',
    program: {
      id: 'S1 Psikologi — Fokus Minat Psikologi Klinis',
      en: 'B.Sc. in Psychology — Clinical Psychology Interest',
    },
    highlight: {
      id: 'Skripsi: Validasi Instrumen SERVQUAL Dimensi Empathy untuk Kualitas Layanan Akademik UMS',
      en: 'Thesis: Validation of SERVQUAL Empathy Dimension Instrument for Academic Service Quality at UMS',
    },
  },
  {
    period: '2020 – 2023',
    institution: 'MA PPMI Assalaam',
    program: {
      id: 'Jurusan Ilmu Pengetahuan Alam (IPA)',
      en: 'Natural Sciences Track (IPA)',
    },
  },
  {
    period: '2017 – 2020',
    institution: 'MTs PPMI Assalaam',
    program: {
      id: 'Pendidikan Menengah Pertama & Asrama',
      en: 'Junior High & Boarding School',
    },
  },
]

export const RESEARCH_ITEMS: ResearchItem[] = override?.researchItems ?? [
  {
    index: '01',
    title: {
      id: 'Validasi Instrumen SERVQUAL Dimensi Empathy',
      en: 'SERVQUAL Empathy Dimension Instrument Validation',
    },
    context: {
      id: 'Penelitian Skripsi · Psikologi UMS',
      en: 'Undergraduate Thesis · UMS Psychology',
    },
    description: {
      id: 'Menguji validitas dan keandalan instrumen psikometri untuk mengukur sejauh mana dimensi empati tercermin dalam kualitas layanan akademik di lingkungan UMS.',
      en: 'Testing psychometric validity and reliability to measure how the empathy dimension translates into academic service quality at Universitas Muhammadiyah Surakarta.',
    },
    status: { id: 'Sedang Berjalan', en: 'Ongoing' },
  },
  {
    index: '02',
    title: {
      id: 'Observasi & Psikoedukasi Lingkungan Sekolah',
      en: 'School Observation & Psychoeducation Fieldwork',
    },
    context: {
      id: 'Praktik Lapangan · Anak & Remaja',
      en: 'Field Practice · Children & Youth',
    },
    description: {
      id: 'Terjun langsung mengamati karakter, latar belakang, dan dinamika perilaku anak-anak di sekolah, membangun kedekatan dan komunikasi berbasis perspektif individu.',
      en: 'Direct field observation of diverse student personalities and behaviors, translating psychological theory into empathetic rapport and psychoeducation.',
    },
    status: { id: 'Selesai', en: 'Completed' },
  },
  {
    index: '03',
    title: {
      id: 'Pengabdian Masyarakat Guru SD Klaten',
      en: 'Community Service for Primary Teachers in Klaten',
    },
    context: {
      id: 'Pengabdian · SD Muhammadiyah & Aisyiyah Klaten',
      en: 'Outreach · Muhammadiyah & Aisyiyah Primary Schools',
    },
    description: {
      id: 'Mendampingi kegiatan pengabdian bagi para pendidik di Klaten untuk memperkuat perspektif psikologis dalam interaksi belajar mengajar.',
      en: 'Collaborated in community outreach supporting primary school educators in Klaten with practical psychological perspectives.',
    },
    status: { id: 'Selesai', en: 'Completed' },
  },
]

export const EXPERIENCE_TIMELINE: ExperienceItem[] = override?.experienceTimeline ?? [
  {
    index: '01',
    period: '2026',
    role: {
      id: 'Wakil Ketua SPL (Sosial, Pendidikan, dan Legislasi)',
      en: 'Vice Chairperson of SPL (Social, Education & Legislation)',
    },
    organization: 'DPM F Psikologi UMS',
    summary: {
      id: 'Mengoordinasikan serta mengawasi Komisi II dan Badan Legislasi, memimpin pendampingan solusi Kartu Rencana Studi (KRS) mahasiswa, serta menjaga keseimbangan performa dan kemanusiaan di internal organisasi.',
      en: 'Coordinating and supervising Commission II and the Legislation Body, leading student academic study-plan (KRS) advocacy, and cultivating human-centered leadership.',
    },
    tags: ['Governance', 'Advocacy', 'People Leadership'],
  },
  {
    index: '02',
    period: '2025',
    role: {
      id: 'Ketua Komisi Ad-Hoc Transformasi Digitalisasi & Inovasi (TDI)',
      en: 'Chair of Ad-Hoc Commission on Digital Transformation & Innovation',
    },
    organization: 'DPM F Psikologi UMS · Sekaligus Anggota Komisi I',
    summary: {
      id: 'Mengidentifikasi celah sistem kerja organisasi, mendorong inovasi alur digital, memperkuat branding DPM lewat konten digital, serta berperan sebagai Moderator dalam audiensi isu fakultas.',
      en: 'Identified workflow bottlenecks, spearheaded digital innovation and organizational branding, and served as Moderator in faculty-level student hearings.',
    },
    tags: ['Digital Innovation', 'Moderation', 'Branding'],
  },
  {
    index: '03',
    period: '2024',
    role: {
      id: 'Anggota Komisi I & Anggota Badan Legislasi',
      en: 'Member of Commission I & Legislation Body',
    },
    organization: 'DPM F Psikologi UMS',
    summary: {
      id: 'Memulai kiprah legislatif mahasiswa dengan mengawal aspirasi dan mengadvokasikan persoalan sarana serta prasarana fakultas kepada pemangku kebijakan.',
      en: 'Started student legislative service by channeling student aspirations and advocating campus facility improvements to faculty stakeholders.',
    },
    tags: ['Legislation', 'Aspiration', 'Policy'],
  },
  {
    index: '04',
    period: '2024',
    role: {
      id: 'Master of Ceremony (MC) & Panitia Divisi Acara',
      en: 'Master of Ceremony (MC) & Event Division',
    },
    organization: 'Fakultaria ORMABSY 2024',
    summary: {
      id: 'Mengelola alur acara dan memandu audiens mahasiswa baru di panggung fakultas dengan komunikasi publik yang terstruktur dan komunikatif.',
      en: 'Managed event flow and hosted incoming student orientation sessions with clear, engaging public speaking.',
    },
    tags: ['Public Speaking', 'Event Flow'],
  },
  {
    index: '05',
    period: '2017 – 2023',
    role: {
      id: 'Pengurus Asrama, Bagian Kreativitas OSIM & Panitia Mahakarsa 636',
      en: 'Dormitory Officer, Student Creativity Lead & Mahakarsa 636 Committee',
    },
    organization: 'PPMI Assalaam',
    summary: {
      id: 'Membentuk fondasi disiplin, kepemimpinan lapangan, kerja tim asrama, serta eksekusi acara berskala pesantren pada gelaran Mahakarsa 636.',
      en: 'Built foundational field leadership, dormitory coordination, creative student initiatives, and large-scale event execution at PPMI Assalaam.',
    },
    tags: ['Fieldwork', 'Teamwork', 'Creativity'],
  },
]

export const CORE_SKILLS: string[] = override?.coreSkills ?? [
  'Psychological Observation',
  'Psychometric Validation (SERVQUAL)',
  'Public Speaking & MC',
  'Facilitation & Moderation',
  'Leadership & Decision Making',
  'Student Advocacy',
  'Digital Workflow Innovation',
  'Spreadsheet Modeling (Excel)',
  'Financial Web Prototyping',
]

export const CAREER_PORTFOLIO: PortfolioItem[] = override?.careerPortfolio ?? [
  {
    id: 'servqual-empathy',
    index: '01',
    title: {
      id: 'Validasi Instrumen SERVQUAL Dimensi Empathy',
      en: 'SERVQUAL Empathy Psychometric Validation',
    },
    category: { id: 'Riset Psikometri', en: 'Psychometric Research' },
    summary: {
      id: 'Kajian kuantitatif skripsi untuk memastikan butir pengukuran empati layanan akademik akurat, valid, dan dapat diandalkan.',
      en: 'Undergraduate quantitative thesis validating empathy items in academic service quality measurement.',
    },
    impact: {
      id: 'Menjembatani standar layanan akademik dengan kebutuhan emosional mahasiswa.',
      en: 'Bridging institutional service quality with student empathy expectations.',
    },
    tags: ['Psikometri', 'SPSS / Statistik', 'Riset Akademik'],
  },
  {
    id: 'dpm-tdi-transformation',
    index: '02',
    title: {
      id: 'Transformasi Digital & Sistem Kerja DPM TDI',
      en: 'DPM Digital Transformation & Branding Architecture',
    },
    category: { id: 'Inovasi Organisasi', en: 'Organizational Innovation' },
    summary: {
      id: 'Merancang pembenahan alur kerja internal, digitalisasi dokumentasi, dan penguatan komunikasi publik DPM melalui konten terstruktur.',
      en: 'Redesigned internal workflows, digital documentation pipelines, and student parliament public branding.',
    },
    impact: {
      id: 'Mempercepat respons aspirasi serta membuat informasi legislatif lebih mudah dipahami.',
      en: 'Accelerated aspiration handling and made legislative updates accessible.',
    },
    tags: ['Digital Strategy', 'System Design', 'Branding'],
  },
  {
    id: 'krs-advocacy-moderation',
    index: '03',
    title: {
      id: 'Advokasi KRS & Moderasi Audiensi Fakultas',
      en: 'Academic KRS Advocacy & Faculty Hearing Moderation',
    },
    category: { id: 'Advokasi & Mediasi', en: 'Advocacy & Mediation' },
    summary: {
      id: 'Pendampingan mahasiswa terdampak kendala KRS sekaligus menjembatani dialog konstruktif antara mahasiswa dan pihak program studi.',
      en: 'Guided students through study-plan bottlenecks while moderating constructive multi-stakeholder dialogues.',
    },
    impact: {
      id: 'Solusi konkret lintas pihak tanpa kehilangan empati terhadap kondisi tiap mahasiswa.',
      en: 'Delivered actionable resolutions while preserving empathy for individual contexts.',
    },
    tags: ['Moderation', 'Problem Solving', 'Public Speaking'],
  },
]

export const CREATIVE_LAB_ITEMS: CreativeLabItem[] = override?.creativeLabItems ?? [
  {
    id: 'excel-personal-cashflow',
    index: '01',
    category: 'excel',
    title: {
      id: 'Automated Cashflow & Habit Tracker (Excel)',
      en: 'Automated Cashflow & Habit Tracker (Excel)',
    },
    subtitle: {
      id: 'Spreadsheet Engineering · Formula & Dashboard',
      en: 'Spreadsheet Engineering · Formula & Dashboard',
    },
    description: {
      id: 'Ruang untuk template Excel interaktif — pencatatan arus kas, budgeting bulanan, hingga evaluasi produktivitas dengan dashboard otomatis.',
      en: 'Interactive Excel workbook suite covering monthly budgeting, cashflow tracking, and automated productivity dashboards.',
    },
    highlights: [
      { id: 'Pivot & formula dinamis siap pakai', en: 'Dynamic formulas & automated summaries' },
      { id: 'Tampilan bersih untuk pemantauan harian', en: 'Clean daily tracking layout' },
    ],
    actionLabel: { id: 'Buka Preview / Unduh Template', en: 'Open Preview / Download' },
    // TODO: Ganti dengan link Google Drive / GitHub file Excel aslimu
    url: 'https://github.com/shrekyyy-king',
    isPlaceholder: true,
  },
  {
    id: 'financial-web-app',
    index: '02',
    category: 'financial-web',
    title: {
      id: 'Personal Financial Web Dashboard',
      en: 'Personal Financial Web Dashboard',
    },
    subtitle: {
      id: 'Web Utility · Budgeting & Visualisasi',
      en: 'Web Utility · Budgeting & Visualization',
    },
    description: {
      id: 'Eksplorasi web keuangan pribadi untuk memvisualisasikan pemasukan, alokasi pos dana, dan simulasi target tabungan secara instan di browser.',
      en: 'Browser-based personal finance utility to visualize income allocation, expenses, and savings targets interactively.',
    },
    highlights: [
      { id: 'Fokus UX sederhana agar konsisten mencatat', en: 'Frictionless UX built for consistent habit tracking' },
      { id: 'Dapat dibuka langsung dari desktop & HP', en: 'Responsive across desktop and mobile' },
    ],
    actionLabel: { id: 'Kunjungi Live Web', en: 'Launch Live Web' },
    // TODO: Ganti dengan URL repo/GitHub Pages Financial Web aslimu
    url: 'https://github.com/shrekyyy-king',
    isPlaceholder: true,
  },
  {
    id: 'tiktok-storytelling',
    index: '03',
    category: 'tiktok',
    title: {
      id: 'Short-Form Video & Storytelling (TikTok)',
      en: 'Short-Form Video & Storytelling (TikTok)',
    },
    subtitle: {
      id: 'Konten Digital · Refleksi, Psikologi & Produktivitas',
      en: 'Digital Content · Psychology, Reflections & Productivity',
    },
    description: {
      id: 'Kurasi video pendek yang meramu sudut pandang psikologi sehari-hari, dinamika mahasiswa, dan pengemasan visual yang ringkas.',
      en: 'Curated short-form videos blending everyday psychology perspectives, student life reflections, and crisp visual storytelling.',
    },
    highlights: [
      { id: 'Skrip padat & hook pembuka terukur', en: 'Structured scripting & engaging visual hooks' },
      { id: 'Siap diisi embed atau link video pilihan', en: 'Ready for direct video embeds or links' },
    ],
    actionLabel: { id: 'Tonton di TikTok', en: 'Watch on TikTok' },
    // TODO: Ganti dengan URL video TikTok spesifikmu
    url: 'https://www.tiktok.com',
    isPlaceholder: true,
  },
]

export const ASSISTANT_KNOWLEDGE: AssistantKnowledgeItem[] = [
  {
    id: 'profile',
    keywords: ['siapa', 'who', 'rava', 'nabiel', 'profil', 'about', 'latar', 'background'],
    questionSample: {
      id: 'Siapa Muhammad Rava Nabiel?',
      en: 'Who is Muhammad Rava Nabiel?',
    },
    answer: {
      id: `${PROFILE.name} adalah mahasiswa S1 Psikologi Universitas Muhammadiyah Surakarta (angkatan 2023) sekaligus Wakil Ketua SPL DPM F Psikologi UMS 2026. Ia menggabungkan ketertarikan pada psikologi klinis dengan kepemimpinan humanis dan inovasi digital.`,
      en: `${PROFILE.name} is an undergraduate Psychology student at Universitas Muhammadiyah Surakarta (class of 2023) and the 2026 Vice Chair of SPL at DPM F Psychology UMS, blending clinical psychology interests with humanist leadership and digital innovation.`,
    },
  },
  {
    id: 'dpm',
    keywords: ['dpm', 'organisasi', 'spl', 'tdi', 'komisi', 'legislasi', 'krs', 'leadership', 'ketua'],
    questionSample: {
      id: 'Apa pengalaman organisasinya di DPM?',
      en: 'What is his leadership journey at DPM?',
    },
    answer: {
      id: 'Perjalanannya di DPM F Psikologi UMS dimulai 2024 sebagai Anggota Komisi I & Badan Legislasi, lalu 2025 menjadi Ketua Komisi Ad-Hoc Transformasi Digitalisasi & Inovasi (TDI) sekaligus Moderator Audiensi Fakultas, hingga dipercaya sebagai Wakil Ketua SPL pada 2026 yang mengawasi Komisi II, Baleg, dan advokasi KRS.',
      en: 'At DPM F Psychology UMS, Rava started in 2024 as a Member of Commission I & Legislation Body, served in 2025 as Chair of the Ad-Hoc Digital Transformation & Innovation (TDI) Commission and Faculty Hearing Moderator, and became Vice Chair of SPL in 2026.',
    },
  },
  {
    id: 'thesis',
    keywords: ['skripsi', 'riset', 'penelitian', 'servqual', 'empathy', 'empati', 'thesis', 'klinis', 'pendidikan', 'education'],
    questionSample: {
      id: 'Apa topik skripsinya?',
      en: 'What is his thesis topic?',
    },
    answer: {
      id: 'Rava sedang mengerjakan skripsi berjudul "Validasi Instrumen SERVQUAL Dimensi Empathy untuk Mengukur Kualitas Layanan Akademik Universitas Muhammadiyah Surakarta" dan berencana melanjutkan ke Pendidikan Profesi Psikolog.',
      en: 'Rava is working on his thesis titled "Validation of the SERVQUAL Empathy Dimension Instrument to Measure Academic Service Quality at UMS" and plans to pursue Professional Psychologist Education afterward.',
    },
  },
  {
    id: 'skills',
    keywords: ['skill', 'skills', 'kemampuan', 'keahlian', 'bisa', 'public', 'speaking', 'mc', 'psikometri'],
    questionSample: {
      id: 'Apa kemampuan utama Rava?',
      en: 'What are Rava’s core skills?',
    },
    answer: {
      id: `Kompetensi utama Rava meliputi: ${CORE_SKILLS.join(', ')}.`,
      en: `Rava’s core competencies include: ${CORE_SKILLS.join(', ')}.`,
    },
  },
  {
    id: 'lab',
    keywords: ['excel', 'financial', 'keuangan', 'tiktok', 'karya', 'lab', 'project', 'porto', 'showcase'],
    questionSample: {
      id: 'Karya apa saja yang ada di Creative Lab?',
      en: 'What works are in the Creative Lab?',
    },
    answer: {
      id: 'Di luar studi psikologi, Rava membuat ruang Creative Lab yang memuat template Excel (cashflow & habit tracker), Financial Web Dashboard, serta konten video pendek TikTok.',
      en: 'Beyond psychology, Rava maintains a Creative Lab showcasing interactive Excel trackers, a Personal Financial Web Dashboard, and short-form TikTok storytelling.',
    },
  },
  {
    id: 'contact',
    keywords: ['kontak', 'contact', 'email', 'ig', 'instagram', 'github', 'collab', 'hubungi', 'hire'],
    questionSample: {
      id: 'Bagaimana cara menghubungi Rava?',
      en: 'How can I contact Rava?',
    },
    answer: {
      id: `Kamu bisa menghubungi Rava lewat email ${PROFILE.emailPublic}, Instagram @mrofanabuel_, atau melihat repositorinya di GitHub @shrekyyy-king.`,
      en: `You can reach Rava via email at ${PROFILE.emailPublic}, Instagram @mrofanabuel_, or GitHub @shrekyyy-king.`,
    },
  },
]
