import type { SiteData } from './types'

export const dataEn: SiteData = {
  lang: 'en',
  ui: {
    nav: {
      label: 'Main menu',
      projects: 'Work',
      skills: 'Skills',
      activities: 'Activities',
      education: 'Education',
      contact: 'Contact',
    },
    sections: {
      projects: "Work I'm proud of",
      skills: 'Skills',
      activities: 'Activities and competitions',
      education: 'Education and certificates',
      contact: 'Contact',
    },
    resume: { download: 'Download Resume', soon: 'Resume (coming soon)' },
    photoAlt: 'Photo of Fin',
    waiting: 'Photo coming soon',
    shotAlt: (name) => `Screenshot of ${name}`,
    contactLead: 'Reach me by email or through the links below.',
    contact: {
      headline: "Let's talk about an internship",
      copy: 'Copy email',
      copied: 'Copied',
      listLabel: 'Ways to reach me',
    },
    footer: 'Built with Vite, React and TypeScript. Tested with Vitest and Playwright.',
    certificatesLabel: 'Certificates',
    skills: {
      lead: 'Where each skill came from. There are two ways to look.',
      graphLead: 'Press a project to see which lines lead to which skills.',
      selfTaught: 'self-taught',
      open: (count, name) => `${count}: where ${name} was used`,
    },
    switchTo: 'ไทย',
  },
  name: 'Sirunpat Boonma',
  role: 'DevOps · Cyber Security',
  tagline: 'Computer Engineering student (year 3), Srinakharinwirot University',
  openTo: 'Open to DevOps and Cyber Security internships',
  headline: 'I like to see the whole system first, then fix it one piece at a time',
  intro:
    "I'm Fin. I want to go into DevOps because I like seeing how the pieces of a system fit together, and I like fixing a problem at its root instead of patching over it. I worked on SignLearn, a platform backed by more than 5,000 automated tests, and in 2026 my team reached the Top 50 finalists at the OIC InsurTech Award. I'm also interested in Cyber Security, and I'm looking for an internship where I can look after a real system.",
  highlights: ['more than 5,000 automated tests', 'Top 50 finalists at the OIC InsurTech Award'],
  contacts: [
    { label: 'Email', href: 'mailto:sirunpatfn@gmail.com' },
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
        'A video platform for deaf and hard-of-hearing viewers. Several AI models work together to transcribe speech, write Thai captions and match sign-language gestures, and a person makes the final call. I like this project because it needed thinking about the whole system, from the database and Docker to more than 5,000 automated tests. The code was developed with an AI agent (Claude Code) writing it under human approval. It is not deployed to a real server yet, and I have not run a penetration test on it.',
      highlights: ['deaf and hard-of-hearing viewers', 'more than 5,000 automated tests'],
      stack: [
        'Next.js',
        'Express',
        'PostgreSQL',
        'Prisma',
        'Docker Compose',
        'pnpm monorepo',
        'TypeScript',
      ],
      teamNote: 'Team project',
      links: [
        { label: 'Code on GitHub', href: 'https://github.com/sirunpat-colla/Project-Signlearn' },
      ],
    },
    {
      id: 'tablenow',
      kind: 'project',
      name: 'TableNow',
      summary:
        'A restaurant table-booking system. Customers pick a table from the restaurant’s real floor plan, owners draw the plan and manage bookings themselves, and the system prevents double bookings for the same time slot.',
      highlights: ['prevents double bookings'],
      stack: ['PHP', 'MySQL', 'JavaScript'],
      teamNote: 'Team project, course CPE204',
      links: [
        { label: 'Code on GitHub', href: 'https://github.com/sirunpat-colla/Project-TableNow' },
      ],
    },
    {
      id: 'ai-lucent',
      kind: 'project',
      name: 'AI Lucent',
      summary:
        'A demo site for chest X-ray reading models. It compares DenseNet-121 with ConvNeXt-Tiny and shows Grad-CAM heatmaps. Mean AUROC is 0.818 and 0.820. For education only, not a diagnostic tool.',
      highlights: ['DenseNet-121 with ConvNeXt-Tiny', 'Grad-CAM heatmaps'],
      stack: ['Python', 'FastAPI', 'PyTorch'],
      teamNote: 'Team project',
      links: [
        { label: 'Code on GitHub', href: 'https://github.com/sirunpat-colla/Project-AI-Lucent' },
      ],
    },
    {
      id: 'tendonix',
      kind: 'project',
      name: 'Tendonix',
      summary:
        'A web app for tracking recovery after knee surgery. It uses the camera and pose detection to measure the knee angle, and offers physiotherapy programs split by recovery stage.',
      highlights: ['measure the knee angle'],
      stack: ['React', 'TensorFlow.js', 'Firebase'],
      teamNote: 'Pair project (2 people), course CPE121',
      links: [{ label: 'Code on GitHub', href: 'https://github.com/nottoio555/Tendonix' }],
    },
  ],
  activities: [
    {
      id: 'oic-insurtech',
      kind: 'activity',
      name: 'OIC InsurTech Award 2026',
      shortName: 'OIC InsurTech',
      result: 'Top 50 Finalist (Aug 2026)',
      summary:
        'Team TOK ROB LAK built CareFall AI, a system that uses Computer Vision to watch an older person’s posture through a camera, estimate the risk of a fall and send an alert, so an insurer can prevent incidents instead of paying claims afterwards.',
      highlights: ['estimate the risk of a fall and send an alert'],
      links: [],
    },
    {
      id: 'ctf-bootcamp',
      kind: 'activity',
      name: 'Storm Tiger 2026 & SECplayground CTF Bootcamp',
      shortName: 'Storm Tiger CTF',
      summary:
        'Trained and competed in CTF on both the attack and the defense side. Analysed the Windows Registry for malware traces, inspected ICMP traffic with Wireshark, tested SQL injection, and used ffuf to find an exposed .git folder.',
      highlights: ['both the attack and the defense side'],
      links: [],
    },
    {
      id: 'cyber-camp',
      kind: 'activity',
      name: 'Cyber Security Camp',
      summary:
        'Practised digital forensics and steganography on damaged image files. Read the PNG structure in a hex editor, pulled out a file hidden at the end of an image, and checked metadata with ExifTool and CyberChef.',
      highlights: ['pulled out a file hidden at the end of an image'],
      links: [],
    },
  ],
  skills: [
    { id: 'python', name: 'Python', group: 'language', sources: ['ai-lucent'] },
    { id: 'typescript', name: 'TypeScript', group: 'language', sources: ['signlearn'] },
    { id: 'javascript', name: 'JavaScript', group: 'language', sources: ['tendonix', 'tablenow'] },
    { id: 'php', name: 'PHP', group: 'language', sources: ['tablenow'] },
    { id: 'sql', name: 'SQL', group: 'language', sources: ['tablenow', 'signlearn'] },

    { id: 'react', name: 'React', group: 'frontend', sources: ['tendonix', 'signlearn'] },
    { id: 'nextjs', name: 'Next.js', group: 'frontend', sources: ['signlearn'] },
    { id: 'tailwind', name: 'Tailwind CSS', group: 'frontend', sources: ['signlearn'] },
    { id: 'threejs', name: 'three.js', group: 'frontend', sources: ['signlearn'] },
    { id: 'vite', name: 'Vite', group: 'frontend', sources: ['tendonix'] },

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
      name: 'Password hashing (argon2id, password_hash)',
      group: 'security',
      sources: ['signlearn', 'tablenow'],
    },
    {
      id: 'sqli-prevention',
      name: 'SQL injection prevention with prepared statements',
      group: 'security',
      sources: ['tablenow'],
    },
    { id: 'xss-escaping', name: 'XSS prevention', group: 'security', sources: ['tablenow'] },
    {
      id: 'upload-validation',
      name: 'Upload validation by file content',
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

    { id: 'vitest', name: 'Vitest', group: 'testing', sources: ['signlearn'] },
    { id: 'playwright', name: 'Playwright + axe', group: 'testing', sources: ['signlearn'] },
    { id: 'eslint', name: 'ESLint + Prettier', group: 'testing', sources: ['signlearn'] },

    { id: 'linux', name: 'Linux', group: 'devops', sources: [], selfTaught: true },
    { id: 'bash', name: 'Bash', group: 'devops', sources: [], selfTaught: true },
    { id: 'burp-suite', name: 'Burp Suite', group: 'security', sources: [], selfTaught: true },
  ],
  education: {
    degree: 'B.Eng. in Computer Engineering (year 3)',
    school: 'Srinakharinwirot University (SWU)',
    expected: 'Expected graduation 2028',
    gpax: '3.27',
  },
  certificates: [
    {
      name: 'AWS Generative AI Foundation Program · KIRO Challenge, Certificate of Achievement',
      issuer: 'ERT',
      date: 'Nov 2026',
    },
    {
      name: 'OIC InsurTech Award 2026 · Certificate of Completion (50 Finalist Teams)',
      issuer: 'Office of the Insurance Commission (OIC) with Center of InsurTech Thailand',
      date: 'Aug 2026',
    },
  ],
}
