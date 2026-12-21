/*
 * Everything on the site that changes over time lives here.
 *
 * Semester: the number (1st, 2nd, 3rd…) is calculated from studyStart.
 * Add what you're studying under the semester number each February/August.
 * If a semester has no entry yet, a neutral fallback is shown.
 *
 * Projects: add a new object to the list. Order here = order on the site.
 *   featured: true      -> shown before "Show all" in the Portfolio section, in this order of priority:
 *                          1st biggest, 2nd tall on the right, 3rd and 4th under the 1st, 5th and 6th as a pair
 *                          (script.js layoutProjects); the rest get mixed sizes under "Show all"
 *   wide: true          -> takes two columns
 *   tags                -> used by the filters: personal (shown as "Freelance"), school, web, java, csharp, app;
 *                          an empty list shows the project under "All" only
 *   url                 -> leave out for a card that isn't a link (e.g. a private repo)
 *   link                -> text next to the arrow, e.g. "Visit", "GitHub", "Play"
 *   more: { link, url } -> a second button next to the first, e.g. a showcase repo
 *   media, one of:
 *     { type: "image", src, alt, contain }                 screenshot or picture
 *     { type: "logo", src, alt, name, className }          logo on a plain tile
 *     { type: "tile", name, sub, icon, colors: [a, b] }    gradient tile with text
 *     { type: "placeholder" }                              simple </> tile
 *   da: { ... }         -> Danish versions of any of the fields above (for media, only the parts that change)
 *
 * GitHub: public repos with the topic below are added automatically to the Portfolio grid,
 * after the projects listed here (unless they're already listed here).
 * Extra topics "school", "personal" or "app" on a repo make the filters work.
 */
window.SITE = {
  studyStart: "2025-08-01",
  semesters: 7,

  // allOnly: repos shown under "All" only, whatever their topics say
  github: { user: "mforbeskr", topic: "portfolio", allOnly: ["WoW_Addons", "kattis"] },

  studying: {
    3: {
      short: "C# & .NET, building a CPU in DigiSim, and algorithms & complexity",
      long: "learning C# and .NET, building a CPU from logic gates in DigiSim, and digging into algorithms and time complexity",
      da: {
        short: "C# & .NET, at bygge en CPU i DigiSim og algoritmer & kompleksitet",
        long: "lærer C# og .NET, bygger en CPU af logiske gates i DigiSim og dykker ned i algoritmer og tidskompleksitet",
      },
    },
    4: {
      short: "DevOps & Cloud",
      long: "learning DevOps and cloud",
      da: {
        short: "DevOps & Cloud",
        long: "lærer DevOps og cloud",
      },
    },
  },

  studyingFallback: {
    short: "Software Engineering at VIA University College",
    long: "studying Software Engineering at VIA University College",
    da: {
      short: "Softwareingeniør på VIA University College",
      long: "læser til softwareingeniør på VIA University College",
    },
  },

  projects: [
    {
      title: "Tackly",
      url: "https://tackly.dk/",
      tags: ["personal", "app", "web"],
      featured: true,
      wide: true,
      badge: "Live on the App Store & Google Play",
      desc: "A riding gear marketplace, live on both app stores",
      chips: ["React Native", "TypeScript", "Supabase"],
      link: "Visit",
      more: { link: "Showcase", url: "https://github.com/4bestudio/tackly-showcase" },
      media: { type: "image", src: "assets/tackly-feature.jpg", alt: "Tackly: Giv dit rideudstyr nye eventyr", width: 1024, height: 500 },
      da: {
        badge: "Live i App Store og på Google Play",
        desc: "Markedsplads for rideudstyr, live i begge app-butikker",
      },
    },
    {
      title: "Jumpo",
      url: "https://github.com/4bestudio/jumpo-showcase",
      tags: ["personal", "csharp", "app"],
      featured: true,
      badge: "Mobile game · In development",
      desc: "A climbing game for phones, built in Unity",
      chips: ["Unity", "C#", "URP"],
      link: "Showcase",
      media: { type: "image", src: "assets/jumpo-banner.png", alt: "Jumpo: Climb to explore realms", width: 1600, height: 1000 },
      da: {
        badge: "Mobilspil · Under udvikling",
        desc: "Et klatrespil til mobilen, bygget i Unity",
      },
    },
    {
      title: "4bestudio Intro Cinematic",
      tags: ["personal"],
      featured: true,
      badge: "3D animation · Blender",
      desc: "A 10-second studio intro, from jungle to logo",
      chips: ["Blender", "Python", "Sound design"],
      link: "Private repo",
      media: { type: "video", src: "assets/video/4bestudio-intro.mp4", poster: "assets/img/4bestudio-intro.webp", alt: "4bestudio intro: a vine swings you up to a chrome wordmark on a jungle cliff above the clouds", width: 1280, height: 720 },
      da: {
        badge: "3D-animation · Blender",
        desc: "En 10 sekunders studieintro fra jungle til logo",
        chips: ["Blender", "Python", "Lyddesign"],
        media: { alt: "4bestudio-intro: en lian svinger dig op til et krom-logo på en junglefyldt klippe over skyerne" },
      },
    },
    {
      title: "Rainy Penthouse",
      url: "https://github.com/4bestudio/rainy-penthouse-showcase",
      tags: ["personal"],
      featured: true,
      badge: "Live wallpaper · Blender",
      desc: "A live wallpaper in a cosy setting, the morning after",
      chips: ["Blender", "Python"],
      link: "Showcase",
      media: { type: "video", loop: true, src: "assets/video/rainy-penthouse.mp4", poster: "assets/img/rainy-penthouse.webp", alt: "Rainy Penthouse: a dark penthouse bedroom with a fireplace, neon shelves and rain on the windows over a night skyline", width: 1280, height: 720 },
      da: {
        desc: "Live baggrund i en hyggelig setting, dagen derpå",
        media: { alt: "Rainy Penthouse: et mørkt penthouse-soveværelse med pejs, neonhylder og regn på ruderne ud mod en skyline om natten" },
      },
    },
    {
      title: "Hos Qilej",
      url: "https://www.hosqilej.dk/",
      tags: ["personal", "web"],
      featured: true,
      badge: "Barbershop · Roskilde",
      desc: "Website with online booking for a barber in Roskilde",
      chips: ["Freelance", "HTML", "CSS"],
      link: "Visit",
      more: { link: "Showcase", url: "https://github.com/4bestudio/hosqilej-showcase" },
      media: { type: "logo", src: "assets/hosqilej.png", alt: "Hos Qilej logo", className: "tile-qilej" },
      da: {
        desc: "Hjemmeside med onlinebooking til en barber i Roskilde",
        media: { alt: "Hos Qilejs logo" },
      },
    },
    {
      title: "LearnHub",
      url: "https://github.com/mforbeskr/SEP2-Project-LearnHub",
      tags: ["school", "java", "web"],
      featured: true,
      badge: "2nd semester · Product Owner",
      desc: "A learning platform, where I was Product Owner",
      chips: ["Spring Boot", "React", "PostgreSQL"],
      link: "GitHub",
      media: { type: "image", src: "assets/img/learnhub.webp", alt: "LearnHub's home page with the sidebar open and the popular courses", width: 1440, height: 900 },
      da: {
        badge: "2. semester · Product Owner",
        desc: "En læringsplatform, hvor jeg var Product Owner",
        media: { alt: "LearnHubs forside med sidemenuen åben og de populære kurser" },
      },
    },
    {
      title: "KIN",
      url: "https://github.com/emilTejnRasmussen/TS-SEP3-A26-Projekt",
      tags: ["school", "csharp", "java", "web"],
      featured: true,
      badge: "3rd semester · In progress",
      desc: "An event platform built from three services",
      chips: ["Blazor", "gRPC", "Spring Boot"],
      link: "GitHub",
      media: { type: "image", src: "assets/img/kin.webp", alt: "KIN's front page with tonight's events and small group activities", width: 973, height: 608 },
      da: {
        badge: "3. semester · I gang",
        desc: "En eventplatform bygget af tre services",
        media: { alt: "KINs forside med aftenens begivenheder og aktiviteter i små grupper" },
      },
    },
    {
      title: "Smart Parking Lot",
      url: "https://github.com/mforbeskr/NEC_Exam_2026_Project",
      tags: ["school", "java"],
      desc: "A networked parking lot with live sensor clients",
      chips: ["Java", "Sockets", "Concurrency"],
      link: "GitHub",
      media: {
        type: "tile",
        name: "ParkingLot",
        sub: "client ⇄ server",
        colors: ["#3b6fd6", "#1e3a7a"],
        icon: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
      },
      da: {
        desc: "En parkeringsplads med sensorer på netværket",
        chips: ["Java", "Sockets", "Samtidighed"],
        media: { sub: "klient ⇄ server" },
      },
    },
    {
      title: "Stock Trading Game",
      url: "https://github.com/mforbeskr/StockTradingGame",
      tags: ["school", "java"],
      desc: "A stock market simulator built on design patterns",
      chips: ["Java", "JavaFX", "Design patterns"],
      link: "GitHub",
      media: {
        type: "tile",
        name: "StockSim",
        sub: "2nd semester",
        colors: ["#4a7c59", "#24402d"],
        icon: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
      },
      da: {
        desc: "En aktiemarkedssimulator bygget på designmønstre",
        chips: ["Java", "JavaFX", "Designmønstre"],
        media: { sub: "2. semester" },
      },
    },
    {
      title: ".NET Forum",
      url: "https://github.com/mforbeskr/DNPproject",
      tags: ["school", "csharp"],
      badge: "In progress",
      desc: "A Reddit-style forum in C# and .NET",
      chips: ["C#", ".NET"],
      link: "GitHub",
      media: {
        type: "tile",
        name: "DNP Project",
        sub: "C# · .NET",
        colors: ["#7c4dff", "#512bd4"],
        icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      },
      da: {
        badge: "I gang",
        desc: "Et Reddit-agtigt forum i C# og .NET",
      },
    },
    {
      title: "Distributed System",
      url: "https://github.com/mforbeskr/DSY_Project",
      tags: ["school", "java"],
      badge: "In progress",
      desc: "Traces products and their parts back to the source",
      chips: ["Java", "gRPC", "PostgreSQL"],
      link: "GitHub",
      media: {
        type: "tile",
        name: "DSY Project",
        sub: "gRPC service",
        colors: ["#2b8a8a", "#164a4f"],
        icon: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5 10.8 16M16 7.5 13.2 16M8.5 6h7"/>',
      },
      da: {
        badge: "I gang",
        desc: "Sporer produkter og deres dele tilbage til kilden",
        media: { sub: "gRPC-service" },
      },
    },
    {
      title: "Kattis Solutions",
      url: "https://github.com/mforbeskr/kattis",
      tags: [], // shown under "All" only
      desc: "My answers to algorithm puzzles, solved in Java",
      chips: ["Java", "Algorithms"],
      link: "GitHub",
      media: { type: "tile", className: "tile-kattis", name: ">_ kattis", sub: "accepted ✓" },
      da: {
        desc: "Mine løsninger på algoritmeopgaver, skrevet i Java",
        chips: ["Java", "Algoritmer"],
      },
    },
    {
      title: "WoW Addons",
      url: "https://github.com/mforbeskr/WoW_Addons",
      tags: [], // shown under "All" only
      desc: "Small addons I build for myself and my friends",
      chips: ["Lua", "Addons"],
      link: "GitHub",
      media: { type: "tile", name: "WoW Addons", sub: "Lua", colors: ["#1f6f8b", "#0f2a3d"], icon: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>' },
      da: {
        desc: "Små addons, jeg bygger til mig selv og mine venner",
      },
    },
    {
      title: "Kløverly Application",
      url: "https://github.com/mforbeskr/SEP1-Application-Kloeverly",
      tags: ["school", "java"],
      desc: "Tracks residents, tasks and points in JavaFX",
      chips: ["Java", "JavaFX"],
      link: "GitHub",
      media: { type: "image", src: "assets/img/kloverly-app.png", alt: "Screenshot of the Kløverly JavaFX application" },
      da: {
        desc: "En desktopapp til beboere, opgaver og point",
        media: { alt: "Skærmbillede af Kløverly-applikationen i JavaFX" },
      },
    },
    {
      title: "Kløverly Website",
      url: "https://mforbeskr.github.io/SEP1-Website-Kloeverly/",
      tags: ["school", "web"],
      desc: "The website for the Kløverly semester project",
      chips: ["HTML", "CSS"],
      link: "Visit",
      media: { type: "image", src: "assets/img/kloverly-web.png", alt: "Screenshot of the Kløverly website" },
      da: {
        desc: "Hjemmesiden til Kløverly-semesterprojektet",
        media: { alt: "Skærmbillede af Kløverlys hjemmeside" },
      },
    },
    {
      title: "Whack-A-Jan",
      url: "https://mforbeskr.github.io/Browsergame-WhackAJan/",
      tags: ["school", "web"],
      desc: "Whack-a-mole in the browser, in plain JavaScript",
      chips: ["JavaScript", "Game"],
      link: "Play",
      media: { type: "image", src: "assets/img/whack-a-jan.webp", alt: "Whack-A-Jan game character", contain: true },
      da: {
        desc: "Whack-a-mole i browseren, i ren JavaScript",
        chips: ["JavaScript", "Spil"],
        media: { alt: "Figuren fra spillet Whack-A-Jan" },
      },
    },
    {
      title: "Monster Match",
      url: "https://mforbeskr.github.io/Monster-Match/",
      tags: ["school", "web"],
      desc: "A sign-up form for my own dating-app concept",
      chips: ["HTML", "CSS"],
      link: "Visit",
      media: { type: "image", src: "assets/img/monster-match.png", alt: "Screenshot of the Monster Match sign-up page" },
      da: {
        desc: "Tilmeldingsside til mit eget datingapp-koncept",
        media: { alt: "Skærmbillede af tilmeldingssiden på Monster Match" },
      },
    },
    {
      title: "My First Website",
      url: "https://mforbeskr.github.io/MinSideTest/",
      tags: ["school", "web"],
      desc: "My first site on the programme (2025): my starting point",
      chips: ["HTML", "Just for fun"],
      link: "Visit",
      media: { type: "placeholder" },
      da: {
        title: "Min første hjemmeside",
        desc: "Min første side på uddannelsen (2025): mit startpunkt",
        chips: ["HTML", "For sjov"],
      },
    },
  ],
};
