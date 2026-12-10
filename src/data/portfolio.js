// Public portfolio facts shared by the page and both assistant modes.
export const CERTIFICATIONS = [
  {
    title: "Full Stack Web Development",
    issuer: "Euphoria GenX",
    date: "March 2025",
    credentialId: "",
    logoText: "EG",
    skills: ["HTML", "CSS", "JavaScript", "React.js", "Node.js", "MongoDB"],
    link: "https://drive.google.com/file/d/18zfoSugOMfJggfhAv5QmwmRH7r7rTQ6V/view?usp=drive_link"
  },
  {
    title: "Zero Trust Cloud Security Virtual Internship",
    issuer: "EduSkills x Zscaler",
    date: "April - June 2024",
    credentialId: "",
    logoText: "ZS",
    skills: ["Zero Trust", "Cloud Security", "Networking", "Cyber Security"],
    link: "https://drive.google.com/file/d/1L807-us8YR_spDFD1fpHJdTLpqvIT_Sd/view?usp=drive_link"
  },
  {
    title: "AI-ML Virtual Internship",
    issuer: "EduSkills x AWS Academy",
    date: "January - March 2024",
    credentialId: "",
    logoText: "AWS",
    skills: ["Artificial Intelligence", "Machine Learning", "AWS", "Python"],
    link: "https://drive.google.com/file/d/1oZjcWIm1n4siJIHCCMGYYaTQ2lAji1BS/view?usp=drive_link"
  }
];

export const SKILLS = {
  "Programming & Frontend": ["C", "C++", "JavaScript (ES6+)", "Next.js", "TypeScript (Basic)", "React.js", "HTML5", "CSS3"],
  "Backend & APIs": ["Node.js", "Express.js", "TypeScript", "REST API", "Auth Workflows", "API Debugging"],
  "Databases": ["MongoDB", "SQL", "PostgreSQL"],
  "Tools & Platforms": ["Git", "GitHub", "Postman", "VS Code", "Firebase", "Vercel", "Render", "Google Cloud", "Expo"]
};

export const EDUCATION = [
  {
    degree: "B.Tech in CSE",
    institute: "Greater Kolkata College of Engineering and Management",
    score: "CGPA: 7.52/10",
    duration: "2022 - 2026"
  },
  {
    degree: "WBCHSE (Higher Secondary)",
    institute: "Shyamnagar Sri Ramkrishna Vidyamandir",
    score: "66.20/100",
    duration: "2019 - 2021"
  },
  {
    degree: "WBBSE (Secondary)",
    institute: "Shyamnagar Sri Ramkrishna Vidyamandir",
    score: "52.2/100",
    duration: "2018 - 2019"
  }
];

export const PROJECTS = [

  {
  title: "algoloom — Interactive Code Visualization Desktop IDE",
  description: "A modern multi-language desktop IDE that visualizes code execution line-by-line with live memory tracking, stack visualization, execution playback, and beginner-friendly explanations.",
  tech: [
    "Electron",
    "React",
    "TypeScript",
    "Node.js",
    "Docker",
    "Supabase",
    "PostgreSQL",
    "Monaco Editor",
    "Tailwind CSS",
    "Framer Motion"
  ],
  link: "https://github.com/pratikdas018/codeSight/releases/tag/v1.0.3",
  github: "https://github.com/pratikdas018/codeSight",
  image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2018&auto=format&fit=crop",
  caseStudy: {
    challenge: "Beginner developers often struggle to understand how code executes internally, including variable changes, stack behavior, loops, recursion, and memory flow across different programming languages.",
    
    approach: "Built a cross-platform Electron desktop application that executes and visualizes code step-by-step using a multi-language Dockerized runtime engine. Designed an educational visualization system with Monaco Editor integration, stack and heap visualization, execution playback controls, and contextual plain-English explanations for each execution step.",
    
    impact: "Created an interactive learning-focused IDE that helps developers visually understand runtime execution, memory behavior, and algorithm flow across multiple programming languages in a beginner-friendly environment.",
    
    highlights: [
      "Built a cross-platform Electron desktop IDE with production-ready packaging and standalone executable distribution",
      
      "Implemented multi-language execution support for C, C++, Java, JavaScript, and Python using isolated Docker-based runtime containers",
      
      "Designed an interactive step-by-step execution visualizer with stack tracking, heap/memory visualization, variable state updates, and execution timelines",
      
      "Integrated Monaco Editor with dynamic syntax highlighting, execution line tracking, and smooth runtime synchronization",
      
      "Created a secure sandboxed execution engine with Docker isolation, timeout protection, stdin support, and process monitoring",
      
      "Developed a responsive IDE-style UI optimized for laptops, ultrawide monitors, and desktop environments using Tailwind CSS and Framer Motion",
      
      "Implemented execution playback controls including play, pause, step-forward, step-backward, reset, and speed adjustment",
      
      "Added Supabase PostgreSQL integration for authentication, snippet storage, execution history, and cloud-based persistence",
      
      "Built a beginner-friendly explanation system that describes code execution and memory changes in plain English during runtime",
      
      "Packaged and distributed the desktop application using Electron Builder with GitHub release deployment workflow"
    ]
  }
},

{
  title: "SnapScroll - Long Screenshot Capture Tool",
  description: "A Windows desktop application that enables users to capture seamless long scrolling screenshots across websites, documents, PDFs, chat applications, code editors, and any scrollable content through intelligent frame capture and stitching.",
  tech: [".NET 8", "C#", "WPF", "MVVM", "Win32 API", "GDI+", "XAML"],
  link: "https://snapscroll-landing.vercel.app",
  github: "https://github.com/pratikdas018/Screenshot_app",
  image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=2072&auto=format&fit=crop",
  caseStudy: {
    challenge: "Traditional screenshot tools are limited to the visible screen area, making it difficult to capture long webpages, documentation, chats, PDFs, and code files in a single image without manual stitching.",
    approach: "Built a native Windows desktop application that allows users to select any screen region, continuously capture viewport changes during scrolling, intelligently detect overlapping content between frames, and automatically stitch frames into a single high-quality long screenshot.",
    impact: "Simplified capturing long-form content across any application by generating seamless scrolling screenshots with a single workflow, eliminating the need for manual image editing or third-party online tools.",
    highlights: [
      "Region-based screen selection with drag-and-capture interface",
      "Global keyboard shortcuts for starting and stopping capture sessions",
      "Continuous frame capture while users scroll manually",
      "Intelligent frame stitching with overlap detection and duplicate removal",
      "Supports websites, PDFs, chat applications, IDEs, and documentation pages",
      "Real-time capture overlay showing recording status and session details",
      "Automatic export of high-resolution long screenshots",
      "MVVM architecture with modular services and maintainable codebase",
      "Optimized image processing pipeline for handling large captures",
      "Native Windows desktop experience built with WPF and .NET 8"
    ]
  }
},

  {
    title: "API Monitoring & Incident Response Platform",
    description: "A distributed API monitoring platform that continuously tracks service health, latency, and uptime for multiple endpoints with automated incident lifecycle handling.",
    tech: ["Next.js", "Node.js", "MongoDB", "Redis", "BullMQ", "Tailwind CSS", "Nodemailer"],
    link: "https://api-monitoritor.vercel.app",
    github: "https://github.com/pratikdas018/api_monitoritor",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop",
    caseStudy: {
      challenge: "Teams needed proactive API health monitoring, fast incident response, and clear public visibility into service reliability.",
      approach: "Built a full-stack monitoring SaaS with Redis + BullMQ workers for asynchronous health checks, automated incident creation and resolution, and real-time dashboards.",
      impact: "Improved operational awareness with faster outage detection, instant email alerts, and transparent uptime reporting.",
      highlights: [
        "Distributed background monitoring workers using BullMQ and Redis queues",
        "Automated incident detection on endpoint failure and auto-resolution on recovery",
        "Instant email alerting pipeline using Nodemailer",
        "SaaS-style dashboard with real-time status, latency charts, and incident timelines",
        "Public status page with uptime percentage and incident history",
        "Uptime calculation and SLA compliance reporting",
        "Multi-endpoint health tracking without blocking main application requests"
      ]
    }
  },

  {
  title: "Drop Day - Flash-Sale Storefront with Live Inventory Contention",
  description: "A realistic flash-sale storefront for limited-stock product drops that simulates real-world inventory constraints — timed releases, 60-second reservation holds, stock contention between competing shoppers, and graceful failure handling — all enforced by a server-authoritative engine.",
  tech: ["Next.js 14", "React", "TypeScript", "Zustand", "Tailwind CSS", "Route Handlers", "pnpm"],
  link: "https://dropday-live.vercel.app",
  github: "https://github.com/pratikdas018/DropDay",
  image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop",
  caseStudy: {
    challenge: "High-demand commerce platforms must manage contested, time-based state under pressure: products releasing on schedule, temporary reservations that expire, multiple shoppers racing for the same limited stock, and failures like holds lapsing mid-checkout — all without ever showing the user a stale or dishonest view of inventory.",
    approach: "Built a storefront around a single server-side source of truth: an in-memory engine, exposed through real Next.js Route Handlers behind one clean API boundary. Hold expiry, stock contention from simulated shoppers, and a server-authoritative clock are all enforced server-side, while a Zustand store reconciles the UI against the server via polling, drift correction, and cross-tab sync. The mock API deliberately injects latency and transient failures to force robust unhappy-path handling.",
    impact: "Delivered a polished, responsive storefront that stays truthful under contested, real-time conditions — holds never silently disappear, expired reservations reconcile gracefully, and mid-checkout failures are explained cleanly. The clean API boundary means the mock backend could be swapped for a real server without touching the UI.",
    highlights: [
      "Server-authoritative engine as the single source of truth for all time-based, contested state",
      "60-second reservation holds with per-item live countdowns, enforced server-side via a lazy expiry sweep",
      "Server-synced clock with drift correction so countdowns stay accurate regardless of device time",
      "Wait-for-server hold placement to prevent lying about contested inventory; optimistic release for responsiveness",
      "Simulated competing shoppers that consume live stock over time, creating genuine scarcity",
      "Clean unhappy-path handling: hold expiry, out-of-stock, and mid-checkout failure all explained gracefully",
      "Hype Meter wildcard — live watcher counts that drift over time and drive urgency styling",
      "Panic Mode wildcard — urgent visual state in a hold's final 10 seconds, respecting reduced-motion",
      "Second-Chance Queue wildcard — FIFO waitlist granting sold-out stock an exclusive 15-second claim window",
      "Cross-tab synchronization via localStorage so multiple tabs converge on the same server truth",
      "Single clean API boundary designed to be swappable for a real backend untouched",
      "TypeScript throughout, with required loading, error, and empty states across the storefront"
    ]
  }
},

  {
    title: "CineCircle - Movie Gossip & Social Platform",
    description: "A social platform for movie enthusiasts to post reviews, comment on films, and stay updated with movie gossip. Features include real-time chat, friend management, and a social feed to track friends' activities.",
    tech: ["React", "Node.js", "Express", "MongoDB", "Socket.io"],
    link: "https://cine-circle-ten.vercel.app/",
    github: "https://github.com/pratikdas018/CineCircle",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059&auto=format&fit=crop",
    caseStudy: {
      challenge: "Movie communities needed one place for reviews, social updates, and instant discussion.",
      approach: "Developed a MERN social platform with live features powered by Socket.io.",
      impact: "Created a more engaging experience by combining feed interactions with real-time chat.",
      highlights: [
        "Real-time chat and activity updates",
        "Review posting and comment threads",
        "Responsive social feed experience"
      ]
    }
  },
  {
    title: "FoodieFly Real-time Food-delivery-App",
    description: "A full-stack food delivery platform with real-time tracking, restaurant listings, and a responsive UI. Built with React.js, Node.js, Express, and MongoDB.",
    tech: ["React", "Express", "Node.js", "Socket.io", "JWT", "MongoDB"],
    link: "https://pratik-foodie-fly.vercel.app/",
    github: "https://github.com/pratikdas018/FoodieFly",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop",
    caseStudy: {
      challenge: "Users needed reliable order updates and a simple mobile-first ordering journey.",
      approach: "Built a full-stack ordering flow with live status changes and secure authentication.",
      impact: "Improved order confidence and reduced friction from menu browsing to checkout.",
      highlights: [
        "Live order tracking updates",
        "JWT-based auth and protected flows",
        "Restaurant browsing with cart checkout"
      ]
    }
  },
  {
    title: "NeuroChat – AI Chatbot SaaS",
    description: "A full-stack AI-powered chatbot SaaS application that enables users to engage in real-time intelligent conversations with secure authentication, persistent chat history, and streaming AI responses.",
    tech: ["Next.js 14", "TypeScript", "Gemini API", "Firebase", "NextAuth", "Tailwind CSS"],
    link: "https://ai-chat-bot-neuro.vercel.app/",
    github: "https://github.com/pratikdas018/Ai-ChatBot",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2274&auto=format&fit=crop",
    caseStudy: {
      challenge: "Users needed an intelligent conversational system capable of handling real-time queries with secure access and persistent chat memory.",
      approach: "Developed a scalable AI chatbot using Next.js and Gemini API with streaming responses, multi-conversation support, and Firebase for real-time database management.",
      impact: "Enabled users to interact with an AI assistant in real-time with improved response speed and seamless conversation tracking.",
      highlights: [
        "Real-time streaming AI responses using Gemini API",
        "Multi-conversation chat support",
        "Secure user authentication with NextAuth",
        "Persistent chat history using Firebase",
        "Modern SaaS UI with Tailwind CSS"
      ]
    }
  },
  {
    title: "FoodBridge – Food Waste Donation Platform",
    description: "A full-stack AI-powered food donation platform that connects restaurants with NGOs to reduce food waste through real-time pickup scheduling, donation lifecycle tracking, and admin broadcast notifications.",
    tech: ["Next.js", "TypeScript", "Firebase", "Gemini API", "Tailwind CSS"],
    link: "https://foodbridge-liard.vercel.app/",
    github: "https://github.com/pratikdas018/foodbridge",
    image: "https://images.pexels.com/photos/6995247/pexels-photo-6995247.jpeg",
    caseStudy: {
      challenge: "Restaurants frequently waste surplus food due to lack of real-time coordination with NGOs for timely pickup and distribution.",
      approach: "Built a role-based platform for Restaurants, NGOs, and Admins with real-time donation tracking, pickup scheduling, AI-powered email announcements, and professional receipt generation using Firebase and Gemini API.",
      impact: "Enabled seamless coordination between food donors and NGOs, improving donation efficiency and reducing food wastage through verified pickup workflows.",
      highlights: [
        "Role-based NGO, Restaurant and Admin dashboards",
        "Real-time donation claim and pickup scheduling system",
        "AI-generated broadcast emails using Gemini API",
        "Professional pickup receipt PDF generation",
        "Admin verification and notification system"
      ]
    }
  },
  {
    title: "LMS – Learning Management System",
    description: "A full-stack Learning Management System that supports role-based access for students and admins, task assignment, progress tracking, and secure authentication.",
    tech: ["React", "Node.js", "Express", "MongoDB", "JWT"],
    link: "https://codelms-net.vercel.app/",
    github: "https://github.com/pratikdas018/LMS",
    image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=2274&auto=format&fit=crop",
    caseStudy: {
      challenge: "Academic operations needed role-based access and trackable learning outcomes.",
      approach: "Built role-specific modules for tasks, progress, and secure learning workflows.",
      impact: "Improved teaching and monitoring efficiency with clear student progress data.",
      highlights: [
        "Role-based student and admin experiences",
        "Task assignment and progress tracking",
        "Secure authentication and API design"
      ]
    }
  },
];


export const PROFILE = {
  "name": "Pratik Chandra Das",
  "role": "Full Stack Developer",
  "location": "Kolkata, India",
  "email": "developedwithpratik@gmail.com",
  "phone": "+91 6294327566",
  "github": "https://github.com/pratikdas018",
  "linkedin": "https://www.linkedin.com/in/pratik018",
  "website": "https://pratik-web.vercel.app",
  "resumePath": "/pratik's Resume.pdf",
  "summary": "Full stack developer building practical web applications, desktop developer tools, real-time systems, and automation. Focused on clean architecture, reliable APIs, responsive interfaces, and production-ready delivery.",
  "availability": "Open to full-time SDE roles, internships, freelance projects, and collaboration. Open to remote work or relocation across India.",
  "additionalSkills": {
    "AI Engineering": [
      "AI agents",
      "LLM orchestration",
      "RAG",
      "Tool use",
      "DOM reasoning",
      "Speech-to-text",
      "Gemini API",
      "OpenAI API"
    ],
    "AI-Assisted Development": [
      "Claude Code",
      "OpenAI Codex",
      "Cursor",
      "GitHub Copilot",
      "Agentic coding workflows"
    ],
    "Backend and Real-time Systems": [
      "JWT Authentication",
      "Socket.io",
      "BullMQ",
      "Redis",
      "Nodemailer"
    ],
    "Databases and Data Design": [
      "MySQL",
      "Schema Design",
      "Query Optimization",
      "Indexing",
      "Normalization"
    ],
    "SEO and Delivery": [
      "On-page SEO",
      "Local SEO/GEO",
      "Metadata Optimization",
      "Chrome Extension Development",
      "CI/CD",
      "Agile"
    ]
  }
};

export const EXPERIENCE = {
  "role": "Next.js Developer Intern",
  "company": "AIKING SOLUTIONS",
  "period": "April 2025 - June 2026",
  "location": "Remote",
  "summary": "Built the company website in Next.js and worked on a Chrome extension that automates job applications through intelligent form detection and auto-fill.",
  "highlights": [
    "Developed production-ready Next.js pages with routing, SEO-friendly structure, and performance-minded UI.",
    "Engineered a job-automation Chrome extension to detect, validate, and auto-fill application fields.",
    "Partnered with the team to ship iterative releases and maintain reliable deployments."
  ],
  "resumeHighlights": [
    "Reduced form-filling time by 80%.",
    "Achieved 95%+ field accuracy across diverse job portal layouts.",
    "Maintained scalable APIs and resolved production bugs through structured Git workflows."
  ],
  "detailsUrl": "https://drive.google.com/drive/folders/11Hi4y9fruHLDAkx2emkORcbSMH96R-3h"
};

export const PORTFOLIO = { schemaVersion: 1, profile: PROFILE, skills: SKILLS, education: EDUCATION, experience: [EXPERIENCE], certifications: CERTIFICATIONS, projects: PROJECTS };
