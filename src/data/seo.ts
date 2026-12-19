import { education } from "./education";
import { experience } from "./experience";
import { projects } from "./projects";
import { services } from "./services";
import { site } from "./site";
import { skillGroups } from "./skills";

export const PRIMARY_SEO_KEYWORDS = [
  // Primary name + role search queries requested
  "abeer ahmad full stack dev",
  "abeer full stack dev",
  "abeer ahmad",
  "abeer software developer",
  "abeer ahmad software developer",
  "full stack developer",
  "full stack dev",
  "abeer ahmad rawalpindi",
  // Close variations & regional queries
  "abeer ahmad full stack developer",
  "abeer ahmad software engineer",
  "abeer ahmad developer",
  "abeer ahmad portfolio",
  "abeer ahmad pakistan",
  "abeer ahmad islamabad",
  "abeer full stack developer",
  "abeer developer rawalpindi",
  "full stack developer rawalpindi",
  "full stack developer islamabad",
  "full stack developer pakistan",
  "software developer rawalpindi",
  "software engineer rawalpindi",
  // Technology & domain-specific queries from portfolio content
  "abeer ahmad django developer",
  "abeer ahmad flutter developer",
  "django developer rawalpindi",
  "django developer pakistan",
  "flutter developer rawalpindi",
  "flutter developer pakistan",
  "erp and pos developer pakistan",
  "retail erp systems django",
  "pos systems django mysql",
  "custom erp software developer rawalpindi",
  "point of sale software developer pakistan",
  "on demand services app flutter developer",
  "food delivery app laravel flutter developer",
  "stripe payment integration developer",
  "rest api developer python django",
  "esp32 face recognition attendance system",
  "digital ocean technologies rawalpindi abeer ahmad",
  "pmas arid agriculture university abeer ahmad",
] as const;

export interface RouteSeoConfig {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  ogType?: "website" | "profile" | "article";
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  breadcrumbs: { name: string; path: string }[];
}

export const ROUTE_SEO: Record<string, RouteSeoConfig> = {
  "/": {
    path: "/",
    title:
      "Abeer Ahmad | Full-Stack Developer & Software Developer in Rawalpindi (Django, Flutter, ERP & POS)",
    description:
      "Abeer Ahmad is a Full-Stack Developer (Full Stack Dev) and Software Developer in Rawalpindi, Pakistan specializing in Python Django, Flutter mobile apps, Retail ERP & POS systems, REST APIs, MySQL, and Stripe payment integrations.",
    keywords: [...PRIMARY_SEO_KEYWORDS],
    ogType: "website",
    image: "/images/projects/retail-erp-systems.jpg",
    imageAlt:
      "Abeer Ahmad — Full-Stack Developer & Software Developer in Rawalpindi building Django ERP, POS, and Flutter mobile apps",
    breadcrumbs: [{ name: "Abeer Ahmad — Full-Stack Developer", path: "/" }],
  },
  "/about": {
    path: "/about",
    title:
      "About Abeer Ahmad | Full-Stack Developer & Software Engineer in Rawalpindi, Pakistan",
    description:
      "Learn about Abeer Ahmad, a Full-Stack Developer (Full Stack Dev) and Software Developer based in Rawalpindi, Pakistan. Experienced in end-to-end Django ERP & POS systems, Flutter Android/iOS apps, MySQL, and REST APIs.",
    keywords: [
      "abeer ahmad",
      "about abeer ahmad",
      "abeer ahmad rawalpindi",
      "abeer ahmad full stack dev",
      "abeer full stack dev",
      "abeer software developer",
      "abeer ahmad software developer",
      "abeer ahmad biography",
      "abeer ahmad education",
      "pmas arid agriculture university cyber security",
      "full stack developer rawalpindi pakistan",
    ],
    ogType: "profile",
    image: "/images/about-workspace.jpg",
    imageAlt: "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "About Abeer Ahmad", path: "/about" },
    ],
  },
  "/services": {
    path: "/services",
    title:
      "Services | Abeer Ahmad — Full-Stack Developer for Django ERP, POS & Flutter Mobile Apps",
    description:
      "Hire Abeer Ahmad, Full-Stack Developer & Software Developer in Rawalpindi, for custom Django web applications, Retail ERP & POS development, Flutter iOS/Android mobile apps, REST APIs, Stripe payment integration, and ongoing support.",
    keywords: [
      "abeer ahmad services",
      "hire abeer ahmad",
      "abeer ahmad full stack dev",
      "abeer software developer",
      "full stack developer services",
      "full stack dev",
      "custom django web applications",
      "erp and pos development rawalpindi",
      "flutter mobile app developer pakistan",
      "rest api development django",
      "stripe payment integration developer",
    ],
    ogType: "website",
    image: "/images/projects/pos-systems.jpg",
    imageAlt: "Full-Stack Development Services by Abeer Ahmad — Django, Flutter, ERP & POS",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Full-Stack Development Services", path: "/services" },
    ],
  },
  "/projects": {
    path: "/projects",
    title:
      "Projects & Case Studies | Abeer Ahmad — Full-Stack Developer (ERP, POS, Flutter Apps)",
    description:
      "Explore production software projects built by Abeer Ahmad (Full-Stack Developer / Software Developer in Rawalpindi): Retail ERP Systems, Real-Time POS Systems, On-Demand Services Flutter App, Food Delivery App, and Face Recognition Attendance System.",
    keywords: [
      "abeer ahmad projects",
      "abeer ahmad portfolio",
      "abeer ahmad full stack dev",
      "abeer full stack dev",
      "abeer ahmad software developer",
      "retail erp systems django",
      "pos systems django mysql",
      "on demand services app flutter",
      "food delivery app flutter laravel",
      "face recognition attendance system esp32",
    ],
    ogType: "website",
    image: "/images/projects/retail-erp-systems.jpg",
    imageAlt: "Software Engineering Case Studies by Abeer Ahmad",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Projects & Case Studies", path: "/projects" },
    ],
  },
  "/experience": {
    path: "/experience",
    title:
      "Experience & Skills | Abeer Ahmad — Software Engineer & Full-Stack Developer",
    description:
      "Abeer Ahmad's software engineering experience at Digital Ocean Technologies (Rawalpindi, Pakistan) and technical skills across Python, Django, Flutter, PHP, MySQL, JavaScript, REST APIs, Stripe, ERP & POS systems.",
    keywords: [
      "abeer ahmad experience",
      "abeer ahmad software engineer",
      "abeer ahmad digital ocean technologies",
      "abeer ahmad full stack dev",
      "abeer software developer",
      "abeer ahmad rawalpindi",
      "full stack developer skills",
      "django mysql rest api engineer",
    ],
    ogType: "profile",
    image: "/images/laptop-code.jpg",
    imageAlt: "Abeer Ahmad — Software Engineer Experience & Technical Skills",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Experience & Skills", path: "/experience" },
    ],
  },
  "/contact": {
    path: "/contact",
    title:
      "Contact Abeer Ahmad | Hire Full-Stack Developer & Software Developer in Rawalpindi",
    description:
      "Contact Abeer Ahmad — Full-Stack Developer & Software Developer in Rawalpindi, Pakistan (+92 336 7804302, abeermkawan@gmail.com) for custom Django ERP & POS systems, Flutter mobile apps, REST APIs, or ongoing software support.",
    keywords: [
      "contact abeer ahmad",
      "hire abeer ahmad",
      "abeer ahmad email",
      "abeer ahmad phone number",
      "abeer ahmad rawalpindi",
      "abeer ahmad full stack dev",
      "abeer software developer",
      "hire full stack developer rawalpindi",
    ],
    ogType: "website",
    image: "/images/projects/retail-erp-systems.jpg",
    imageAlt: "Contact Abeer Ahmad — Full-Stack Developer in Rawalpindi, Pakistan",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Contact", path: "/contact" },
    ],
  },
};

export function getRouteSeo(pathname: string): RouteSeoConfig {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname || "/";

  if (ROUTE_SEO[cleanPath]) {
    return ROUTE_SEO[cleanPath];
  }

  if (cleanPath.startsWith("/projects/")) {
    const slug = cleanPath.replace("/projects/", "");
    const project = projects.find((p) => p.slug === slug);
    if (project) {
      return {
        path: cleanPath,
        title: `${project.name} (${project.category}) | Case Study by Abeer Ahmad — Full-Stack Developer`,
        description: `${project.name} built by Abeer Ahmad, Full-Stack Developer in Rawalpindi: ${project.summary} Technologies: ${project.tech.join(", ")}.`,
        keywords: [
          project.name.toLowerCase(),
          `abeer ahmad ${project.name.toLowerCase()}`,
          "abeer ahmad full stack dev",
          "abeer full stack dev",
          "abeer ahmad software developer",
          "abeer ahmad rawalpindi",
          ...project.tech.map((t) => `${t.toLowerCase()} developer`),
        ],
        ogType: "article",
        image: project.image ?? "/images/projects/retail-erp-systems.jpg",
        imageAlt: project.imageAlt ?? `${project.name} by Abeer Ahmad`,
        breadcrumbs: [
          { name: "Abeer Ahmad", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.name, path: cleanPath },
        ],
      };
    }
  }

  if (cleanPath === "/admin") {
    return {
      path: "/admin",
      title: "Admin | Abeer Ahmad",
      description: "Admin dashboard for Abeer Ahmad portfolio.",
      keywords: [],
      noindex: true,
      breadcrumbs: [
        { name: "Abeer Ahmad", path: "/" },
        { name: "Admin", path: "/admin" },
      ],
    };
  }

  return {
    ...ROUTE_SEO["/"],
    path: cleanPath,
  };
}

export function buildStructuredDataGraph(origin: string, pathname: string) {
  const baseUrl = origin.replace(/\/$/, "");
  const routeSeo = getRouteSeo(pathname);
  const currentUrl = `${baseUrl}${routeSeo.path === "/" ? "" : routeSeo.path}`;
  const allSkills = skillGroups.flatMap((g) => g.items);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${baseUrl}/#abeer-ahmad`,
        name: site.name,
        givenName: "Abeer",
        familyName: "Ahmad",
        alternateName: [
          "Abeer",
          "Abeer Ahmad Full Stack Dev",
          "Abeer Full Stack Dev",
          "Abeer Ahmad Full-Stack Developer",
          "Abeer Software Developer",
          "Abeer Ahmad Software Developer",
          "Abeer Ahmad Software Engineer",
          "Abeer Ahmad Rawalpindi",
        ],
        jobTitle: [
          "Full-Stack Developer",
          "Full Stack Dev",
          "Software Developer",
          "Software Engineer",
          "Django & Flutter Developer",
        ],
        description:
          "Abeer Ahmad is a Full-Stack Developer (Full Stack Dev) and Software Developer based in Rawalpindi, Pakistan specializing in Python Django, Flutter mobile apps, Retail ERP & POS systems, REST APIs, MySQL, and Stripe payment integrations.",
        url: baseUrl,
        image: `${baseUrl}/images/projects/retail-erp-systems.jpg`,
        email: `mailto:${site.email}`,
        telephone: "+923367804302",
        nationality: {
          "@type": "Country",
          name: "Pakistan",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Rawalpindi",
          addressRegion: "Punjab",
          addressCountry: "PK",
        },
        homeLocation: {
          "@type": "Place",
          name: "Rawalpindi, Pakistan",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Rawalpindi",
            addressRegion: "Punjab",
            addressCountry: "PK",
          },
        },
        worksFor: experience.map((exp) => ({
          "@type": "Organization",
          name: exp.company,
          location: exp.location,
        })),
        alumniOf: education.map((edu) => ({
          "@type": "EducationalOrganization",
          name: edu.institution,
          address: edu.location,
        })),
        sameAs: [site.github, site.linkedin],
        knowsAbout: [
          ...allSkills,
          "Full-Stack Web Development",
          "Full Stack Dev",
          "Software Development",
          "Retail ERP Systems",
          "Point of Sale (POS) Systems",
          "Flutter Android & iOS Development",
          "Django MTV Architecture",
          "Laravel",
          "CodeIgniter",
          "Computer Vision & IoT Attendance Systems",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Abeer Ahmad — Full-Stack Developer & Software Developer",
        alternateName: [
          "Abeer Ahmad Portfolio",
          "Abeer Full Stack Dev",
          "Abeer Ahmad Software Developer Rawalpindi",
        ],
        description: routeSeo.description,
        inLanguage: "en",
        publisher: {
          "@id": `${baseUrl}/#abeer-ahmad`,
        },
      },
      {
        "@type": "ProfilePage",
        "@id": `${currentUrl}#profilepage`,
        url: currentUrl,
        name: routeSeo.title,
        description: routeSeo.description,
        isPartOf: {
          "@id": `${baseUrl}/#website`,
        },
        about: {
          "@id": `${baseUrl}/#abeer-ahmad`,
        },
        mainEntity: {
          "@id": `${baseUrl}/#abeer-ahmad`,
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${baseUrl}/#professional-service`,
        name: "Abeer Ahmad — Full-Stack Developer & Software Development Services",
        url: `${baseUrl}/services`,
        image: `${baseUrl}/images/projects/retail-erp-systems.jpg`,
        telephone: "+923367804302",
        email: site.email,
        priceRange: "$$",
        founder: {
          "@id": `${baseUrl}/#abeer-ahmad`,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Rawalpindi",
          addressRegion: "Punjab",
          addressCountry: "PK",
        },
        areaServed: [
          { "@type": "City", name: "Rawalpindi" },
          { "@type": "City", name: "Islamabad" },
          { "@type": "Country", name: "Pakistan" },
          { "@type": "Place", name: "Worldwide" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Full-Stack Software Development Services",
          itemListElement: services.map((service, idx) => ({
            "@type": "Offer",
            position: idx + 1,
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.description,
              provider: {
                "@id": `${baseUrl}/#abeer-ahmad`,
              },
            },
          })),
        },
      },
      {
        "@type": "ItemList",
        "@id": `${baseUrl}/#projects-list`,
        name: "Software Engineering Projects by Abeer Ahmad",
        itemListElement: projects.map((project, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${baseUrl}/projects/${project.slug}`,
          item: {
            "@type": "SoftwareApplication",
            name: project.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: project.category.includes("Mobile")
              ? "Android, iOS"
              : "Web, Cross-Platform",
            description: project.summary,
            author: {
              "@id": `${baseUrl}/#abeer-ahmad`,
            },
            keywords: project.tech.join(", "),
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${currentUrl}#breadcrumbs`,
        itemListElement: routeSeo.breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: `${baseUrl}${crumb.path === "/" ? "" : crumb.path}`,
        })),
      },
    ],
  };
}
