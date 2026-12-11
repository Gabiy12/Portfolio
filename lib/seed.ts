import { projectTemplate, type Portfolio } from "./model";
const rows = [
  [
    "tech",
    "2YCHO TECH",
    "Technology Company",
    "A technology business focused on website development, mobile applications, customized software, and digital infrastructure.",
    "Websites",
  ],
  [
    "payroll",
    "Cervantes Payroll System",
    "Payroll and Employee Management",
    "A payroll solution featuring employee salary monitoring, cash advance management, bonuses, transaction history, and administrative controls.",
    "Business Systems|Web Applications",
  ],
  [
    "pickleball",
    "2YCHO Pickleball Management System",
    "Sports Management",
    "A sports management solution featuring tournament organization, live scoring, court booking, OpenPlay, and business management.",
    "Business Systems",
  ],
  [
    "pos",
    "POS and Inventory Management System",
    "Retail Management",
    "A business system designed for sales transactions, product management, inventory tracking, and reporting.",
    "Business Systems",
  ],
  [
    "hiram",
    "HIRAM PH",
    "Rental Platform",
    "A digital platform concept that connects people who want to rent or borrow items.",
    "Personal Projects",
  ],
  [
    "market",
    "Bantayan Island Online Wet Market",
    "E-Commerce",
    "A marketplace project designed to connect local market vendors and customers.",
    "Web Applications",
  ],
  [
    "bin",
    "IoT Smart Garbage Bin",
    "IoT and Environmental Technology",
    "A smart waste management project featuring waste classification, monitoring, and digital rewards.",
    "IoT",
  ],
  [
    "tourism",
    "Santa Fe Tourism Platform",
    "Tourism Technology",
    "A tourism platform concept featuring destination discovery, reservations, local activities, and rental services.",
    "Websites",
  ],
  [
    "healfund",
    "HealFund Capital",
    "Web Application",
    "A web application project featuring user authentication, account dashboards, and transaction management interfaces.",
    "Web Applications",
  ],
  [
    "fleet",
    "GPS Fleet Monitoring System",
    "Logistics and IoT",
    "A proposed fleet monitoring solution for vehicle location tracking and operational monitoring.",
    "IoT|Business Systems",
  ],
];
const features: Record<string, string[]> = {
  payroll: [
    "Employee salary monitoring",
    "Cash advance management",
    "Bonuses and transaction history",
    "Administrative controls",
  ],
  pickleball: [
    "Tournament organization",
    "Live scoring",
    "Court booking and OpenPlay",
    "Business management",
  ],
  pos: [
    "Sales transactions",
    "Product management",
    "Inventory tracking",
    "Reporting",
  ],
  bin: ["Waste classification", "Monitoring", "Digital rewards"],
  tourism: [
    "Destination discovery",
    "Reservations",
    "Local activities and rental services",
  ],
  healfund: [
    "User authentication",
    "Account dashboards",
    "Transaction management interfaces",
  ],
  fleet: ["Vehicle location tracking", "Operational monitoring"],
};
export const seed: Portfolio = {
  name: "John Gabriel H. Toyco",
  role: "Software Developer & Founder of 2ycho tech",
  location: "Bantayan Island, Cebu, Philippines",
  availability: "Open for freelance projects",
  portrait: "/graduation-portrait.webp",
  resume: "",
  github: "",
  school: "",
  graduation: "",
  education: "Bachelor of Science in Information Technology Graduate",
  seoTitle:
    "John Gabriel H. Toyco | Software Developer in Bantayan Island, Cebu",
  seoDescription:
    "Websites, mobile applications and customized business software by John Gabriel H. Toyco, founder of 2ycho tech in Cebu, Philippines.",
  bio: [
    "I am John Gabriel H. Toyco, an Information Technology graduate, software developer, and technology entrepreneur based in Bantayan Island, Cebu, Philippines.",
    "As the founder and CEO of 2ycho tech, I am passionate about developing practical digital solutions that help businesses and organizations improve their operations.",
    "My interests include web development, mobile applications, customized software systems, automation, and emerging technologies.",
    "I believe technology should be reliable, accessible, and built around the real needs of its users.",
    "My goal is to continuously grow as a developer while creating meaningful solutions for businesses in the Philippines and beyond.",
  ],
  categories: [
    "Websites",
    "Web Applications",
    "Mobile Apps",
    "Business Systems",
    "IoT",
    "Personal Projects",
  ],
  projects: [
    ...rows.map(([slug, title, industry, overview, types]) => ({
      ...projectTemplate,
      slug,
      title,
      industry,
      overview,
      categories: types.split("|"),
      features: features[slug] ?? [],
      website: slug === "tech" ? "https://2yco.tech/" : "",
      cover: slug === "tech" ? "/previews/tech.webp" : "",
    })),
    ...[
      [
        "jmec-trading",
        "JMEC Trading",
        "Trading",
        "https://www.jmectrading.com/",
      ],
      [
        "pcs-enterprises",
        "PCS Enterprises",
        "Business website",
        "https://pcs.enterprises/",
      ],
      [
        "cervantes-freight-forwarding",
        "Cervantes Freight Forwarding",
        "Freight forwarding",
        "https://cervantesfreightforwarding.com/",
      ],
    ].map(([slug, title, industry, website]) => ({
      ...projectTemplate,
      slug,
      title,
      industry,
      website,
      cover: `/previews/${slug}.webp`,
      overview: `Company website for ${title}.`,
      categories: ["Websites"],
    })),
  ],
  services: [
    [
      "Website Development",
      "Company sites, product pages and online storefronts built around your customers.",
    ],
    [
      "Mobile Application Development",
      "Mobile tools for customers and teams working away from a desk.",
    ],
    [
      "Customized Software Development",
      "Software shaped around your organization’s processes and reporting needs.",
    ],
    [
      "POS and Inventory Systems",
      "Connect checkout, stock movements and product records.",
    ],
    [
      "Payroll Management Systems",
      "Keep employee pay, adjustments and salary records together.",
    ],
    [
      "Booking and Reservation Systems",
      "Coordinate availability, reservations and customer requests.",
    ],
    [
      "Business Automation",
      "Reduce repetitive data entry and handoffs between teams.",
    ],
    [
      "IoT Solutions",
      "Connect sensors and devices to practical monitoring tools.",
    ],
    [
      "CCTV Installation",
      "Plan and install camera coverage for business premises.",
    ],
  ].map(([name, description]) => ({ name, description })),
  experience: [
    {
      title: "Founder and CEO",
      organization: "2ycho tech",
      date: "",
      details:
        "Software development, digital business solutions, client project planning, technology implementation and business development.",
    },
    {
      title: "Software Developer",
      organization: "",
      date: "",
      details:
        "Website and mobile application development, customized business systems, database integration and user interface development.",
    },
  ],
  technologies: [
    ["Frontend", "HTML5|CSS3|JavaScript|Tailwind CSS"],
    ["Mobile Development", "Flutter|Dart|Android"],
    ["Database", "Firebase|Firestore|SQLite"],
    ["Development Tools", "Visual Studio Code|Android Studio|Git|GitHub"],
    ["Infrastructure and IoT", "ESP32|Web Hosting|CCTV Systems|GPS Technology"],
  ].map(([group, tools]) => ({ group, tools: tools.split("|") })),
  clients: [],
  certificates: [
    {
      title: "Networking Basics",
      kind: "Cisco Networking Academy · Certificate of Course Completion · May 4, 2025",
      image: "/certificates/networking-basics.webp",
      pdf: "/certificates/networking-basics.pdf",
    },
    {
      title: "Ethical Hacker",
      kind: "Cisco Networking Academy · Certificate of Course Completion · February 10, 2026",
      image: "/certificates/ethical-hacker.webp",
      pdf: "/certificates/ethical-hacker.pdf",
    },
    {
      title: "Introduction to Cybersecurity",
      kind: "Cisco Networking Academy · Certificate of Course Completion · January 13, 2026",
      image: "/certificates/introduction-to-cybersecurity.webp",
      pdf: "/certificates/introduction-to-cybersecurity.pdf",
    },
  ],
  statistics: [],
  socials: [],
};
