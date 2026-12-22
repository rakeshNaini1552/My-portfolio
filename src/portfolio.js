/* What the résumé doesn't say.

   Name, contact details, jobs, skills and education come from
   resume/resume.docx. Replace that file and the site follows; see the README.
   This file holds the rest: projects, certificate links and small corrections. */

// A sentence under your name. Leave empty to use the first one of the résumé's summary.
const intro = "";

const showOpenToWork = false; // true puts "Open to new opportunities" on the résumé tile

// Jobs the résumé doesn't list yet. One is dropped as soon as the résumé names the company.
const newJobs = [
  {
    company: "McKesson",
    role: "Software Developer",
    date: "Dec 2026 – Present",
    summary:
      "Just started, working on software for warehouse management and healthcare distribution.",
    points: []
  }
];

// End dates for jobs the résumé still calls "Present". Ignored once the résumé has its own.
const ended = {
  Walmart: "Nov 2026"
};

// Degrees the résumé leaves out
const moreEducation = [
  {
    school: "Jawaharlal Nehru Technological University",
    degree: "Bachelor of Technology in Computer Science",
    date: "",
    gpa: "3.6"
  }
];

/* Skills worth a button that the résumé mentions in its text but doesn't list,
   by the résumé's own group name. */
const moreSkills = {
  "Cloud Platforms": ["AWS", "Azure"]
};

// Badges and links for certificates, matched by words in the résumé's line
const certificateLinks = [
  {
    match: /aws.*developer/i,
    title: "AWS Certified Developer, Associate",
    image: require("./assets/images/aws-developer.webp"),
    url: "https://www.credly.com/badges/35822e6a-3a74-4508-884b-d89367f19f39/linked_in?t=sp9bsb"
  }
];

// Certificates that aren't on the résumé
const moreCertificates = [
  {
    title: "Wells Fargo software engineering simulation",
    text: "System design, REST APIs and Spring.",
    url: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/nkmk7gJitYs4TBvoA/9Wvq4L2WCFQDyyPp3_nkmk7gJitYs4TBvoA_eTyfdZkqdb3o2QAo4_1754437654187_completion_certificate.pdf"
  },
  {
    title: "JPMorgan Chase software engineering simulation",
    text: "Apache Kafka, REST APIs, Spring and H2.",
    url: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/J.P.%20Morgan/E6McHJDKsQYh79moz_JPMorgan%20Chase%20&%20Co_eTyfdZkqdb3o2QAo4_1729731006939_completion_certificate.pdf"
  }
];

const contact = {
  title: "Let's talk",
  text: "About a role, a project, or just to say hello."
};

/* Projects
   span:    how many of the grid's 12 columns the tile takes; keep each row at 12
   diagram: how the project works. Nodes sit on a grid ([column, row], from 0);
            links are [from, to], plus "both" when traffic runs both ways */
const bigProjects = {
  display: true,
  title: "Projects",
  projects: [
    {
      projectName: "JobPilot",
      span: 7,
      projectDesc:
        "An AI job-search platform. It finds jobs on a schedule, scores each one against your resume, drafts tailored applications, tracks every one of them, and answers questions about your search.",
      uses: [
        "Python",
        "FastAPI",
        "React",
        "TypeScript",
        "PostgreSQL",
        "Redis",
        "Docker",
        "REST"
      ],
      diagram: {
        nodes: {
          web: ["Web app", 0, 1],
          api: ["FastAPI", 1, 1],
          db: ["PostgreSQL", 2, 0],
          worker: ["Worker", 3, 1],
          jobs: ["Job sources", 4, 0],
          redis: ["Redis", 2, 2],
          ai: ["AI models", 4, 2],
          clock: ["Scheduler", 1, 2]
        },
        links: [
          ["web", "api"],
          ["api", "db", "both"],
          ["api", "redis"],
          ["clock", "redis"],
          ["redis", "worker"],
          ["worker", "db"],
          ["worker", "jobs", "both"],
          ["worker", "ai", "both"]
        ]
      },
      footerLink: [
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/jobpilot-platform"
        }
      ]
    },
    {
      projectName: "Distributed checkout",
      span: 5,
      projectDesc:
        "Event-driven checkout with no central coordinator. Each service reacts to Kafka events, and an order is confirmed or rejected once stock is checked.",
      uses: [
        "Java",
        "Spring Boot",
        "Kafka",
        "Python",
        "FastAPI",
        "React",
        "PostgreSQL",
        "Docker",
        "REST"
      ],
      diagram: {
        nodes: {
          web: ["React app", 0, 1],
          gate: ["Gateway", 1, 1],
          users: ["Users", 1, 0],
          orders: ["Orders", 2, 1],
          products: ["Products", 2, 0],
          ai: ["AI service", 2, 2],
          kafka: ["Kafka", 3, 1],
          stock: ["Inventory", 4, 1]
        },
        links: [
          ["web", "gate"],
          ["gate", "users"],
          ["gate", "orders"],
          ["orders", "products"],
          ["orders", "ai"],
          ["orders", "kafka", "both"],
          ["kafka", "stock", "both"]
        ]
      },
      footerLink: [
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/distributed-checkout-platform"
        }
      ]
    },
    {
      projectName: "Review sentiment",
      span: 5,
      projectDesc:
        'Reads a restaurant review and says whether it is positive or negative. Switch models to see DistilBERT understand "not bad" where Naive Bayes doesn\'t.',
      uses: ["Python", "FastAPI", "React", "Docker", "REST"],
      diagram: {
        nodes: {
          web: ["React app", 0, 1],
          api: ["FastAPI", 1, 1],
          bert: ["DistilBERT", 2, 0],
          bayes: ["Naive Bayes", 2, 2],
          out: ["Verdict", 3, 1]
        },
        links: [
          ["web", "api"],
          ["api", "bert"],
          ["api", "bayes"],
          ["bert", "out"],
          ["bayes", "out"]
        ]
      },
      footerLink: [
        {
          name: "Live demo",
          url: "https://review-sentiment-analysis-lac.vercel.app/"
        },
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/review-sentiment-analysis"
        }
      ]
    },
    {
      projectName: "Image captions",
      span: 7,
      projectDesc:
        "Describes a picture in plain language, using either a pretrained BLIP model or an LSTM decoder I trained on features from ResNet50.",
      uses: ["Python", "FastAPI", "React", "Docker", "REST"],
      diagram: {
        nodes: {
          web: ["React app", 0, 1],
          api: ["FastAPI", 1, 1],
          blip: ["BLIP", 2.5, 0],
          cnn: ["ResNet50", 2, 2],
          lstm: ["LSTM", 3, 2],
          out: ["Caption", 4, 1]
        },
        links: [
          ["web", "api"],
          ["api", "blip"],
          ["api", "cnn"],
          ["cnn", "lstm"],
          ["blip", "out"],
          ["lstm", "out"]
        ]
      },
      footerLink: [
        {
          name: "Live demo",
          url: "https://image-caption-generator-blip-lstm.vercel.app/"
        },
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/Image-Caption-Generator-BLIP-LSTM"
        }
      ]
    },
    {
      projectName: "Pharmacy supply",
      span: 6,
      projectDesc:
        "Five Spring services that run a pharmacy's medicine supply: stock, supply, representative schedules, sign-in and the portal in front of them.",
      uses: ["Java", "Spring Boot", "REST"],
      diagram: {
        nodes: {
          portal: ["Portal", 0, 1],
          supply: ["Supply", 1, 0],
          visits: ["Schedules", 1, 2],
          stock: ["Stock", 2, 1],
          auth: ["Sign-in", 3, 1]
        },
        links: [
          ["portal", "supply"],
          ["portal", "visits"],
          ["portal", "stock"],
          ["supply", "stock"],
          ["visits", "stock"],
          ["stock", "auth"]
        ]
      },
      footerLink: [
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/pharmacy-medicine-supply-management-system"
        }
      ]
    },
    {
      projectName: "LEA case management",
      span: 6,
      projectDesc:
        "A web app where clients and lawyers handle a case together, with chat and video calls built in.",
      uses: ["JavaScript", "Node.js", "MongoDB"],
      diagram: {
        nodes: {
          client: ["Client", 0, 0],
          lawyer: ["Lawyer", 0, 2],
          app: ["Express app", 1, 1],
          db: ["MongoDB", 2, 1],
          chat: ["Chat", 2, 0],
          video: ["Video calls", 2, 2]
        },
        links: [
          ["client", "app", "both"],
          ["lawyer", "app", "both"],
          ["app", "chat"],
          ["app", "db", "both"],
          ["app", "video"]
        ]
      },
      footerLink: [
        {
          name: "Code",
          url: "https://github.com/rakeshNaini1552/LEA-judiciary-management-system"
        }
      ]
    }
  ]
};

// Repositories pinned on GitHub, read from public/profile.json (see fetch.js).
// Ones already shown above are left out; with nothing else to show, this hides itself.
const openSource = {
  display: true
};

export {
  intro,
  showOpenToWork,
  newJobs,
  ended,
  moreEducation,
  moreSkills,
  certificateLinks,
  moreCertificates,
  contact,
  bigProjects,
  openSource
};
