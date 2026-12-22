/*
 * Language: the English copy is written in the HTML; the Danish copy lives here and replaces it on load.
 *
 *   data-i18n="key"                  -> the element's contents are swapped for DA[key] (HTML allowed)
 *   data-i18n-attr="attr:key ..."    -> each listed attribute is swapped for DA[key]
 *   I18N.t("key", "English")         -> for text written by scripts
 *
 * Project texts and "what I'm studying" are translated next to the English in content.js (the da: fields).
 *
 * First visit: the first of the browser's languages that is Danish or English wins (anything else
 * gets English). The navbar toggle saves a choice, and ?lang=da or ?lang=en in a link overrides both.
 */
(function () {
  "use strict";

  var LANGS = ["en", "da"];
  var KEY = "lang";

  function saved(value) {
    try {
      if (value === undefined) return localStorage.getItem(KEY);
      localStorage.setItem(KEY, value);
    } catch (e) {
      return null;
    }
  }

  function fromBrowser() {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < prefs.length; i++) {
      var code = String(prefs[i]).toLowerCase().split("-")[0];
      if (LANGS.indexOf(code) !== -1) return code;
    }
    return "en";
  }

  var param = new URLSearchParams(location.search).get("lang");
  var lang;
  if (LANGS.indexOf(param) !== -1) {
    lang = param;
    saved(lang);
  } else {
    lang = saved();
    if (LANGS.indexOf(lang) === -1) lang = fromBrowser();
  }
  document.documentElement.lang = lang;

  var DA = {
    "skip": "Spring til indhold",
    "nav.aria": "Hovedmenu",
    "nav.home": "Portfolio",
    "nav.resume": "CV",
    "lang.toggle": "Read in English",
    "theme.toLight": "Skift til lyst tema",
    "theme.toDark": "Skift til mørkt tema",
    "theme.soon": "Lyst tema kommer snart",
    "work.more": "Flere projekter",
    "rail.aria": "Afsnit på siden",
    "footer.email": "E-mail",
    "portrait.alt": "Portræt af Magnus Forbes Kjær-Rasmussen",
    "link.Visit": "Besøg",
    "link.Play": "Spil",
    "link.Private repo": "Privat repo",
    "link.Showcase": "Showcase",
    "video.play": "Afspil video",
    "video.close": "Luk",
    "github.noDesc": "Ingen beskrivelse endnu.",
    "github.updated": "Opdateret",
    "showAll": "Vis alle {n} projekter",

    "home.title": "Magnus Forbes Kjær-Rasmussen, softwareingeniørstuderende",
    "home.desc": "Magnus Forbes Kjær-Rasmussen, softwareingeniørstuderende på VIA University College, bosat i Hedehusene. Full-stack-, Java- og webudvikling.",
    "rail.intro": "Intro",
    "rail.about": "Om mig",
    "rail.portfolio": "Portfolio",
    "rail.hobbies": "Hobbyer",
    "rail.contact": "Kontakt",
    "home.lead":
      'Jeg læser til softwareingeniør som trainee på <span data-semester="ordinal">3.</span> semester ' +
      "på VIA University College. Min årgang er frontrunners for VIA's nye <a class=\"lead-link\" href=\"#trainee\" data-rail-jump>traineemodel</a>, og jeg søger muligheder for at arbejde som trainee. " +
      "Jeg kan lide hvert skridt fra arkitektur til full-stack, og jeg trives bedst, når jeg bygger noget, der faktisk gør en forskel: " +
      "en nemmere arbejdsgang, en lettere hverdag eller et værktøj, der burde have fandtes i forvejen.",
    "home.seeWork": "Se mit arbejde",
    "home.readCv": "Læs mit CV",
    "facts.aria": "Hurtige fakta",
    "facts.fullstack": "Database, API og brugerflade, fra plan til release",
    "facts.po": "Kundekontakt og prioritering: en rolle jeg vil udforske mere",
    "facts.freelance": "Hjemmesider til kunder og Tackly, live i begge app-butikker",

    "about.eyebrow": "Om mig",
    "about.title": "Nysgerrig og praktisk.",
    "about.p1":
      "Jeg kan lide at forstå, hvorfor og hvordan ting virker, og bagefter finde ud af, om de kan gøres " +
      "<em>smartere</em> for dem, der bruger dem. Softwareudvikling lader mig gøre begge dele, " +
      "nemlig at være nysgerrig og samtidig bruge min kreativitet.",
    "about.semester":
      'Jeg er på mit <span data-semester="ordinal">3.</span> semester nu og ' +
      '<span data-studying="long">lærer C# og .NET, bygger en CPU af logiske gates i DigiSim og dykker ned i ' +
      "algoritmer og tidskompleksitet</span>.",
    "about.projects":
      "Uden for undervisningen er jeg gået fra en enkel one-pager til min gode vens barbershop, " +
      '<a class="brand-word brand-qilej" href="https://www.hosqilej.dk/" target="_blank" rel="noopener">Hos Qilej</a>, ' +
      'til <a class="brand-word brand-tackly" href="https://tackly.dk/" target="_blank" rel="noopener">Tackly</a>, ' +
      "en komplet markedspladsapp til rideudstyr, live i " +
      '<a href="https://apps.apple.com/dk/app/tackly-k%C3%B8b-s%C3%A6lg-rideudstyr/id6827721554?l=da" target="_blank" rel="noopener">App Store</a> og på ' +
      '<a href="https://play.google.com/store/apps/details?id=dk.equilo.app" target="_blank" rel="noopener">Google Play</a>. ' +
      "Over 70 mennesker bruger den allerede.",
    "about.cta":
      '<p class="about-cta-ask">Leder I efter en studentermedhjælper?</p>' +
      '<p class="about-cta-go">Jeg vil rigtig gerne være en del af jeres team, så bare ' +
      '<a class="reach-out" href="mailto:mforbeskr@outlook.dk">skriv til mig!</a></p>',
    "about.po":
      "På vores projekt på 2. semester, " +
      '<a class="brand-word brand-learnhub" href="https://github.com/mforbeskr/SEP2-Project-LearnHub" target="_blank" rel="noopener">LearnHub</a>, ' +
      "var jeg Product Owner og holdt styr på kravene og fremdriften, og hele gruppen fik topkarakter. " +
      "Jeg elskede rollen, og det er en retning, " +
      "jeg gerne vil blive ved med at udvikle mig i.",
    "about.quote": "Intet jeg bygger starter som kode, men som et billede i mit hoved.",
    "about.people":
      "Jeg er typen der ser ansigter i badeværelsesfliserne, og mine medstuderende ville nok kalde mig kreativ, " +
      "empatisk og visuelt tænkende. I gruppearbejde kan jeg godt lide at skitsere idéer, så alle kan se sammenhængen.",
    "about.ai":
      "Jeg bruger AI-værktøjer som Claude Code og ChatGPT. Hvert projekt har sin egen CLAUDE.md og en løbende backlog, " +
      "så jeg (eller en agent) kan samle op præcis hvor sidste session sluttede. Ansvaret er dog mit. Jeg sørger for, " +
      "at koden faktisk hænger sammen og virker.",

    "rail.trainee": "Trainee",
    "trainee.eyebrow": "Trainee",
    "trainee.title": "Jeg søger en traineeplads",
    "trainee.lead": "Som trainee på VIA kan jeg arbejde i jeres team ved siden af studiet. Tænk studiejob, bare med mere fleksibilitet og dedikation.",
    "trainee.days": "<strong>Tirsdag og onsdag</strong> hos jeres team.",
    "trainee.online": "<strong>Undervisning online</strong> og optaget, så dagene kan flyttes.",
    "trainee.same": "<strong>Samme uddannelse</strong> og eksaminer som alle andre.",
    "trainee.cta": "Lad os tage en snak",
    "trainee.info": "Trainee-info",
    "trainee.pdf": "assets/trainee-info-da.pdf",

    "work.eyebrow": "Portfolio",
    "work.title": "Se hvad jeg har bygget",
    "work.lead": "Apps, hjemmesider, spil samt projekterne fra studiet.",
    "gh.total": "bidrag det seneste år",
    "gh.week": "denne uge",
    "gh.best": "dage, længste stribe",
    "gh.graph": "GitHub-bidragsgraf for det seneste år",
    "gh.log": "Seneste aktivitet på GitHub",
    "gh.one": "1 bidrag",
    "gh.many": "{n} bidrag",
    "filter.aria": "Filtrér projekter",
    "filter.all": "Alle",
    "filter.personal": "Freelance",
    "filter.school": "Skole",

    "hobbies.eyebrow": "Hobbyer",
    "hobbies.title": "Ud over koden",
    "hobby.musicTitle": "Musik &amp; kreativitet",
    "hobby.musicTag": "Afkobling og opladning",
    "hobby.music":
      "Jeg spiller indimellem piano i hjemmet, og jeg har lavet musik i forskellige amatørstudier for nogle år " +
      "siden. Jeg har længe haft en lidt sjov drøm om at lægge stemme til min egen hjemmelavede, fjollede " +
      "tegnefilm en dag... Jeg kan lide at være kreativ og ser det som et frirum, der står i kontrast til " +
      "programmering. Det er en stor del af hvordan jeg slapper af og lader op i min fritid.",
    "hobby.familyTitle": "Familie &amp; venner",
    "hobby.familyTag": "Dynamik",
    "hobby.family":
      "Jeg bor med min kæreste og vores lille søn, som har givet hverdagen en ny og meningsfuld dimension. " +
      "At balancere familie og hobbyer med min faglige udvikling er vigtigt for mig.",
    "hobby.gamingTag": "Strategi og teamwork",
    "hobby.gaming":
      "En hobby siden jeg var barn som har formet min måde at tænke strategi og teamwork på, og jeg følger " +
      "også gerne med i e-sport. I fire år var jeg raidlead " +
      "for min egen guild i WoW, og styrede raids med 25 spillere, hvilket var sjovt men samtidig gav mig øvelse " +
      "i at få en stor gruppe til at arbejde mod det samme mål, og i at udnytte de styrker jeg opdagede hos " +
      "forskellige individer i gruppen.",
    "hobby.ballTag": "Fokus og energi",
    "hobby.ball":
      "Jeg nyder basketball og at træne calisthenics udendørs såvel som indendørs. Især i travle perioder med " +
      "studier eller arbejde bruger jeg det til at rydde hovedet.",

    "contact.eyebrow": "Kontakt",
    "contact.title": "Lad os tage en snak.",
    "contact.text":
      "Søger din virksomhed hjælp 2 dage om ugen, eller har du brug for at få bygget en hjemmeside eller en lille app? " +
      "Jeg hører meget gerne fra dig.",
    "contact.cv": "Hent mit CV",
    "contact.email": "Send mig en mail",
    "contact.linkedin": "Forbind på LinkedIn",
    "home.footer": "Softwareingeniørstuderende på VIA University College, bosat i Hedehusene.",

    "cv.title": "CV Magnus Forbes Kjær-Rasmussen",
    "cv.desc": "CV for Magnus Forbes Kjær-Rasmussen, softwareingeniørstuderende på VIA University College. Kompetencer, uddannelse og erfaring.",
    "cv.sideAria": "Personlige oplysninger",
    "cv.role": "Softwareingeniør · VIA UC",
    "cv.address": "Adresse",
    "cv.location": "Hedehusene, Danmark",
    "cv.languages": "Sprog",
    "cv.danish": "Dansk",
    "cv.english": "Engelsk",
    "cv.spanish": "Spansk",
    "cv.norwegian": "Norsk",
    "cv.german": "Tysk",
    "cv.native": "Modersmål",
    "cv.fluent": "Flydende",
    "cv.good": "Godt",
    "cv.basic": "Grundlæggende",
    "cv.phone": "Telefon",
    "cv.h1": "Softwareingeniør\u00ADstuderende",
    "cv.pdf": "Download CV som PDF",
    "cv.pdfHref": "assets/Magnus-Forbes-Kjaer-Rasmussen-CV-da.pdf",
    "rail.profile": "Profil",
    "rail.skills": "Kompetencer",
    "rail.strengths": "Styrker",
    "rail.experience": "Erfaring",
    "rail.education": "Uddannelse",
    "rail.before": "Før tech",
    "cv.profile": "Profil",
    "cv.profile1":
      "Jeg lærer bedst ved selv at udvikle, så ved siden af studiet har jeg lavet et par full-stack-projekter på " +
      "egen hånd, blandt andet en markedsplads-app med rigtige brugere. Den praktiske erfaring har givet mig et solidt " +
      "fundament, og nu søger jeg et team, hvor jeg kan vokse sammen med erfarne udviklere og være med til at " +
      "skalere meningsfulde projekter.",
    "cv.profile2":
      "Jeg går mest op i menneskerne på den anden side af skærmen. Som Product Owner på LearnHub fandt jeg ud af, " +
      "hvor meget jeg nyder at være bindeleddet mellem brugere og udviklere, og jeg spørger hellere én gang for " +
      "meget end én gang for lidt.",
    "cv.skills": "Tekniske kompetencer",
    "cv.skillLangs": "Kodesprog",
    "cv.skillWeb": "Web &amp; frameworks",
    "cv.skillDb": "Databaser &amp; værktøjer",
    "cv.skillAi": "AI-værktøjer",
    "cv.skillMethods": "Metoder &amp; roller",
    "cv.skillIde": "IDE'er &amp; editors",
    "cv.teamLead": "Teamledelse",
    "cv.stakeholders": "Interessentkommunikation",
    "cv.strengths": "Personlige styrker",
    "cv.s1Title": "Lærer hurtigt",
    "cv.s1":
      "Ved siden af studiet lærte jeg mig selv React Native og Supabase godt nok til at udgive Tackly i begge " +
      "app-butikker, og dette semester lærte jeg C# og Blazor hurtigt nok til at bygge en stor del af KIN's frontend.",
    "cv.s2Title": "Organisator &amp; holdspiller",
    "cv.s2":
      "Jeg kan godt lide at give en gruppe en klar plan, klare roller og en god stemning, hvilket jeg først øvede ved " +
      "at koordinere 25 personer i et onlinespil. Det gjorde Product Owner-rollen på LearnHub naturlig, og jeg slipper " +
      "ikke mit arbejde, før det er i orden.",
    "cv.s3Title": "Formidler",
    "cv.s3":
      "Jeg forklarer tekniske problemer, så alle kan forstå dem. Det har jeg øvet i supporten af PayPals internationale " +
      "kunder og nu i bestyrelsen i min ejerforening, hvor jeg håndterer henvendelser fra beboerne og arrangerer generalforsamlinger.",
    "cv.s4Title": "Rolig under pres",
    "cv.s4":
      "Som uddannet redningsspecialist var jeg kommunikationsansvarlig under indsatser og holdt overblikket, mens meget " +
      "skete på én gang. Et fejlende build eller en stram deadline slår mig ikke ud.",
    "cv.experience": "Erfaring",
    "cv.tacklyRole": "Stifter &amp; full-stack-udvikler",
    "cv.tacklyOrg": 'Egen virksomhed · <a href="https://4bestudio.com/" target="_blank" rel="noopener">4bestudio</a>',
    "cv.tacklyWhen": "2026 til nu",
    "cv.tackly1":
      '<a href="https://tackly.dk/" target="_blank" rel="noopener">Tackly</a>: designer og bygger en peer-to-peer-markedsplads for rideudstyr, en mobilapp i Expo / React Native.',
    "cv.tackly2": "Har bygget et separat adminpanel i React til moderation, support og rollebaseret adgang.",
    "cv.tackly3":
      'Live i <a href="https://apps.apple.com/dk/app/id6827721554" target="_blank" rel="noopener">App Store</a> og på ' +
      '<a href="https://play.google.com/store/apps/details?id=dk.equilo.app" target="_blank" rel="noopener">Google Play</a> med over 70 brugere. Jeg driver den selv, inklusive databasen.',
    "cv.jumpo1": "Jumpo: et klatrespil til mobilen i Unity og C#, under udvikling og ikke udgivet endnu.",
    "cv.qilej1":
      '<a href="https://www.hosqilej.dk/" target="_blank" rel="noopener">Hos Qilej</a>: en kundehjemmeside til en barbershop i Roskilde ' +
      "med ydelser, priser, åbningstider og integreret onlinebooking.",
    "cv.kinRole": "Udvikler",
    "cv.kinOrg": '<a href="https://github.com/emilTejnRasmussen/TS-SEP3-A26-Projekt" target="_blank" rel="noopener">KIN</a> · VIA University College, 3. semester',
    "cv.kinWhen": "Efterår 2026, i gang",
    "cv.kin1":
      "Bygger en eventplatform i et team på fire: en Blazor-frontend, en brugerservice i ASP.NET Core med JWT-login " +
      "og en eventservice i Spring Boot over gRPC, hver med sin egen PostgreSQL-database.",
    "cv.kin2": "Byggede en stor del af Blazor-frontenden: navbar, forside og eventsider, eventkort og et fælles layout til login og oprettelse.",
    "cv.kin3": "Arbejdede også på visning af offentlige events hele vejen igennem, event-DTO'er og JWT, logning på begge servere og C1/C2-arkitekturdiagrammerne.",
    "cv.learnhubOrg":
      '<a href="https://github.com/mforbeskr/SEP2-Project-LearnHub" target="_blank" rel="noopener">LearnHub</a> ' +
      "· VIA University College, 2. semester",
    "cv.learnhubWhen": "Forår 2026",
    "cv.learnhub1": "Havde ansvaret for backlog, krav og fremdrift i et team på fire, der byggede en læringsplatform i Spring Boot og React.",
    "cv.learnhub2": "Designede mockups i Figma, ligesom på vores projekt på 1. semester.",
    "cv.learnhub3": "Hele gruppen fik topkarakter (12) og rigtig god feedback fra medstuderende og undervisere.",
    "cv.education": "Uddannelse",
    "cv.degree": "Professionsbachelor som softwareingeniør (online)",
    "cv.degreeOrg": "VIA University College · online / fleksibel model",
    "cv.degreeWhen": "2025 til nu",
    "cv.degree1": "Fokus: full-stack-udvikling, objektorienteret programmering, databaser, softwarearkitektur og agile metoder.",
    "cv.degree2":
      'Lige nu på <span data-semester="ordinal">3.</span> semester: ' +
      '<span data-studying="short">C# &amp; .NET, en CPU i DigiSim samt algoritmer &amp; kompleksitet</span>.',
    "cv.degree3":
      "Onlinestudie: Den fleksible form gør, at jeg kan arbejde 2-3 dage om ugen, primært tirsdag til torsdag, i en virksomhed og " +
      "skrive mine semester- og bachelorprojekter i dens teknologier.",
    "cv.eduDtuRole": "Fysik B",
    "cv.eduDtuOrg": "DTU Adgangskursus · Ballerup Campus",
    "cv.eduDtuWhen": "aug. 2024 til dec. 2024",
    "cv.eduKvucRole": "Matematik A",
    "cv.eduKvucWhen": "feb. 2023 til maj 2023",
    "cv.eduBrockRole": "Kemi C",
    "cv.eduBrockWhen": "sep. 2022 til dec. 2022",
    "cv.eduLogisticsRole": "Lager &amp; logistik",
    "cv.eduLogisticsOrg": "Roskilde Tekniske Skole",
    "cv.eduLogisticsWhen": "jan. 2020 til jun. 2020",
    "cv.eduJoinerRole": "Møbelsnedker, grundforløb",
    "cv.eduJoinerOrg": "Roskilde Tekniske Skole",
    "cv.eduJoinerWhen": "jan. 2019 til jun. 2019",
    "cv.eduStxRole": "STX, sproglig linje: Spansk A, Engelsk A, Psykologi C",
    "cv.eduStxWhen": "2014 til 2017",
    "cv.before": "Før tech",
    "cv.rescueRole": "Brandmand &amp; redningsspecialist (værnepligt)",
    "cv.rescueOrg": "Beredskabsstyrelsen",
    "cv.rescueWhen": "feb. 2024 til okt. 2024",
    "cv.supportRole": "Teknisk kundeservicemedarbejder",
    "cv.supportWhen": "nov. 2019 til feb. 2020",
    "cv.jobMoverRole": "Flyttemand, deltid",
    "cv.jobMoverWhen": "apr. 2025 til sep. 2025",
    "cv.jobHomecareRole": "Plejehjælper, tilkaldevikar &amp; hjemmehjælper",
    "cv.jobHomecareOrg": "Roskilde Kommune Hjemmepleje",
    "cv.jobHomecareWhen": "2021, 2023 og 2025",
    "cv.jobForkliftRole": "Truckfører, pluk &amp; pak",
    "cv.jobForkliftWhen": "nov. 2024 til mar. 2025",
    "cv.jobHospitalRole": "Forskningsdataregistrant, service- &amp; plejeassistent",
    "cv.jobHospitalOrg": "Roskilde Sygehus · patientdata under GDPR",
    "cv.jobHospitalWhen": "aug. 2022 til jun. 2024",
    "cv.jobLifeguardRole": "Livredder, sommervikar",
    "cv.jobLifeguardWhen": "apr. 2022 til maj 2022",
    "cv.jobPaRole": "Handicaphjælper, fastansat",
    "cv.jobPaOrg": "DUOS · brugerstyret personlig assistance",
    "cv.jobPaWhen": "mar. 2021 til maj 2021",
    "cv.jobLimacasaRole": "Rengøringsassistent &amp; chauffør",
    "cv.jobLimacasaWhen": "jul. 2018 til feb. 2021",
    "cv.jobTentsRole": "Teltopsætning &amp; pakning",
    "cv.jobTentsOrg": "Pleje &amp; Lejevikar · Sjælland",
    "cv.jobTentsWhen": "jan. 2018 til jun. 2018",
    "cv.jobWarehouseRole": "Lagermedarbejder",
    "cv.jobClean0Role": "Rengøringsassistent",
    "cv.jobClean0When": "2013 til 2015",
    "cv.footer": "Softwareingeniørstuderende på VIA University College, bosat i Hedehusene.",
  };

  window.I18N = {
    lang: lang,

    t: function (key, english) {
      return lang === "da" && key in DA ? DA[key] : english;
    },

    // Swaps the marked HTML into Danish. render.js calls this before anything else reads the page.
    apply: function () {
      if (lang !== "da") return;
      document.querySelectorAll("[data-i18n]").forEach(function (el) {
        if (el.dataset.i18n in DA) el.innerHTML = DA[el.dataset.i18n];
      });
      document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
        el.dataset.i18nAttr.split(" ").forEach(function (pair) {
          var at = pair.indexOf(":");
          var key = pair.slice(at + 1);
          if (key in DA) el.setAttribute(pair.slice(0, at), DA[key]);
        });
      });
    },

    // Saves the choice and reloads; a ?lang= in the address would otherwise win again.
    set: function (next) {
      saved(next);
      var url = new URL(location.href);
      url.searchParams.delete("lang");
      history.replaceState(history.state, "", url);
      location.reload();
    },
  };
})();
