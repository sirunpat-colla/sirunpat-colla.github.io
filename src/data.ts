import type { SiteData } from './types'

export { dataEn } from './data.en'

export const dataTh: SiteData = {
  lang: 'th',
  ui: {
    nav: {
      label: 'เมนูหลัก',
      projects: 'งาน',
      skills: 'ทักษะ',
      activities: 'กิจกรรม',
      education: 'การศึกษา',
      contact: 'ติดต่อ',
    },
    sections: {
      projects: 'งานที่ผมภูมิใจ',
      skills: 'แผนผังทักษะ',
      activities: 'กิจกรรมและงานแข่ง',
      education: 'การศึกษาและใบเซอร์',
      contact: 'ติดต่อ',
    },
    resume: { download: 'ดาวน์โหลด Resume', soon: 'Resume (เร็ว ๆ นี้)' },
    photoAlt: 'รูปถ่ายของฟิน',
    waiting: 'รอรูปจริง',
    shotAlt: (name) => `หน้าจอของ ${name}`,
    contactLead: 'ติดต่อผมได้ทางอีเมลหรือช่องทางด้านล่าง',
    contact: {
      headline: 'คุยเรื่องฝึกงานกันได้',
      copy: 'คัดลอกอีเมล',
      copied: 'คัดลอกแล้ว',
      listLabel: 'ช่องทางติดต่อ',
    },
    footer: 'สร้างด้วย Vite, React และ TypeScript ทดสอบด้วย Vitest และ Playwright',
    certificatesLabel: 'ใบเซอร์',
    certificate: {
      view: 'ดูใบเซอร์',
      label: (subject) => `ดูใบเซอร์: ${subject}`,
    },
    skills: {
      lead: 'ทักษะแต่ละอย่างมาจากงานไหน เปิดดูได้สองแบบ',
      graphLead: 'กดชื่อโปรเจกต์ เพื่อดูว่าเส้นไหนโยงไปที่ทักษะอะไร',
      selfTaught: 'เรียนเอง',
      open: (count, name) => `${count} งาน: ดูงานที่ใช้ ${name}`,
    },
    switchTo: 'EN',
  },
  name: 'Sirunpat Boonma',
  role: 'DevOps · Cyber Security',
  tagline: 'นักศึกษาวิศวกรรมคอมพิวเตอร์ ปี 3 มหาวิทยาลัยศรีนครินทรวิโรฒ',
  openTo: 'เปิดรับฝึกงานสาย DevOps และ Cyber Security',
  headline: 'ผมชอบมองระบบให้เห็นทั้งภาพ แล้วค่อยลงไปแก้ทีละจุด',
  intro:
    'ผมชื่อฟิน อยากไปทาง DevOps เพราะชอบเห็นว่าชิ้นส่วนต่าง ๆ ต่อกันยังไง และชอบตอนที่แก้ปัญหาที่ต้นเหตุได้ ไม่ใช่แค่ปะผุ ผมเคยทำ SignLearn ที่มีการทดสอบอัตโนมัติกว่า 5,000 รายการ และในปี 2026 ทีมผมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award นอกจากนั้นผมสนใจ Cyber Security และกำลังหาที่ฝึกงานที่ได้ดูแลระบบจริง',
  highlights: ['การทดสอบอัตโนมัติกว่า 5,000 รายการ', 'เข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award'],
  contacts: [
    { label: 'อีเมล', href: 'mailto:sirunpatfn@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/sirunpat-colla' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/sirunpat-boonma-97060b454/',
    },
  ],
  projects: [
    {
      id: 'signlearn',
      kind: 'project',
      name: 'SignLearn',
      featured: true,
      image: 'images/projects/signlearn.jpg',
      summary:
        'แพลตฟอร์มวิดีโอสำหรับคนหูหนวกและหูตึง ให้ AI หลายตัวช่วยกันถอดเสียง เขียนคำบรรยายภาษาไทย และจับคู่ท่ามือ แล้วให้คนเป็นผู้ตัดสินใจสุดท้าย ผมชอบโปรเจกต์นี้เพราะต้องคิดทั้งระบบ ตั้งแต่ฐานข้อมูลและ Docker ไปจนถึงการทดสอบอัตโนมัติกว่า 5,000 รายการ โค้ดพัฒนาโดยใช้เอเจนต์ AI (Claude Code) ช่วยเขียน โดยมีคนอนุมัติ ตอนนี้ยังไม่ได้ติดตั้งบนเซิร์ฟเวอร์จริง และยังไม่ได้ทำ penetration test',
      highlights: ['คนหูหนวกและหูตึง', 'การทดสอบอัตโนมัติกว่า 5,000 รายการ'],
      stack: [
        'Next.js',
        'Express',
        'PostgreSQL',
        'Prisma',
        'Docker Compose',
        'pnpm monorepo',
        'TypeScript',
      ],
      teamNote: 'งานทีม',
      links: [
        { label: 'โค้ดบน GitHub', href: 'https://github.com/sirunpat-colla/Project-Signlearn' },
      ],
    },
    {
      id: 'tablenow',
      kind: 'project',
      name: 'TableNow',
      summary:
        'ระบบจองโต๊ะร้านอาหาร ลูกค้าเลือกโต๊ะจากผังร้านจริง เจ้าของร้านวาดผังและจัดการการจองเองได้ ระบบกันจองซ้ำช่วงเวลาเดียวกัน',
      highlights: ['ระบบกันจองซ้ำช่วงเวลาเดียวกัน'],
      stack: ['PHP', 'MySQL', 'JavaScript'],
      teamNote: 'งานทีมวิชา CPE204',
      links: [
        { label: 'โค้ดบน GitHub', href: 'https://github.com/sirunpat-colla/Project-TableNow' },
      ],
    },
    {
      id: 'ai-lucent',
      kind: 'project',
      name: 'AI Lucent',
      summary:
        'เว็บสาธิตโมเดลอ่านภาพเอกซเรย์ทรวงอก เทียบ DenseNet-121 กับ ConvNeXt-Tiny พร้อมแผนที่ความร้อน Grad-CAM ค่า AUROC เฉลี่ย 0.818 และ 0.820 ใช้เพื่อการศึกษา ไม่ใช่เครื่องมือวินิจฉัย',
      highlights: ['เทียบ DenseNet-121 กับ ConvNeXt-Tiny', 'แผนที่ความร้อน Grad-CAM'],
      stack: ['Python', 'FastAPI', 'PyTorch'],
      teamNote: 'งานทีม',
      links: [
        { label: 'โค้ดบน GitHub', href: 'https://github.com/sirunpat-colla/Project-AI-Lucent' },
      ],
    },
    {
      id: 'tendonix',
      kind: 'project',
      name: 'Tendonix',
      summary:
        'เว็บติดตามการฟื้นฟูหลังผ่าตัดเข่า ใช้กล้องวัดมุมเข่าด้วยการตรวจจับท่าทาง และมีโปรแกรมกายภาพบำบัดแบ่งตามระยะการฟื้นตัว',
      highlights: ['วัดมุมเข่าด้วยการตรวจจับท่าทาง'],
      stack: ['React', 'TensorFlow.js', 'Firebase'],
      teamNote: 'งานคู่ 2 คน วิชา CPE121',
      links: [{ label: 'โค้ดบน GitHub', href: 'https://github.com/nottoio555/Tendonix' }],
    },
    {
      id: 'portfolio-site',
      kind: 'project',
      name: 'เว็บพอร์ตโฟลิโอนี้',
      summary:
        'เว็บที่คุณกำลังอ่านอยู่ ข้อความทั้งหมดเก็บเป็นไฟล์ข้อมูลที่มีชนิดข้อมูลกำกับ ทั้งภาษาไทยและอังกฤษ และมีเทสต์ตรวจว่าสองภาษาบอกข้อเท็จจริงตรงกัน เทสต์บนเบราว์เซอร์รวมการตรวจ accessibility ใช้ด้วยคีย์บอร์ดได้ และรองรับคนที่ปิดแอนิเมชัน โค้ดเขียนร่วมกับ AI agent (Claude Code) ภายใต้การกำกับของผม',
      highlights: ['เทสต์ตรวจว่าสองภาษาบอกข้อเท็จจริงตรงกัน'],
      stack: ['React', 'TypeScript', 'Vite', 'Vitest', 'Playwright'],
      teamNote: 'งานเดี่ยว',
      links: [],
    },
  ],
  activities: [
    {
      id: 'oic-insurtech',
      kind: 'activity',
      name: 'OIC InsurTech Award 2026',
      shortName: 'OIC InsurTech',
      result: 'Top 50 Finalist (ส.ค. 2026)',
      summary:
        'ทีม TOK ROB LAK ทำ CareFall AI ระบบที่ใช้ Computer Vision ดูท่าทางผู้สูงอายุผ่านกล้อง ประเมินความเสี่ยงการล้มและแจ้งเตือน เพื่อให้บริษัทประกันป้องกันก่อนเกิดเหตุแทนการจ่ายเคลมทีหลัง',
      highlights: ['ประเมินความเสี่ยงการล้มและแจ้งเตือน'],
      certificate: 'certs/oic-insurtech-award-2026.pdf',
      links: [],
    },
    {
      id: 'ctf-bootcamp',
      kind: 'activity',
      name: 'Storm Tiger 2026 & SECplayground CTF Bootcamp',
      shortName: 'Storm Tiger CTF',
      summary:
        'เข้าอบรมและแข่ง CTF ทั้งฝั่งโจมตีและฝั่งป้องกัน วิเคราะห์ Windows Registry หาร่องรอยมัลแวร์ ดูทราฟฟิก ICMP ด้วย Wireshark ทดสอบ SQL injection และหาโฟลเดอร์ .git ที่เปิดทิ้งไว้ด้วย ffuf',
      highlights: ['ทั้งฝั่งโจมตีและฝั่งป้องกัน'],
      links: [],
    },
    {
      id: 'cyber-camp',
      kind: 'activity',
      name: 'Cyber Security Camp',
      summary:
        'ฝึก digital forensics และ steganography กับไฟล์ภาพที่เสียหาย แกะโครงสร้างไฟล์ PNG ด้วย Hex editor ดึงไฟล์ที่ซ่อนอยู่ท้ายภาพ และดู metadata ด้วย ExifTool และ CyberChef',
      highlights: ['ดึงไฟล์ที่ซ่อนอยู่ท้ายภาพ'],
      certificate: 'certs/cyber-security-camp-2026.jpg',
      links: [],
    },
  ],
  skills: [
    { id: 'python', name: 'Python', group: 'language', sources: ['ai-lucent'] },
    { id: 'typescript', name: 'TypeScript', group: 'language', sources: ['signlearn', 'portfolio-site'] },
    { id: 'javascript', name: 'JavaScript', group: 'language', sources: ['tendonix', 'tablenow'] },
    { id: 'php', name: 'PHP', group: 'language', sources: ['tablenow'] },
    { id: 'sql', name: 'SQL', group: 'language', sources: ['tablenow', 'signlearn'] },

    { id: 'react', name: 'React', group: 'frontend', sources: ['tendonix', 'signlearn', 'portfolio-site'] },
    { id: 'nextjs', name: 'Next.js', group: 'frontend', sources: ['signlearn'] },
    { id: 'tailwind', name: 'Tailwind CSS', group: 'frontend', sources: ['signlearn'] },
    { id: 'threejs', name: 'three.js', group: 'frontend', sources: ['signlearn'] },
    { id: 'vite', name: 'Vite', group: 'frontend', sources: ['tendonix', 'portfolio-site'] },

    { id: 'express', name: 'Node.js + Express', group: 'backend', sources: ['signlearn'] },
    { id: 'fastapi', name: 'FastAPI', group: 'backend', sources: ['ai-lucent'] },
    { id: 'postgresql', name: 'PostgreSQL + Prisma', group: 'backend', sources: ['signlearn'] },
    { id: 'mysql', name: 'MySQL', group: 'backend', sources: ['tablenow'] },
    { id: 'firebase', name: 'Firebase (Auth, Firestore)', group: 'backend', sources: ['tendonix'] },

    { id: 'docker', name: 'Docker + Docker Compose', group: 'devops', sources: ['signlearn'] },
    { id: 'pnpm-monorepo', name: 'pnpm monorepo', group: 'devops', sources: ['signlearn'] },
    { id: 'firebase-hosting', name: 'Firebase Hosting', group: 'devops', sources: ['tendonix'] },
    { id: 'apache-xampp', name: 'Apache (XAMPP)', group: 'devops', sources: ['tablenow'] },
    { id: 'github-actions', name: 'CI/CD (GitHub Actions)', group: 'devops', sources: ['signlearn'] },

    {
      id: 'password-hashing',
      name: 'การเก็บรหัสผ่านแบบแฮช (argon2id, password_hash)',
      group: 'security',
      sources: ['signlearn', 'tablenow'],
    },
    {
      id: 'sqli-prevention',
      name: 'ป้องกัน SQL injection ด้วย prepared statement',
      group: 'security',
      sources: ['tablenow'],
    },
    { id: 'xss-escaping', name: 'ป้องกัน XSS', group: 'security', sources: ['tablenow'] },
    {
      id: 'upload-validation',
      name: 'ตรวจไฟล์อัปโหลดจากเนื้อไฟล์',
      group: 'security',
      sources: ['tablenow', 'signlearn'],
    },
    {
      id: 'rate-limit',
      name: 'Rate limit, Helmet, session cookie',
      group: 'security',
      sources: ['signlearn'],
    },
    { id: 'wireshark', name: 'Wireshark', group: 'security', sources: ['ctf-bootcamp', 'cyber-camp'] },
    { id: 'cyberchef', name: 'CyberChef', group: 'security', sources: ['ctf-bootcamp', 'cyber-camp'] },
    { id: 'ffuf', name: 'ffuf', group: 'security', sources: ['ctf-bootcamp'] },
    { id: 'exiftool', name: 'ExifTool', group: 'security', sources: ['ctf-bootcamp', 'cyber-camp'] },
    { id: 'hex-editor', name: 'Hex editor', group: 'security', sources: ['cyber-camp'] },
    { id: 'registry-forensics', name: 'Windows Registry forensics', group: 'security', sources: ['ctf-bootcamp'] },
    { id: 'steganography', name: 'Steganography', group: 'security', sources: ['cyber-camp'] },

    { id: 'pytorch', name: 'PyTorch', group: 'ai', sources: ['ai-lucent'] },
    { id: 'gradcam', name: 'Grad-CAM', group: 'ai', sources: ['ai-lucent'] },
    { id: 'tensorflowjs', name: 'TensorFlow.js (MoveNet)', group: 'ai', sources: ['tendonix'] },
    {
      id: 'pose-estimation',
      name: 'Pose estimation / Computer Vision',
      group: 'ai',
      sources: ['tendonix', 'oic-insurtech'],
    },
    { id: 'llm-whisper', name: 'LLM agents + Whisper', group: 'ai', sources: ['signlearn'] },

    { id: 'vitest', name: 'Vitest', group: 'testing', sources: ['signlearn', 'portfolio-site'] },
    { id: 'playwright', name: 'Playwright + axe', group: 'testing', sources: ['signlearn', 'portfolio-site'] },
    { id: 'eslint', name: 'ESLint + Prettier', group: 'testing', sources: ['signlearn'] },

    { id: 'linux', name: 'Linux', group: 'devops', sources: [], selfTaught: true },
    { id: 'bash', name: 'Bash', group: 'devops', sources: [], selfTaught: true },
    { id: 'burp-suite', name: 'Burp Suite', group: 'security', sources: [], selfTaught: true },
  ],
  education: {
    degree: 'วิศวกรรมศาสตรบัณฑิต สาขาวิศวกรรมคอมพิวเตอร์ (ปี 3)',
    school: 'มหาวิทยาลัยศรีนครินทรวิโรฒ (มศว.)',
    expected: 'คาดว่าจบ 2028',
    gpax: '3.27',
  },
  certificates: [
    {
      name: 'AWS Generative AI Foundation Program · KIRO Challenge, Certificate of Achievement',
      issuer: 'ERT',
      date: 'พ.ย. 2026',
      href: 'certs/aws-kiro-challenge-2026.pdf',
    },
    {
      name: 'OIC InsurTech Award 2026 · Certificate of Completion (50 Finalist Teams)',
      issuer: 'สำนักงาน คปภ. ร่วมกับ Center of InsurTech Thailand',
      date: 'ส.ค. 2026',
      href: 'certs/oic-insurtech-award-2026.pdf',
    },
  ],
}
