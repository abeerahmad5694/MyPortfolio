import { education } from "./education";
import { experience } from "./experience";
import { projects } from "./projects";
import { services } from "./services";
import { site } from "./site";
import { skillGroups } from "./skills";

export const PUBLIC_SITE_ORIGIN = "https://abeer-portfolio-three.vercel.app";
export const PROFILE_IMAGE_PATH = "/images/abeer-ahmad.jpg";
export const PROFILE_PORTRAIT_PATH = "/images/abeer-ahmad-portrait.jpg";

export const PRIMARY_SEO_KEYWORDS = [
  "Abeer Ahmad",
  "Abeer Ahmad Software Developer",
  "Abeer Ahmad Full Stack Dev",
  "Abeer Full Stack Dev",
  "Abeer Software Developer",
  "Full-Stack Developer",
  "Full Stack Dev",
  "Abeer Ahmad Rawalpindi",
  "Abeer Ahmad Full-Stack Developer",
  "Abeer Ahmad Software Engineer",
  "Django Developer Pakistan",
  "Flutter Developer Rawalpindi",
  "Retail ERP Systems Django",
  "POS Systems Django MySQL",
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
      "Abeer Ahmad | Full-Stack Software Developer — Django, Flutter, ERP & POS",
    description:
      "Abeer Ahmad is a Full-Stack Software Developer in Rawalpindi, Pakistan specializing in Python Django, Flutter mobile apps, Retail ERP & POS systems, REST APIs, MySQL, and Stripe payment integrations.",
    keywords: [...PRIMARY_SEO_KEYWORDS],
    ogType: "profile",
    image: PROFILE_IMAGE_PATH,
    imageAlt:
      "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
    breadcrumbs: [{ name: "Abeer Ahmad", path: "/" }],
  },
  "/about": {
    path: "/about",
    title:
      "About Abeer Ahmad | Full-Stack Software Developer in Rawalpindi, Pakistan",
    description:
      "Learn about Abeer Ahmad, a Full-Stack Software Developer based in Rawalpindi, Pakistan. Experienced in end-to-end Django ERP & POS systems, Flutter Android/iOS apps, MySQL, and REST APIs.",
    keywords: [
      "Abeer Ahmad",
      "About Abeer Ahmad",
      "Abeer Ahmad Software Developer",
      "Abeer Ahmad Full Stack Dev",
      "Abeer Ahmad Rawalpindi",
      "PMAS Arid Agriculture University",
    ],
    ogType: "profile",
    image: PROFILE_IMAGE_PATH,
    imageAlt: "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "About", path: "/about" },
    ],
  },
  "/services": {
    path: "/services",
    title:
      "Services | Abeer Ahmad — Full-Stack Software Developer (Django, Flutter, ERP & POS)",
    description:
      "Hire Abeer Ahmad, Full-Stack Software Developer in Rawalpindi, for custom Django web applications, Retail ERP & POS development, Flutter iOS/Android mobile apps, REST APIs, Stripe payment integration, and ongoing support.",
    keywords: [
      "Abeer Ahmad Services",
      "Hire Abeer Ahmad",
      "Abeer Ahmad Software Developer",
      "Abeer Ahmad Full Stack Dev",
      "Custom Django Web Applications",
      "ERP and POS Development",
      "Flutter Mobile App Developer",
    ],
    ogType: "website",
    image: PROFILE_IMAGE_PATH,
    imageAlt: "Full-Stack Development Services by Abeer Ahmad — Django, Flutter, ERP & POS",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Services", path: "/services" },
    ],
  },
  "/projects": {
    path: "/projects",
    title:
      "Projects & Case Studies | Abeer Ahmad — Full-Stack Software Developer",
    description:
      "Explore production software projects built by Abeer Ahmad (Full-Stack Software Developer in Rawalpindi): Retail ERP Systems, Real-Time POS Systems, On-Demand Services Flutter App, Food Delivery App, and Face Recognition Attendance System.",
    keywords: [
      "Abeer Ahmad Projects",
      "Abeer Ahmad Portfolio",
      "Abeer Ahmad Software Developer",
      "Retail ERP Systems Django",
      "POS Systems Django MySQL",
      "On-Demand Services App Flutter",
      "Food Delivery App Flutter Laravel",
    ],
    ogType: "website",
    image: PROFILE_IMAGE_PATH,
    imageAlt: "Software Engineering Case Studies by Abeer Ahmad",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Projects", path: "/projects" },
    ],
  },
  "/experience": {
    path: "/experience",
    title:
      "Experience & Skills | Abeer Ahmad — Full-Stack Software Developer",
    description:
      "Abeer Ahmad's software engineering experience at Digital Ocean Technologies (Rawalpindi, Pakistan) and technical skills across Python, Django, Flutter, PHP, MySQL, JavaScript, REST APIs, Stripe, ERP & POS systems.",
    keywords: [
      "Abeer Ahmad Experience",
      "Abeer Ahmad Software Engineer",
      "Digital Ocean Technologies Rawalpindi",
      "Abeer Ahmad Software Developer",
      "Abeer Ahmad Full Stack Dev",
    ],
    ogType: "profile",
    image: PROFILE_IMAGE_PATH,
    imageAlt: "Abeer Ahmad — Software Engineer Experience & Technical Skills",
    breadcrumbs: [
      { name: "Abeer Ahmad", path: "/" },
      { name: "Experience", path: "/experience" },
    ],
  },
  "/contact": {
    path: "/contact",
    title:
      "Contact Abeer Ahmad | Full-Stack Software Developer in Rawalpindi",
    description:
      "Contact Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan (+92 336 7804302, abeermkawan@gmail.com) for custom Django ERP & POS systems, Flutter mobile apps, REST APIs, or ongoing software support.",
    keywords: [
      "Contact Abeer Ahmad",
      "Hire Abeer Ahmad",
      "Abeer Ahmad Rawalpindi",
      "Abeer Ahmad Software Developer",
      "Abeer Ahmad Full Stack Dev",
    ],
    ogType: "profile",
    image: PROFILE_IMAGE_PATH,
    imageAlt: "Contact Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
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
        title: `${project.name} (${project.category}) | Abeer Ahmad — Full-Stack Software Developer`,
        description: `${project.name} built by Abeer Ahmad, Full-Stack Software Developer in Rawalpindi: ${project.summary} Technologies: ${project.tech.join(", ")}.`,
        keywords: [
          project.name,
          `Abeer Ahmad ${project.name}`,
          "Abeer Ahmad Software Developer",
          "Abeer Ahmad Full Stack Dev",
          ...project.tech,
        ],
        ogType: "article",
        image: project.image ?? PROFILE_IMAGE_PATH,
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

export function buildStructuredDataGraph(pathname: string) {
  const baseUrl = PUBLIC_SITE_ORIGIN;
  const routeSeo = getRouteSeo(pathname);
  const currentUrl = `${baseUrl}${routeSeo.path === "/" ? "/" : routeSeo.path}`;
  const profileImgUrl = `${baseUrl}${PROFILE_IMAGE_PATH}`;
  const portraitImgUrl = `${baseUrl}${PROFILE_PORTRAIT_PATH}`;
  const allSkills = skillGroups.flatMap((g) => g.items);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageObject",
        "@id": `${baseUrl}/#primaryimage`,
        inLanguage: "en",
        url: profileImgUrl,
        contentUrl: profileImgUrl,
        width: 800,
        height: 800,
        caption: "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
      },
      {
        "@type": "Person",
        "@id": `${baseUrl}/#abeer-ahmad`,
        name: site.name,
        givenName: "Abeer",
        familyName: "Ahmad",
        alternateName: [
          "Abeer Ahmad Software Developer",
          "Abeer Ahmad Full Stack Dev",
          "Abeer Full Stack Dev",
          "Abeer Software Developer",
        ],
        jobTitle: "Full-Stack Software Developer",
        description:
          "Abeer Ahmad is a Full-Stack Software Developer based in Rawalpindi, Pakistan specializing in Python Django, Flutter mobile apps, Retail ERP & POS systems, REST APIs, MySQL, and Stripe payment integrations.",
        url: `${baseUrl}/`,
        image: [
          {
            "@id": `${baseUrl}/#primaryimage`,
          },
          {
            "@type": "ImageObject",
            url: portraitImgUrl,
            contentUrl: portraitImgUrl,
            width: 408,
            height: 488,
            caption: "Abeer Ahmad — Full-Stack Software Developer",
          },
        ],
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
          "Full-Stack Software Development",
          "Retail ERP Systems",
          "Point of Sale (POS) Systems",
          "Flutter Android & iOS Development",
          "Django MTV Architecture",
          "Laravel",
          "CodeIgniter",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: "Abeer Ahmad | Full-Stack Software Developer",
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
        primaryImageOfPage: {
          "@id": `${baseUrl}/#primaryimage`,
        },
        thumbnailUrl: profileImgUrl,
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
        name: "Abeer Ahmad — Full-Stack Software Development Services",
        url: `${baseUrl}/services`,
        image: profileImgUrl,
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
        "@type": "BreadcrumbList",
        "@id": `${currentUrl}#breadcrumbs`,
        itemListElement: routeSeo.breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: `${baseUrl}${crumb.path === "/" ? "/" : crumb.path}`,
        })),
      },
    ],
  };
}
