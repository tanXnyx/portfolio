export const personalInfo = {
  name: "Tanmay Kumar Swain",
  role: "Software & Platform Engineer",
  tagline:
    "Engineering internal developer platforms, AI-assisted observability tools, and distributed backend systems.",
  location: "Bhubaneswar, India",
  status: "Platform Development Engineering Intern @ Deloitte India",
  education: "B.Tech in Computer Science & Engineering (Graduated July 2026) — ITER, Siksha 'O' Anusandhan",
  email: "tanmay766745@gmail.com",
  github: "https://github.com/tanXnyx",
  linkedin: "https://linkedin.com/in/tanmayswain",
  resumeUrl: "/api/resume",
};

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const projectCategories = ["All", "Platform & AI", "Full-Stack", "Systems & ML"];

export const projects = [
  {
    id: "logtriage-ai",
    title: "LogTriage AI",
    subtitle: "Internal Developer Portal & AI Incident Debugger",
    category: "Platform & AI",
    description:
      "Full-stack AI-powered incident triage platform that ingests production logs, runs structured diagnostic analysis via Gemini Flash, and surfaces root-cause hypotheses with actionable remediation steps.",
    techStack: [
      "Next.js 16",
      "React 19",
      "Vercel AI SDK",
      "Gemini Flash",
      "Spring Boot 3",
      "Tailwind CSS",
    ],
    highlights: [
      "Structured JSON diagnostics via Gemini Flash with rapid automated root-cause detection",
      "React 19 useOptimistic for instant UI feedback during log ingestion & AI analysis",
      "Spring Boot 3 backend with layered REST architecture and strict input validation",
      "Interactive incident console with visual severity classification",
    ],
    color: "#fbbf24", // Starberry Honey Gold
    accentBadge: "Platform / AI",
    github: "https://github.com/tanXnyx/logtriage-ai",
  },
  {
    id: "campus-food-ieee",
    title: "Campus Food Sustainability",
    subtitle: "IEEE OAIC 2026 Research — Demand Forecasting",
    category: "Systems & ML",
    description:
      "Peer-reviewed research accepted at IEEE OAIC 2026. Hybrid Random Forest + LSTM predictive model for institutional dining demand forecasting to minimize food waste and optimize raw material procurement.",
    techStack: [
      "Python 3.11",
      "PyTorch / LSTM",
      "Scikit-learn",
      "Random Forest",
      "Pandas",
      "Jupyter",
    ],
    highlights: [
      "Hybrid RF + LSTM ensemble outperforming baseline statistical models in MSE & MAPE",
      "Multi-variate feature pipeline accounting for exams, seasonality, and menu schedules",
      "Empirical research ready for institutional sustainable operations deployment",
    ],
    color: "#86efac", // Soft Pastel Mint
    accentBadge: "Systems / ML",
    github: "https://github.com/tanXnyx/Capstone-Project",
  },
  {
    id: "tcp-file-transfer",
    title: "C++20 TCP Network Transfer Engine",
    subtitle: "Multi-threaded POSIX Sockets Engine",
    category: "Systems & ML",
    description:
      "High-throughput multi-threaded binary file transfer system built on raw POSIX TCP sockets in C++20. Features custom framing protocols, zero-copy chunk streaming, and graceful failover recovery.",
    techStack: ["C++20", "POSIX Sockets", "Linux / WSL", "Multi-threading", "TCP/IP"],
    highlights: [
      "Zero-copy chunked binary transfer for high-throughput multi-gigabyte files",
      "Worker pool concurrency model with thread safety and graceful shutdown",
      "Engineered on Linux/WSL using raw POSIX system calls with zero external dependencies",
    ],
    color: "#c4b5fd", // Soft Twilight Lavender
    accentBadge: "Systems / POSIX",
    github: "https://github.com/tanXnyx/Network_File_Sharing",
  },
  {
    id: "cab-booking",
    title: "Cab Telemetry & Booking Portal",
    subtitle: "Real-time Vehicle Tracking Web App",
    category: "Full-Stack",
    description:
      "Full-stack cab reservation portal featuring live OpenLayers geospatial mapping, real-time simulated driver telemetry, and RESTful lifecycle management.",
    techStack: ["Angular 17", "OpenLayers", "Node.js", "Express", "REST APIs"],
    highlights: [
      "Smooth geospatial coordinate rendering via OpenLayers map engine",
      "End-to-end trip booking lifecycle from fare estimation to trip completion",
      "RESTful API architecture with structured error handling and rate limits",
    ],
    color: "#fb923c", // Sunset Tangerine Starberry Orange
    accentBadge: "Geospatial Full-Stack",
    github: "https://github.com/tanXnyx/cab_booking",
  },
];

export const skillCategories = [
  {
    title: "Frontend & UI Systems",
    skills: [
      { name: "React 19", level: 92, tag: "Hooks / useOptimistic / Concurrent" },
      { name: "Next.js 16", level: 90, tag: "App Router / Server Components" },
      { name: "JavaScript ES6+", level: 95, tag: "Async, Event Loop, Closures" },
      { name: "Tailwind CSS", level: 94, tag: "Responsive Design, Glassmorphism" },
      { name: "Angular", level: 78, tag: "Components, Observables, Routing" },
      { name: "HTML5 / CSS3", level: 96, tag: "Semantic DOM, Flexbox, CSS Grid" },
    ],
  },
  {
    title: "Backend & Systems Programming",
    skills: [
      { name: "Java 17+", level: 88, tag: "OOP, Collections, Multithreading" },
      { name: "Spring Boot 3", level: 82, tag: "REST APIs, Security, Dependency Injection" },
      { name: "Node.js / Express", level: 85, tag: "Middleware, Async I/O, Event Emitters" },
      { name: "C++20", level: 78, tag: "POSIX Sockets, Concurrency, STL" },
      { name: "Python", level: 82, tag: "Data Analysis, ML Pipelines, NumPy" },
      { name: "RESTful Architecture", level: 90, tag: "API Design, HTTP Semantics" },
    ],
  },
  {
    title: "Cloud, Infrastructure & DevOps",
    skills: [
      { name: "Git / GitHub", level: 92, tag: "Branching, Pull Requests, Workflows" },
      { name: "Linux / WSL", level: 85, tag: "Bash Scripting, POSIX, System Tools" },
      { name: "MySQL / Relational DBs", level: 82, tag: "Schema Design, Indexes, Optimization" },
      { name: "AWS Cloud Fundamentals", level: 74, tag: "EC2, S3, IAM, CloudWatch" },
      { name: "Platform Engineering", level: 80, tag: "Internal Developer Tooling, Automation" },
    ],
  },
];

export const experiences = [
  {
    id: "deloitte",
    role: "Platform Development Engineering Intern",
    company: "Deloitte India",
    location: "Bhubaneswar, India",
    period: "2006 — Present",
    badge: "Current Internship",
    description:
      "Engineering internal developer platform utilities, observability dashboards, and deployment automation for enterprise platforms. Collaborating on system resilience, tooling automation, and developer productivity enhancement.",
    tags: ["Platform Engineering", "Cloud", "Observability", "Spring Boot", "Internal Developer Platform"],
    type: "work",
  },
  {
    id: "btech",
    role: "B.Tech in Computer Science & Engineering",
    company: "ITER, Siksha 'O' Anusandhan",
    location: "Bhubaneswar, Odisha",
    period: "Graduated — July 2026",
    badge: "Graduated",
    description:
      "Graduated in Computer Science & Engineering with coursework and project focus in Software Engineering, Distributed Systems, Computer Networks, and Machine Learning. Published IEEE OAIC 2026 research on predictive demand forecasting.",
    tags: ["Computer Science", "Systems Programming", "Algorithms", "Research Author"],
    type: "education",
  },
  {
    id: "nptel",
    role: "Data Structures & Algorithms in Java",
    company: "NPTEL Certification",
    location: "National Certification Exam",
    period: "2024",
    badge: "Certified",
    description:
      "Completed structured rigorous course curriculum and appeared for the proctored certification examination covering algorithmic complexity, dynamic programming, graph theory, trees, hashing, and asymptotic analysis in Java.",
    tags: ["DSA", "Java", "Time/Space Complexity", "Graph Algorithms", "Dynamic Programming"],
    type: "education",
  },
  {
    id: "infosys",
    role: "Front-End Developer Trainee",
    company: "Infosys Springboard 5.0",
    location: "Virtual / Remote",
    period: "2023 — 2024",
    badge: "Training & Project",
    description:
      "Underwent specialized front-end engineering training followed by a hands-on web application project. Developed responsive, component-based user interfaces with modern React, JavaScript, and CSS standards.",
    tags: ["React", "JavaScript", "Training Program", "Hands-on Project", "UI/UX"],
    type: "work",
  },
];
