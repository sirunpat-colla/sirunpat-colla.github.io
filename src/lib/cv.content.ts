import type { Lang } from '../types.ts'

/**
 * Wording that only the CV needs: short bullets instead of the site's paragraphs.
 * Every fact here already appears on the site; cv.test.ts checks the numbers and
 * names against the site data so the two cannot drift apart.
 */
export type CvText = {
  titles: { profile: string; education: string; projects: string; skills: string; activities: string; certificates: string }
  profile: string
  bullets: Record<string, string[]>
  /** One line per activity, in place of the site's longer summary. */
  activityLines: Record<string, string>
  /** Shown beside a project name when it has a public repository. */
  code: string
}

export const CV_TEXT: Record<Lang, CvText> = {
  en: {
    titles: {
      profile: 'Profile',
      education: 'Education',
      projects: 'Projects',
      skills: 'Skills',
      activities: 'Competitions and camps',
      certificates: 'Certificates',
    },
    profile:
      'Year-3 Computer Engineering student looking for a DevOps internship, with Cyber Security as a second interest. I like to see the whole system first and fix a problem at its root. I worked in a team on SignLearn, a platform with more than 5,000 automated tests, and my team reached the Top 50 finalists at the OIC InsurTech Award 2026.',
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
        'This portfolio: typed Thai and English data, tests that both versions state the same facts, accessibility checks, tested and deployed to GitHub Pages by GitHub Actions on every push.',
      ],
    },
    activityLines: {
      'oic-insurtech': 'Top 50 Finalist (Aug 2026). Team TOK ROB LAK built CareFall AI, which estimates the risk of a fall from a camera.',
      'ctf-bootcamp': 'Attack and defense practice: Windows Registry forensics, ICMP traffic in Wireshark, SQL injection, an exposed .git folder found with ffuf.',
      'cyber-camp': 'Digital forensics and steganography: PNG structure in a hex editor, a file hidden at the end of an image, metadata with ExifTool and CyberChef.',
    },
    code: 'Code',
  },
  th: {
    titles: {
      profile: 'ข้อมูลโดยสรุป',
      education: 'การศึกษา',
      projects: 'ผลงาน',
      skills: 'ทักษะ',
      activities: 'การแข่งขันและค่าย',
      certificates: 'ใบรับรอง',
    },
    profile:
      'นักศึกษาวิศวกรรมคอมพิวเตอร์ ชั้นปีที่ 3 สนใจฝึกงานด้าน DevOps และสนใจ Cyber Security เป็นอันดับรอง ชอบมองระบบทั้งหมดก่อนแล้วแก้ปัญหาที่ต้นเหตุ เคยทำงานเป็นทีมใน SignLearn ซึ่งมีการทดสอบอัตโนมัติกว่า 5,000 รายการ และทีมเข้ารอบ 50 ทีมสุดท้ายของ OIC InsurTech Award 2026',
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
        'เว็บพอร์ตโฟลิโอนี้: ข้อมูลไทยและอังกฤษที่มีชนิดข้อมูลกำกับ เทสต์ตรวจว่าสองภาษาบอกข้อเท็จจริงตรงกัน ตรวจ accessibility และทดสอบกับ deploy ขึ้น GitHub Pages ด้วย GitHub Actions ทุกครั้งที่ push',
      ],
    },
    activityLines: {
      'oic-insurtech': 'เข้ารอบ 50 ทีมสุดท้าย (ส.ค. 2026) ทีม TOK ROB LAK สร้าง CareFall AI ประเมินความเสี่ยงการล้มจากกล้อง',
      'ctf-bootcamp': 'ฝึกทั้งฝั่งโจมตีและป้องกัน: วิเคราะห์ Windows Registry, ดูทราฟฟิก ICMP ด้วย Wireshark, ทดสอบ SQL injection, หาโฟลเดอร์ .git ที่เปิดทิ้งไว้ด้วย ffuf',
      'cyber-camp': 'digital forensics และ steganography: อ่านโครงสร้าง PNG ใน hex editor, ดึงไฟล์ที่ซ่อนท้ายภาพ, ตรวจ metadata ด้วย ExifTool และ CyberChef',
    },
    code: 'โค้ด',
  },
}
