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

// Company logos, by the name the résumé uses. A company without one gets its initial.
const companyLogos = {
  McKesson: require("./assets/logos/mckesson.png"),
  Walmart: require("./assets/logos/walmart.svg").default,
  Cognizant: require("./assets/logos/cognizant.svg").default,
  "Bon Secours Mercy Health": require("./assets/logos/bon-secours.jpg"),
  "Bank of Montreal": require("./assets/logos/bmo.jpg"),
  AstraZeneca: require("./assets/logos/astrazeneca.jpg")
};

// Logos that are a name rather than a symbol get a wider space
const wideLogos = ["Cognizant"];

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
  text: "About a role, a project, or just to say hello.",
  linkedin: "https://www.linkedin.com/in/rakeshn591/" // empty hides the link
};

/* Projects
   span:    how many of the grid's 12 columns the tile takes; keep each row at 12
   diagram: how the project works. A node is [label, column, row, what it does,
            technology], on a grid counted from 0; the last two show on click.
            Links are [from, to], plus "both" when traffic runs both ways */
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
          web: [
            "Web app",
            0,
            1,
            "Where I see matches, edit drafts and track applications on a board.",
            "React, TypeScript"
          ],
          api: [
            "FastAPI",
            1,
            1,
            "Serves the web app, handles sign-in and answers questions about my search.",
            "FastAPI, SQLAlchemy"
          ],
          db: [
            "PostgreSQL",
            2,
            0,
            "Stores jobs, scores, applications and an audit log of what the system did.",
            "PostgreSQL, pgvector"
          ],
          worker: [
            "Worker",
            3,
            1,
            "Does the slow work: collecting jobs, scoring them, drafting documents and sending email.",
            "Celery"
          ],
          jobs: [
            "Job sources",
            4,
            0,
            "Official hiring-system APIs such as Greenhouse and Lever, plus job feeds and aggregators.",
            "Rate-limited HTTP"
          ],
          redis: [
            "Redis",
            2,
            2,
            "Queues tasks for the worker, and handles caching and rate limits.",
            "Redis"
          ],
          ai: [
            "AI models",
            4,
            2,
            "Writes drafts and explains scores. Without any AI key, the platform falls back to plain rules.",
            "Ollama, OpenRouter, Gemini, Claude, OpenAI"
          ],
          clock: [
            "Scheduler",
            1,
            2,
            "Starts the daily job sweep and the checks in between.",
            "Celery beat"
          ]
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
          web: [
            "React app",
            0,
            1,
            "Sign up, browse products, place orders and see recommendations.",
            "React, Nginx"
          ],
          gate: [
            "Gateway",
            1,
            1,
            "The single way in: checks the sign-in token and routes each request.",
            "Spring Cloud Gateway, JWT"
          ],
          users: [
            "Users",
            1,
            0,
            "Registration, sign-in and user records.",
            "Spring Boot, PostgreSQL"
          ],
          orders: [
            "Orders",
            2,
            1,
            "Creates orders, publishes them to Kafka and updates their status from the replies.",
            "Spring Boot, Feign, Resilience4j"
          ],
          products: [
            "Products",
            2,
            0,
            "The product catalog that orders are priced from.",
            "Spring Boot, PostgreSQL"
          ],
          ai: [
            "AI service",
            2,
            2,
            "Recommends products without holding up the order, and offers plain-language search.",
            "FastAPI, LangChain, Llama 3.3"
          ],
          kafka: [
            "Kafka",
            3,
            1,
            "Carries order events between services, so no central coordinator is needed.",
            "Kafka"
          ],
          stock: [
            "Inventory",
            4,
            1,
            "Checks stock for each order and replies with confirmed or rejected.",
            "Spring Boot, PostgreSQL"
          ]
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
          web: [
            "React app",
            0,
            1,
            "Type a review and choose which model reads it.",
            "React, Vite"
          ],
          api: [
            "FastAPI",
            1,
            1,
            "One endpoint for each model, returning the verdict with a confidence score.",
            "FastAPI, Pydantic"
          ],
          bert: [
            "DistilBERT",
            2,
            0,
            "A pretrained transformer that reads words in context. About 91% accurate.",
            "Hugging Face Transformers"
          ],
          bayes: [
            "Naive Bayes",
            2,
            2,
            "A small, fast model I trained on 1,000 labeled reviews. About 74% accurate.",
            "scikit-learn"
          ],
          out: [
            "Verdict",
            3,
            1,
            "Positive or negative, and how sure the model is.",
            "JSON"
          ]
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
          web: [
            "React app",
            0,
            1,
            "Drop in a picture and pick a model.",
            "React, Vite"
          ],
          api: [
            "FastAPI",
            1,
            1,
            "Takes the image and sends it to the chosen model.",
            "FastAPI, PyTorch"
          ],
          blip: [
            "BLIP",
            2.5,
            0,
            "The pretrained model behind the live demo.",
            "BLIP by Salesforce"
          ],
          cnn: [
            "ResNet50",
            2,
            2,
            "Turns the picture into 2,048 numbers that describe it.",
            "ResNet50, frozen"
          ],
          lstm: [
            "LSTM",
            3,
            2,
            "My own decoder that writes the caption word by word. It runs locally, not in the live demo.",
            "PyTorch, Flickr8k"
          ],
          out: [
            "Caption",
            4,
            1,
            "One sentence describing the picture.",
            "Plain text"
          ]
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
          portal: [
            "Portal",
            0,
            1,
            "The web front end that calls the other services.",
            "Spring Boot, Feign"
          ],
          supply: [
            "Supply",
            1,
            0,
            "Works out how much of each medicine goes to pharmacies, based on demand.",
            "Spring Boot"
          ],
          visits: [
            "Schedules",
            1,
            2,
            "Plans when medical representatives visit doctors.",
            "Spring Boot"
          ],
          stock: [
            "Stock",
            2,
            1,
            "Keeps the medicine stock counts and updates them.",
            "Spring Boot, H2"
          ],
          auth: [
            "Sign-in",
            3,
            1,
            "Issues sign-in tokens. Every other service checks them here.",
            "Spring Security, JWT"
          ]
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
        "A web app where clients choose a lawyer and both keep track of the case in one place.",
      uses: ["JavaScript", "Node.js", "MongoDB"],
      diagram: {
        nodes: {
          client: [
            "Client",
            0,
            0,
            "Registers, picks a lawyer and files the case details.",
            "EJS pages"
          ],
          lawyer: [
            "Lawyer",
            0,
            2,
            "Sees assigned cases on a dashboard.",
            "EJS pages"
          ],
          app: [
            "Express app",
            1,
            1,
            "Handles both sides of the site and their pages.",
            "Node.js, Express"
          ],
          auth: [
            "Sign-in",
            2,
            0,
            "Email and password sign-in, with passwords stored hashed.",
            "Passport, bcrypt"
          ],
          db: [
            "MongoDB",
            2,
            2,
            "Stores clients, lawyers and cases.",
            "Mongoose"
          ]
        },
        links: [
          ["client", "app", "both"],
          ["lawyer", "app", "both"],
          ["app", "auth"],
          ["app", "db", "both"]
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
  companyLogos,
  wideLogos,
  bigProjects,
  openSource
};
