import type { Lang } from '../types.ts'

/**
 * Wording that only the CV needs: short bullets instead of the site's paragraphs,
 * and one version per career direction. Every fact here already appears on the
 * site; cv.test.ts checks the numbers and names against the site data.
 */
export type Role = 'devops' | 'cyber' | 'se'
export const ROLES: Role[] = ['devops', 'cyber', 'se']
/** Folder names under resume/. */
export const ROLE_FOLDER: Record<Role, string> = {
  devops: 'DevOps',
  cyber: 'Cybersecurity',
  se: 'Software-Engineer',
}

export type SkillRow = { label: string; ids: string[] }

export type RoleCv = {
  subtitle: string
  profile: string
  /** Project ids, in the order they are shown. Projects left out are not on this CV. */
  projects: string[]
  /** Replaces the default bullets of a project for this role. */
  bullets: Record<string, string[]>
  /** Competitions can come before projects when they are the stronger evidence. */
  activitiesFirst: boolean
  skills: SkillRow[]
}

export type CvText = {
  titles: { profile: string; education: string; projects: string; skills: string; activities: string; certificates: string; contact: string }
  /** Profile of the one neutral resume (the role CVs use their own). */
  resumeProfile: string
  /** Default bullets for each project. */
  bullets: Record<string, string[]>
  /** One line per activity, in place of the site's longer summary. */
  activityLines: Record<string, string>
  /** Project names the CV prints in place of the site's (the site card says "This website"). */
  projectNames: Record<string, string>
  roles: Record<Role, RoleCv>
}

const SECURITY_ALL = [
  'password-hashing',
  'sqli-prevention',
  'xss-escaping',
  'upload-validation',
  'rate-limit',
  'wireshark',
  'cyberchef',
  'ffuf',
  'exiftool',
  'hex-editor',
  'registry-forensics',
  'steganography',
  'burp-suite',
]

const skillRows = {
  devops: [
    { label: 'DevOps', ids: ['docker', 'github-actions', 'pnpm-monorepo', 'apache-xampp', 'firebase-hosting', 'linux', 'bash'] },
    { label: 'Security', ids: ['password-hashing', 'sqli-prevention', 'rate-limit', 'wireshark', 'burp-suite'] },
    { label: 'Backend', ids: ['express', 'postgresql', 'mysql', 'fastapi'] },
    { label: 'Languages', ids: ['python', 'typescript', 'javascript', 'php', 'sql'] },
    { label: 'Testing', ids: ['vitest', 'playwright', 'eslint'] },
  ],
  cyber: [
    { label: 'Security', ids: SECURITY_ALL },
    { label: 'DevOps', ids: ['linux', 'bash', 'docker'] },
    { label: 'Languages', ids: ['python', 'php', 'sql', 'javascript'] },
    { label: 'Web', ids: ['express', 'postgresql', 'mysql', 'html', 'css'] },
  ],
  se: [
    { label: 'Languages', ids: ['python', 'typescript', 'javascript', 'php', 'sql'] },
    { label: 'Frontend', ids: ['html', 'css', 'react', 'nextjs', 'tailwind', 'threejs', 'vite'] },
    { label: 'Backend', ids: ['express', 'fastapi', 'postgresql', 'mysql', 'firebase'] },
    { label: 'Testing', ids: ['vitest', 'playwright', 'eslint'] },
    { label: 'DevOps', ids: ['docker', 'github-actions', 'pnpm-monorepo'] },
    { label: 'AI / ML', ids: ['pytorch', 'tensorflowjs', 'pose-estimation'] },
    { label: 'Security', ids: ['password-hashing', 'sqli-prevention', 'xss-escaping'] },
  ],
} satisfies Record<Role, SkillRow[]>

export const CV_TEXT: Record<Lang, CvText> = {
  en: {
    titles: {
      profile: 'Profile',
      education: 'Education',
      projects: 'Projects',
      skills: 'Skills',
      activities: 'Competitions and camps',
      certificates: 'Certificates',
      contact: 'Contact',
    },
    resumeProfile:
      'Year-3 Computer Engineering student looking for an internship in DevOps, with Cyber Security as a second direction. I like to see the whole system first and fix a problem at its root. I worked in a team on SignLearn (Docker Compose, PostgreSQL, more than 5,000 automated tests), and my team reached the Top 50 finalists at the OIC InsurTech Award 2026.',
    bullets: {
      signlearn: [
        'Video platform for deaf and hard-of-hearing viewers: several AI models transcribe speech, write Thai captions and match sign gestures, and a person approves the result.',
        'Whole system from the database and Docker to more than 5,000 automated tests, in a pnpm monorepo with Docker Compose and PostgreSQL.',
        'Developed with an AI coding agent (Claude Code) under human approval. Not deployed to a real server yet and no penetration test.',
      ],
      tablenow: [
        'Table booking from the restaurant’s real floor plan, with owner tools and double-booking prevention.',
        'PHP and MySQL with plain HTML, CSS and JavaScript on Apache (XAMPP); prepared statements, password hashing and upload validation by file content.',
      ],
      'ai-lucent': [
        'Chest X-ray demo comparing DenseNet-121 with ConvNeXt-Tiny, with Grad-CAM heatmaps. Mean AUROC 0.818 and 0.820. For education only.',
      ],
      tendonix: ['Tracks recovery after knee surgery: measures the knee angle from the camera with pose detection (TensorFlow.js).'],
      'portfolio-site': [
        'My portfolio site: typed Thai and English data, tests that both versions state the same facts, accessibility checks, tested and deployed to GitHub Pages by GitHub Actions on every push.',
      ],
    },
    projectNames: { 'portfolio-site': 'My Portfolio Web' },
    activityLines: {
      'oic-insurtech': 'Team TOK ROB LAK built CareFall AI, which estimates the risk of a fall from a camera.',
      'ctf-bootcamp': 'Attack and defense practice: Windows Registry forensics, ICMP traffic in Wireshark, SQL injection, an exposed .git folder found with ffuf.',
      'cyber-camp': 'Digital forensics and steganography: PNG structure in a hex editor, a file hidden at the end of an image, metadata with ExifTool and CyberChef.',
    },
    roles: {
      devops: {
        subtitle: 'Computer Engineering Student · DevOps',
        profile:
          'Year-3 Computer Engineering student looking for a DevOps internship. I like to see the whole system first and fix a problem at its root. I worked in a team on SignLearn (Docker Compose, PostgreSQL, more than 5,000 automated tests), and my team reached the Top 50 finalists at the OIC InsurTech Award 2026. Cyber Security is my second interest.',
        projects: ['signlearn', 'portfolio-site', 'tablenow', 'ai-lucent', 'tendonix'],
        bullets: {
          'portfolio-site': [
            'Type check, unit, browser and accessibility tests run, and the site deploys to GitHub Pages, with GitHub Actions on every push.',
          ],
        },
        activitiesFirst: false,
        skills: skillRows.devops,
      },
      cyber: {
        subtitle: 'Computer Engineering Student · Cybersecurity',
        profile:
          'Year-3 Computer Engineering student looking for a Cyber Security internship. I practise attack and defense in a CTF bootcamp and a Cyber Security Camp (forensics, steganography, network traffic, web testing), and I build security into my own projects. My team reached the Top 50 finalists at the OIC InsurTech Award 2026.',
        projects: ['tablenow', 'signlearn', 'portfolio-site', 'ai-lucent', 'tendonix'],
        bullets: {
          tablenow: [
            'Table booking with double-booking prevention. Security: prepared statements against SQL injection, password hashing, XSS prevention and upload validation by file content.',
          ],
          signlearn: [
            'Video platform for deaf and hard-of-hearing viewers, with several AI models and a person approving the result. Developed with an AI coding agent (Claude Code).',
            'Security: argon2id password hashing, upload validation by file content, rate limit, Helmet and session cookies.',
            'Not deployed to a real server yet and no penetration test.',
          ],
        },
        activitiesFirst: true,
        skills: skillRows.cyber,
      },
      se: {
        subtitle: 'Computer Engineering Student · Software Engineering',
        profile:
          'Year-3 Computer Engineering student looking for a software engineering internship. I build full-stack web apps in a team (SignLearn: Next.js, Express and PostgreSQL, with more than 5,000 automated tests) and care about testing and accessibility. My team reached the Top 50 finalists at the OIC InsurTech Award 2026.',
        projects: ['signlearn', 'tablenow', 'tendonix', 'ai-lucent', 'portfolio-site'],
        bullets: {
          signlearn: [
            'Video platform for deaf and hard-of-hearing viewers: several AI models transcribe speech, write Thai captions and match sign gestures, and a person approves the result.',
            'Full-stack TypeScript monorepo (Next.js, Express, Prisma, PostgreSQL) covered by more than 5,000 automated tests.',
            'Developed with an AI coding agent (Claude Code) under human approval. Not deployed to a real server yet and no penetration test.',
          ],
          tablenow: [
            'Table booking from the restaurant’s real floor plan: owners draw the plan and manage bookings, and the system prevents double bookings.',
          ],
        },
        activitiesFirst: false,
        skills: skillRows.se,
      },
    },
  },
  th: {
    titles: {
      profile: 'ข้อมูลโดยสรุป',
      education: 'การศึกษา',
      projects: 'ผลงาน',
      skills: 'ทักษะ',
      activities: 'การแข่งขันและค่าย',
      certificates: 'ใบรับรอง',
      contact: 'ติดต่อ',
    },
    resumeProfile:
      'นักศึกษาวิศวกรรมคอมพิวเตอร์ ชั้นปีที่ 3 สนใจฝึกงานด้าน DevOps และ Cyber Security ชอบมองระบบทั้งหมดก่อนแล้วแก้ปัญหาที่ต้นเหตุ เคยทำงานเป็นทีมใน SignLearn (Docker Compose, PostgreSQL, การทดสอบอัตโนมัติกว่า 5,000 รายการ) และทีมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award 2026',
    bullets: {
      signlearn: [
        'แพลตฟอร์มวิดีโอสำหรับคนหูหนวกและหูตึง AI หลายตัวช่วยกันถอดเสียง เขียนคำบรรยายภาษาไทย และจับคู่ท่ามือ แล้วให้คนเป็นผู้อนุมัติ',
        'ครอบคลุมทั้งระบบตั้งแต่ฐานข้อมูลและ Docker ไปจนถึงการทดสอบอัตโนมัติกว่า 5,000 รายการ ใน pnpm monorepo ที่ใช้ Docker Compose และ PostgreSQL',
        'พัฒนาด้วย AI agent สำหรับเขียนโค้ด (Claude Code) ภายใต้การอนุมัติของคน ยังไม่ได้ติดตั้งบนเซิร์ฟเวอร์จริงและยังไม่ได้ทำ penetration test',
      ],
      tablenow: [
        'ระบบจองโต๊ะจากผังร้านจริง มีเครื่องมือสำหรับเจ้าของร้านและป้องกันการจองซ้ำ',
        'PHP และ MySQL กับ HTML, CSS และ JavaScript ล้วนบน Apache (XAMPP) ใช้ prepared statement แฮชรหัสผ่าน และตรวจไฟล์อัปโหลดจากเนื้อไฟล์',
      ],
      'ai-lucent': [
        'เว็บสาธิตโมเดลอ่านภาพเอกซเรย์ทรวงอก เทียบ DenseNet-121 กับ ConvNeXt-Tiny พร้อมแผนที่ความร้อน Grad-CAM ค่า AUROC เฉลี่ย 0.818 และ 0.820 เพื่อการศึกษาเท่านั้น',
      ],
      tendonix: ['เว็บติดตามการฟื้นตัวหลังผ่าตัดเข่า วัดมุมเข่าจากกล้องด้วย pose detection (TensorFlow.js)'],
      'portfolio-site': [
        'เว็บพอร์ตโฟลิโอของฉัน: ข้อมูลไทยและอังกฤษที่มีชนิดข้อมูลกำกับ เทสต์ตรวจว่าสองภาษาบอกข้อเท็จจริงตรงกัน ตรวจ accessibility และทดสอบกับ deploy ขึ้น GitHub Pages ด้วย GitHub Actions ทุกครั้งที่ push',
      ],
    },
    projectNames: { 'portfolio-site': 'เว็บพอร์ตโฟลิโอของฉัน' },
    activityLines: {
      'oic-insurtech': 'ทีม TOK ROB LAK สร้าง CareFall AI ประเมินความเสี่ยงการล้มจากกล้อง',
      'ctf-bootcamp': 'ฝึกทั้งฝั่งโจมตีและป้องกัน: วิเคราะห์ Windows Registry, ดูทราฟฟิก ICMP ด้วย Wireshark, ทดสอบ SQL injection, หาโฟลเดอร์ .git ที่เปิดทิ้งไว้ด้วย ffuf',
      'cyber-camp': 'digital forensics และ steganography: อ่านโครงสร้าง PNG ใน hex editor, ดึงไฟล์ที่ซ่อนท้ายภาพ, ตรวจ metadata ด้วย ExifTool และ CyberChef',
    },
    roles: {
      devops: {
        subtitle: 'นักศึกษาวิศวกรรมคอมพิวเตอร์ · DevOps',
        profile:
          'นักศึกษาวิศวกรรมคอมพิวเตอร์ ชั้นปีที่ 3 สนใจฝึกงานด้าน DevOps ชอบมองระบบทั้งหมดก่อนแล้วแก้ปัญหาที่ต้นเหตุ เคยทำงานเป็นทีมใน SignLearn (Docker Compose, PostgreSQL, การทดสอบอัตโนมัติกว่า 5,000 รายการ) และทีมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award 2026 สนใจ Cyber Security เป็นอันดับรอง',
        projects: ['signlearn', 'portfolio-site', 'tablenow', 'ai-lucent', 'tendonix'],
        bullets: {
          'portfolio-site': [
            'ทุกครั้งที่ push จะรัน type check เทสต์หน่วย เทสต์บนเบราว์เซอร์และ accessibility แล้ว deploy ขึ้น GitHub Pages ด้วย GitHub Actions',
          ],
        },
        activitiesFirst: false,
        skills: skillRows.devops,
      },
      cyber: {
        subtitle: 'นักศึกษาวิศวกรรมคอมพิวเตอร์ · Cybersecurity',
        profile:
          'นักศึกษาวิศวกรรมคอมพิวเตอร์ ชั้นปีที่ 3 สนใจฝึกงานด้าน Cyber Security ฝึกทั้งฝั่งโจมตีและป้องกันในค่าย CTF และ Cyber Security Camp (forensics, steganography, ทราฟฟิกเครือข่าย, ทดสอบเว็บ) และใส่ความปลอดภัยเข้าไปในโปรเจกต์ของตัวเอง ทีมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award 2026',
        projects: ['tablenow', 'signlearn', 'portfolio-site', 'ai-lucent', 'tendonix'],
        bullets: {
          tablenow: [
            'ระบบจองโต๊ะที่ป้องกันการจองซ้ำ ด้านความปลอดภัย: prepared statement กัน SQL injection, แฮชรหัสผ่าน, ป้องกัน XSS และตรวจไฟล์อัปโหลดจากเนื้อไฟล์',
          ],
          signlearn: [
            'แพลตฟอร์มวิดีโอสำหรับคนหูหนวกและหูตึง ใช้ AI หลายตัวและให้คนอนุมัติผลงาน พัฒนาด้วย AI agent สำหรับเขียนโค้ด (Claude Code)',
            'ความปลอดภัย: แฮชรหัสผ่านด้วย argon2id, ตรวจไฟล์อัปโหลดจากเนื้อไฟล์, rate limit, Helmet และ session cookie',
            'ยังไม่ได้ติดตั้งบนเซิร์ฟเวอร์จริงและยังไม่ได้ทำ penetration test',
          ],
        },
        activitiesFirst: true,
        skills: skillRows.cyber,
      },
      se: {
        subtitle: 'นักศึกษาวิศวกรรมคอมพิวเตอร์ · Software Engineering',
        profile:
          'นักศึกษาวิศวกรรมคอมพิวเตอร์ ชั้นปีที่ 3 สนใจฝึกงานด้านวิศวกรรมซอฟต์แวร์ ทำเว็บแอปแบบ full-stack เป็นทีม (SignLearn: Next.js, Express และ PostgreSQL มีการทดสอบอัตโนมัติกว่า 5,000 รายการ) ใส่ใจเรื่องการทดสอบและ accessibility ทีมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award 2026',
        projects: ['signlearn', 'tablenow', 'tendonix', 'ai-lucent', 'portfolio-site'],
        bullets: {
          signlearn: [
            'แพลตฟอร์มวิดีโอสำหรับคนหูหนวกและหูตึง AI หลายตัวช่วยกันถอดเสียง เขียนคำบรรยายภาษาไทย และจับคู่ท่ามือ แล้วให้คนเป็นผู้อนุมัติ',
            'monorepo แบบ full-stack TypeScript (Next.js, Express, Prisma, PostgreSQL) มีการทดสอบอัตโนมัติกว่า 5,000 รายการ',
            'พัฒนาด้วย AI agent สำหรับเขียนโค้ด (Claude Code) ภายใต้การอนุมัติของคน ยังไม่ได้ติดตั้งบนเซิร์ฟเวอร์จริงและยังไม่ได้ทำ penetration test',
          ],
          tablenow: [
            'ระบบจองโต๊ะจากผังร้านจริง เจ้าของร้านวาดผังและจัดการการจองเอง และระบบป้องกันการจองซ้ำ',
          ],
        },
        activitiesFirst: false,
        skills: skillRows.se,
      },
    },
  },
}
