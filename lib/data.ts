import type { Project, TimelineItem, Skill } from "@/types";

export const personalInfo = {
  name: "Mateo Garrido del Río",
  title: "Data Systems Engineering Student",
  subtitle:
    "Third-year Data Systems Engineering student at ETSIT-UPM in Madrid. I build forecasting models and tools for AI assistants, and I want to grow into data platforms and quantitative finance.",
  bio: [
    "I'm a third-year Data Systems Engineering student at ETSIT, Universidad Politécnica de Madrid. My coursework covers relational and NoSQL databases, big data processing, cloud computing, machine learning, and statistical inference and time series.",
    "I like building data projects end to end: collecting and cleaning open data, joining sources, and modelling it with an evaluation I can trust. Recently I built a daily demand forecast for BiciMAD, Madrid's public bike system, with an 8.3% average error when tested on past days with their observed weather. Just before that, at the EURIChallenge 2026 hackathon, my team of three built a computer vision system for rehabilitation exercises in 48 hours.",
    "I'm especially interested in data platforms, machine learning and quantitative finance.",
  ],
  email: "mategdr@gmail.com",
  github: "https://github.com/mateogdr",
  linkedin: "https://www.linkedin.com/in/mateogarridodelrio",
  location: "Madrid, Spain",
  availability: "Open to part-time data internships in Madrid or remote · Berlin from October 2027",
};

/**
 * Every project, in display order. A project with `retiredBy` is hidden (home, its page,
 * sitemap) as soon as a project with that id is added: Mundo Tenis goes when Nasdaq-100 arrives.
 */
const allProjects: Project[] = [
  {
    id: "moodle-mcp",
    title: "Moodle MCP",
    tagline: "Read-only MCP server that gives AI assistants access to your Moodle",
    description:
      "An open-source MCP server that lets Claude, or any other MCP client, read your own Moodle account: courses, deadlines, grades, announcements and files. It uses Moodle's official web services instead of scraping, and it cannot submit, edit or delete anything.",
    problem:
      "Course information is spread across many Moodle pages, so a question like \"what do I have to hand in this week?\" means clicking through every course. With this server an AI assistant answers it straight from your account, without your password and without being able to change anything.",
    context: "Personal project · Open source (MIT)",
    summary: {
      problem:
        "Course information is spread across many Moodle pages. With this server an AI assistant answers straight from your account, without your password and without being able to change anything.",
      results: "Tested with a real student account on the Moodle of Universidad Politécnica de Madrid. Installs with one command.",
    },
    period: "Dec 2026",
    details: [
      "Implemented the MCP protocol (JSON-RPC over stdio) from scratch in a single Python file of about 370 lines, with one dependency: keyring.",
      "Exposed 9 tools: courses, course contents, assignments and their status, upcoming deadlines, grades, announcements, wikis and file downloads.",
      "Made it read-only by design: only 12 allow-listed Moodle web-service functions can be called, and none of them submits or edits.",
      "Protected the access key: kept in the system credential store, sent in the body of HTTPS requests and never in URLs, logs or results, with redirects blocked so it cannot reach another site.",
      "Added safeguards for downloads (cleaned file names, no overwrites, only files from the configured site) and told the client to treat course content as data, not instructions.",
      "Wrote 16 unit tests with invented data, run in CI on Linux, macOS and Windows with Python 3.10 and 3.14.",
    ],
    results: [
      "Tested with a real student account on the Moodle of Universidad Politécnica de Madrid.",
      "Installs with one command (uv tool install) and is set up with moodle-mcp setup, which only saves a key that works.",
    ],
    stack: ["Python", "MCP", "JSON-RPC", "Moodle Web Services", "keyring", "GitHub Actions"],
    keywords: ["Moodle MCP", "Model Context Protocol", "MCP server", "Moodle", "AI assistant", "Claude", "Python", "JSON-RPC", "open source"],
    highlight: { value: "9 tools", label: "Read-only Moodle access for AI assistants" },
    featured: true,
    githubUrl: "https://github.com/mateogdr/moodle-mcp",
    metrics: ["9 read-only tools", "Single Python file, 1 dependency", "16 tests on 3 operating systems"],
    status: "completed",
  },
  {
    id: "bicimad-forecast",
    title: "BiciMAD Demand Forecast",
    tagline: "Daily demand forecast for Madrid's public bike system",
    description:
      "An end-to-end forecasting project that predicts daily BiciMAD trip totals in Madrid using only open data: EMT daily totals, weather and public holidays. The model beats a naive same-weekday-last-week baseline.",
    problem:
      "A random forest can't extrapolate a growing trend. Predicting the ratio to last week's average instead of raw trips fixed it, cutting the error from 9.7% to 8.3% MAPE. Linear regression came close (8.9%); I kept the random forest because it had the lowest error on both MAPE and MAE (4,303 vs 4,470 trips), although the two are practically tied.",
    context: "Personal project",
    summary: {
      problem:
        "A random forest can't extrapolate a growing trend. Predicting the ratio to last week's average instead of raw trips fixed it, cutting the error from 9.7% to 8.3% MAPE.",
      results: "8.3% MAPE against 13.2% for a same-weekday-last-week baseline, on 183 later days.",
      limitation:
        "The weather used is the one observed on the day being predicted, not a forecast. The 8.3% is therefore a best case: in live use the error would be higher.",
    },
    period: "Nov 2026",
    details: [
      "Built a 973-day dataset (Feb 2024 – Sep 2026) joining daily BiciMAD trip totals from [EMT open data](https://datos.madrid.es/dataset/900043-0-viajes-diario-bicimad/resource/900043-1-viajes-diario-bicimad), [Open-Meteo](https://open-meteo.com) weather and Madrid [holidays](https://pypi.org/project/holidays/).",
      "Checked the data for gaps, duplicates and nulls before modelling.",
      "Split train and test by date and used only past trip counts as features, so no future trips reach the model.",
      "Forecast horizon: one day ahead, using trip counts from 7 days before and the previous week's average.",
      "Known limitation: the weather features are the observed weather of the day being predicted, not a weather forecast. The 8.3% is therefore a best case; in live use, with forecast weather, the error would be higher.",
      "Reached 8.3% MAPE against 13.2% for a same-weekday-last-week baseline.",
      "Fixed the random forest's failure to extrapolate the trend by predicting the ratio to last week's average (9.7% → 8.3% MAPE).",
    ],
    stack: ["Python", "pandas", "scikit-learn", "matplotlib", "Jupyter"],
    keywords: ["BiciMAD", "demand forecasting", "time series", "random forest", "machine learning", "open data", "Madrid", "Python", "pandas", "scikit-learn"],
    image: "/projects/bicimad-logo.png",
    imageFit: "logo",
    featured: true,
    githubUrl: "https://github.com/mateogdr/proyecto_bicimad",
    metrics: [
      "8.3% MAPE vs 13.2% baseline",
      "973 days of joined open data",
      "Tested on 183 later days, with observed weather",
    ],
    status: "completed",
  },
  {
    id: "eurichallenge-2026",
    title: "EURIChallenge 2026",
    tagline: "Hackathon · Computer vision for rehabilitation",
    description:
      "A real-time rehabilitation monitor built in 48 hours by a team of three at EURIChallenge 2026 (ETSIT-UPM). Using only a webcam and MediaPipe Pose, it counts shoulder abductions and squats and detects trunk compensations. We worked on top of the organisers' base repository and rewrote the exercise engine that is scored automatically on test videos.",
    problem:
      "Patients doing rehabilitation exercises at home have no one checking their form. The system detects the exercise from video and evaluates how it is performed.",
    context: "Eurielec & EESTEC LC Madrid · ETSIT-UPM",
    summary: {
      problem:
        "Patients doing rehabilitation exercises at home have no one checking their form. The system detects the exercise from video and evaluates how it is performed.",
      results:
        "In simulated tests, front-facing squats went from 0/6 with the starting code to 6/6. On our own 2-minute test video, the engine counted 9 abductions, 10 squats and 2 compensations.",
    },
    period: "Nov 2026",
    details: [
      "Made the shoulder-abduction counter reliable with three simultaneous checks (straight elbow, arm elevation and a z-axis check that rejects forward raises), held for 0.3 s and counted on the way down.",
      "Solved front-facing squat counting, where the knee angle barely changes on camera, by tracking how the thigh shortens relative to the shin, plus a feet-level check that stops kicks from counting.",
      "Built trunk-compensation detection with EMA filtering and hysteresis (15° in, 10° out), measured only when the person faces the camera.",
      "Led the development and debugging of the engine during the hackathon and presented the phase 1 solution to the jury.",
    ],
    results: [
      "In simulated tests, front-facing squats went from 0/6 with the starting code to 6/6, and forward raises and bent-elbow raises from 6 false counts to 0.",
      "On our own 2-minute test video, the engine counted 9 abductions, 10 squats and 2 compensations.",
    ],
    stack: ["Python", "MediaPipe", "OpenCV", "NumPy", "Docker"],
    metaDescription:
      "A real-time rehabilitation monitor built in 48 hours at EURIChallenge 2026 that counts shoulder abductions and squats from a webcam with MediaPipe Pose.",
    keywords: ["EURIChallenge", "hackathon", "computer vision", "pose estimation", "rehabilitation", "MediaPipe", "OpenCV", "NumPy", "Docker", "Python"],
    image: "/projects/eurichallenge-logo.png",
    imageFit: "logo",
    logoBackground: "dark",
    featured: true,
    githubUrl: "https://github.com/mateogdr/EuriChallenge2026",
    metrics: ["Built in 48 hours · team of three", "Rewritten exercise engine (3 phases)", "Packaged with Docker"],
    status: "completed",
  },
  {
    id: "mundo-tenis",
    retiredBy: "nasdaq-100",
    title: "Mundo Tenis",
    tagline: "Full-stack web app to build your own tennis archive",
    description:
      "A Flask web app where each user builds a personal tennis archive: the professional players they admire and the courts where they have lived the game, with photos. The home page shows a gallery of historic matches.",
    problem:
      "Tennis fans have no single place to keep the players they follow and the courts they have been to. Mundo Tenis gives each user their own archive, with roles so everyone can only edit their own entries.",
    summary: {
      problem:
        "Tennis fans have no single place to keep the players they follow and the courts they have been to. Mundo Tenis gives each user their own archive.",
      results: "Players, courts and users with admin and user roles, and a REST API with Swagger docs.",
    },
    period: "Apr 2026",
    details: [
      "MVC architecture with Flask Blueprints and Jinja2 templates.",
      "Full CRUD for players, courts and users on MySQL through SQLAlchemy, with migrations and seeders for initial data.",
      "Login with two roles: users manage only their own players and courts; admins can manage everything, including users.",
      "REST API (v1) for players and courts, documented with OpenAPI 3.0 and Swagger UI, plus an async Python client (httpx) that tests the courts endpoints.",
      "Image uploads with automatic thumbnails, pagination and page caching.",
    ],
    stack: ["Python", "Flask", "SQLAlchemy", "MySQL", "REST API", "Jinja2", "HTML/CSS"],
    keywords: ["Mundo Tenis", "Flask", "full-stack web app", "REST API", "SQLAlchemy", "MySQL", "Python", "tennis"],
    image:
      "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1600&q=80",
    featured: true,
    githubUrl: "https://github.com/mateogdr/mundo-tenis",
    metrics: [
      "CRUD for players, courts & users",
      "Admin and user roles",
      "REST API with Swagger docs",
    ],
    status: "completed",
  },
];

export const projects: Project[] = allProjects.filter(
  (p) => !allProjects.some((other) => other.id === p.retiredBy),
);

export const timeline: TimelineItem[] = [
  // ── Education ─────────────────────────────────────────────────────────────
  {
    id: "degree",
    type: "education",
    title: "BSc Data Systems Engineering",
    organization: "ETSIT, Universidad Politécnica de Madrid",
    location: "Madrid",
    period: "Sep 2024 — Jun 2028",
    current: true,
    description:
      "Currently in third year. Key coursework: Relational Databases, NoSQL and Distributed Databases, Programming for Big Data, Massive Data Processing Architectures, Cloud Computing, Machine Learning, Statistical Inference and Time Series, and Optimisation.",
  },
  // ── Certificates & courses ────────────────────────────────────────────────
  {
    id: "ielts",
    type: "course",
    title: "IELTS 7.0 · English C1",
    organization: "Madrid",
    period: "Oct 2026",
    description: "Official English exam, overall band score 7.0 (C1 level).",
  },
  {
    id: "agent-skills",
    type: "course",
    title: "Introduction to Agent Skills",
    organization: "Anthropic",
    period: "Aug 2026",
    description: "10-hour course.",
  },
  {
    id: "genai-llms",
    type: "course",
    title: "Introduction to Generative AI through Large Language Models",
    organization: "Universidad Politécnica de Madrid",
    period: "Sep 2025",
    description: "50-hour course.",
  },
];

export const skills: Skill[] = [
  { name: "Python", category: "language" },
  { name: "SQL", category: "language" },
  { name: "C/C++", category: "language" },
  { name: "R", category: "language" },
  { name: "JavaScript", category: "language" },
  { name: "HTML/CSS", category: "language" },
  { name: "MySQL", category: "database" },
  { name: "PostgreSQL", category: "database" },
  { name: "MongoDB", category: "database" },
  { name: "RDF/SPARQL", category: "database" },
  { name: "pandas", category: "data" },
  { name: "NumPy", category: "data" },
  { name: "scikit-learn", category: "data" },
  { name: "TensorFlow", category: "data" },
  { name: "matplotlib", category: "data" },
  { name: "Jupyter", category: "data" },
  { name: "Time series", category: "data" },
  { name: "OpenCV", category: "data" },
  { name: "MediaPipe", category: "data" },
  { name: "Flask", category: "backend" },
  { name: "Node.js", category: "backend" },
  { name: "Express", category: "backend" },
  { name: "REST APIs", category: "backend" },
  { name: "Docker", category: "backend" },
  { name: "Kubernetes", category: "backend" },
  { name: "Git/GitHub", category: "backend" },
  { name: "Linux", category: "backend" },
  { name: "Excel", category: "backend" },
];

export const skillCategories = {
  language: "Languages",
  database: "Databases",
  data: "Data & ML",
  backend: "Backend & Tools",
};
