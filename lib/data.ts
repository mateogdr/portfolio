import type { Project, TimelineItem, Skill } from "@/types";

export const personalInfo = {
  name: "Mateo Garrido del Río",
  title: "Data Systems Engineering Student",
  /** Label at the top of the hero. */
  availability: "Open to part-time data internships · Madrid or remote",
  /** Hero paragraph. */
  intro:
    "I build data and AI tools for real problems, from forecasting bike demand in Madrid to connecting AI assistants with Moodle. Third-year student at ETSIT-UPM, aiming for tech, fintech and applied AI.",
  /** Description for search engines and shared links. */
  subtitle:
    "Third-year student at ETSIT-UPM building end-to-end data projects in Python and SQL, from collecting and cleaning open data to modelling and evaluating it.",
  bio: [
    "I'm a third-year Data Systems Engineering student at ETSIT, Universidad Politécnica de Madrid. My coursework covers relational and NoSQL databases, big data processing, cloud computing, machine learning, and statistical inference and time series.",
    "I like building data projects end to end: collecting and cleaning open data, joining sources, and modelling it with an evaluation I can trust. Recently I built a daily demand forecast for BiciMAD, Madrid's public bike system, that reaches 8.3% MAPE. Just before that, at the EURIChallenge 2026 hackathon, my team of three built a computer vision system for rehabilitation exercises in 48 hours.",
    "I'm especially interested in data platforms, machine learning and quantitative finance. Away from the keyboard, I've played tennis for 11 years (5 of them competing) and I've been strength training for 6.",
  ],
  email: "mategdr@gmail.com",
  github: "https://github.com/mateogdr",
  linkedin: "https://www.linkedin.com/in/mateogarridodelrio",
  location: "Madrid, Spain",
};

export const projects: Project[] = [
  {
    id: "moodle-mcp",
    title: "Moodle MCP",
    tagline: "Read-only MCP server that gives AI assistants access to your Moodle",
    description:
      "An open-source MCP server that lets Claude, or any other MCP client, read your own Moodle account: courses, deadlines, grades, announcements and files. It uses Moodle's official web services instead of scraping, and it cannot submit, edit or delete anything.",
    problem:
      "Course information is spread across many Moodle pages, so a question like \"what do I have to hand in this week?\" means clicking through every course. With this server an AI assistant answers it straight from your account, without your password and without being able to change anything.",
    context: "Personal project · Open source (MIT)",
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
      "An end-to-end forecasting project that predicts daily BiciMAD trips in Madrid using only open data: EMT daily trip totals, weather and public holidays. The model beats a naive same-weekday-last-week baseline.",
    problem:
      "A random forest can't extrapolate a growing trend. Predicting the ratio to last week's average instead of raw trips fixed it, cutting the error from 9.7% to 8.3% MAPE. Linear regression came close (8.9%); I kept the random forest because it had the lowest error on both MAPE and MAE (4,303 vs 4,470 trips), although the two are practically tied.",
    context: "Personal project",
    period: "Nov 2026",
    details: [
      "Built a 973-day dataset (Feb 2024 – Sep 2026) joining daily BiciMAD trips from [EMT open data](https://datos.madrid.es/dataset/900043-0-viajes-diario-bicimad/resource/900043-1-viajes-diario-bicimad), [Open-Meteo](https://open-meteo.com) weather and Madrid [holidays](https://pypi.org/project/holidays/).",
      "Checked the data for gaps, duplicates and nulls before modelling.",
      "Used a temporal train/test split and lagged features so the model never sees the future.",
      "Forecast horizon: one day ahead, using lagged features from 7 days before and the previous week's average.",
      "Reached 8.3% MAPE against 13.2% for a same-weekday-last-week baseline.",
      "Tested with the observed weather of each day, not a forecast, so the error would be higher in live use.",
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
      "Temporal train/test split",
    ],
    status: "completed",
  },
  // When finished: status "completed", final date in `period`, and `upcoming` becomes `results`.
  {
    id: "neighbourhood-climate-monitoring",
    title: "Neighbourhood Climate Monitoring",
    tagline: "Kubernetes monitoring for two Madrid neighbourhoods",
    description:
      "A monitoring system for temperature and humidity in two Madrid neighbourhoods, Valdebernardo and Canillas. Each one runs on its own Minikube cluster. Simulated sensors send readings to Pushgateway, Prometheus collects them and computes averages, Grafana displays them and Alertmanager handles the alerts. This is the final project for the Cloud Computing course, built in a team of two and still in progress.",
    problem:
      "Readings from sensors spread across a city are only useful if someone can see them together and is warned when something is wrong. This project brings them into one dashboard per neighbourhood and raises an alert when the averages leave the expected range.",
    context: "Cloud Computing coursework · Team of two · ETSIT-UPM",
    period: "Dec 2026",
    details: [
      "Deployed Pushgateway, Prometheus and Alertmanager on two separate Minikube clusters, one per neighbourhood, with Pushgateway running several replicas.",
      "Wrote Prometheus rules that compute the average temperature and humidity of each neighbourhood, and two alerts per neighbourhood for abnormal values.",
      "Exposed Prometheus through Ingress, using a hostname in one cluster and a path in the other.",
      "Ran Grafana with Docker Compose and built one dashboard per neighbourhood.",
      "Tested the first alert route: alerts from Valdebernardo reach a webhook.",
    ],
    upcoming: [
      "Send the Canillas alerts to Telegram.",
      "Expose Alertmanager through Ingress.",
      "Deploy everything from scratch on a second machine.",
    ],
    stack: ["Kubernetes", "Minikube", "Docker", "Prometheus", "Pushgateway", "Grafana", "Alertmanager", "Ingress"],
    cardStack: ["Kubernetes", "Prometheus", "Grafana", "Alertmanager", "Pushgateway", "Docker"],
    keywords: ["Kubernetes", "Minikube", "Prometheus", "Grafana", "Alertmanager", "Pushgateway", "Docker", "monitoring", "cloud computing", "Madrid"],
    highlight: { value: "2 clusters", label: "Temperature and humidity monitoring on Kubernetes" },
    featured: true,
    metrics: ["2 Kubernetes clusters", "6 simulated sensors", "4 alert rules"],
    status: "in-progress",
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
    title: "Mundo Tenis",
    tagline: "Full-stack web app to build your own tennis archive",
    description:
      "A Flask web app where each user builds a personal tennis archive: the professional players they admire and the courts where they have lived the game, with photos. The home page shows a gallery of historic matches.",
    problem:
      "Tennis fans have no single place to keep the players they follow and the courts they have been to. Mundo Tenis gives each user their own archive, with roles so everyone can only edit their own entries.",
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
  },  {
    id: "agent-skills",
    type: "course",
    title: "Introduction to Agent Skills",
    organization: "Anthropic",
    period: "Aug 2026",
    description: "10-hour course.",
  },  {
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
  { name: "Prometheus", category: "backend" },
  { name: "Grafana", category: "backend" },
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
