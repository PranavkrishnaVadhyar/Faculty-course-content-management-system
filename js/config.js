/* ==========================================================================
   Centralized site configuration.
   Edit this file to personalise the portal for another faculty member.
   Empty strings ("") are hidden on the website automatically.
   ========================================================================== */
window.SITE_CONFIG = {
  // --- Site ---------------------------------------------------------------
  siteTitle: "Faculty Curriculum Portal",
  heroHeading: "Explore. Learn. Build.",
  currentAcademicYear: "2026-2027",   // years before this appear in the Archive
  contentRoot: "materials",           // folder that holds all academic content

  // --- College (shown as workshop context, NOT an official site) ----------
  college: {
    name: "Viswajyothi College of Engineering and Technology (VJCET)",
    shortName: "VJCET",
    website: "https://vjcet.org/",
    logo: "assets/college-logo.png"   // replace with the authentic logo
  },

  // --- Faculty ------------------------------------------------------------
  faculty: {
    name: "B Pranavkrishna Vadhyar",
    designation: "Technical Trainer & AI Consultant",
    specialization: "Artificial Intelligence and Computer Science",
    photo: "assets/profile.jpg",      // replace with your photograph
    location: "Kerala, India",
    biography: [
      "I am an AI consultant, developer and technical trainer with experience in Artificial Intelligence, Generative AI, backend engineering and intelligent software systems.",
      "My work focuses on developing practical AI-powered applications, Large Language Model integrations, AI agents, Retrieval-Augmented Generation systems and scalable backend architectures.",
      "I am passionate about technical education, research and helping students and professionals bridge the gap between academic concepts and real-world software development through hands-on learning."
    ],
    education: ["Computer Science and Engineering"],
    expertise: [
      "Artificial Intelligence", "Machine Learning", "Generative AI",
      "Large Language Models", "AI Agents and Agentic AI",
      "Retrieval-Augmented Generation", "Prompt Engineering",
      "Python Programming", "FastAPI and Backend Development",
      "PostgreSQL and Vector Databases", "AI-Assisted Software Development",
      "Software Engineering"
    ],
    researchInterests: [
      "Generative AI and Large Language Model applications",
      "AI agents and agentic systems",
      "Retrieval-Augmented Generation"
    ],
    training: [
      { title: "Python Programming Workshop", venue: "NIT Calicut, Ragam 2026" },
      { title: "No-Code AI Agent Development Workshop", venue: "SCMS School of Engineering and Technology, IGNIZ" },
      { title: "Software Engineering 101", venue: "IEEE Computer Society, Toc H Institute of Science and Technology" }
    ],
    contact: {
      email: "",      // e.g. "name@example.com"  (hidden while empty)
      linkedin: ""    // e.g. "https://www.linkedin.com/in/your-profile" (hidden while empty)
    }
  },

  // --- Theme --------------------------------------------------------------
  theme: { default: "system" },       // "light", "dark" or "system"

  // --- Material categories (order = display order on subject pages) -------
  categories: [
    { key: "syllabus", label: "Syllabus" },
    { key: "presentations", label: "Presentations" },
    { key: "assignments", label: "Assignments" },
    { key: "lab-materials", label: "Lab manuals" },
    { key: "sample-programs", label: "Sample programs" },
    { key: "internal-examinations", label: "Internal examination papers" },
    { key: "previous-university-papers", label: "Previous university papers" },
    { key: "references", label: "Reference materials" },
    { key: "additional-resources", label: "Additional resources" }
  ]
};
