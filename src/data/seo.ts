import { education } from "./education";
import { experience } from "./experience";
import { projects } from "./projects";
import { site } from "./site";
import { skillGroups } from "./skills";

export const PUBLIC_SITE_ORIGIN = "https://abeer-portfolio-three.vercel.app";
export const PROFILE_IMAGE_PATH = "/images/abeer-ahmad.jpg";
export const PROFILE_PORTRAIT_PATH = "/images/abeer-ahmad-portrait.jpg";

export const PRIMARY_SEO_KEYWORDS = [
  "Abeer",
  "Abeer Ahmad",
  "Abeer Portfolio",
  "Abeer Developer",
  "Abeer Software Developer",
  "Abeer Web Developer",
  "Abeer Full Stack Developer",
  "Abeer Projects",
  "Abeer Resume",
  "Abeer Skills",
  "Abeer Ahmad Software Developer",
  "Abeer Ahmad Full Stack Dev",
  "Abeer Full Stack Dev",
  "Full-Stack Developer",
  "Abeer Ahmad Rawalpindi",
  "Django Developer Pakistan",
  "Flutter Developer Rawalpindi",
  "ERP and POS Developer",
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
    ogType: "website",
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
      "Learn about Abeer Ahmad, a Full-Stack Software Developer based in Rawalpindi, Pakistan. View Abeer's background, education, resume, and approach to building Django ERP & POS systems and Flutter mobile apps.",
    keywords: [
      "Abeer",
      "Abeer Ahmad",
      "About Abeer Ahmad",
      "Abeer Resume",
      "Abeer Software Developer",
      "Abeer Full Stack Developer",
      "Abeer Ahmad Rawalpindi",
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
      "Full-stack web and mobile development services by Abeer Ahmad in Rawalpindi, Pakistan: custom Django web applications, Retail ERP & POS development, Flutter Android/iOS apps, REST APIs, Stripe payment integration, and ongoing maintenance.",
    keywords: [
      "Abeer Developer",
      "Abeer Web Developer",
      "Abeer Software Developer",
      "Abeer Full Stack Developer",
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
      "Explore Abeer Ahmad's software engineering projects and case studies: Retail ERP Systems, Real-Time POS Systems, On-Demand Services Flutter App, Food Delivery App, and Face Recognition Attendance System.",
    keywords: [
      "Abeer Projects",
      "Abeer Portfolio",
      "Abeer Ahmad Projects",
      "Abeer Software Developer",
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
      "Abeer Ahmad's professional experience as a Software Engineer at Digital Ocean Technologies (Rawalpindi, Pakistan) and technical skills across Python, Django, Flutter, PHP, MySQL, JavaScript, REST APIs, Stripe, ERP & POS systems.",
    keywords: [
      "Abeer Skills",
      "Abeer Resume",
      "Abeer Ahmad Experience",
      "Abeer Software Developer",
      "Digital Ocean Technologies Rawalpindi",
      "Abeer Full Stack Developer",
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
      "Abeer Developer",
      "Abeer Software Developer",
      "Abeer Ahmad Rawalpindi",
      "Abeer Full Stack Developer",
    ],
    ogType: "website",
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
          "Abeer Projects",
          `Abeer Ahmad ${project.name}`,
          "Abeer Software Developer",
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
        width: 600,
        height: 600,
        caption: "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan",
      },
      {
        "@type": "Person",
        "@id": `${baseUrl}/#abeer-ahmad`,
        name: site.name,
        givenName: "Abeer",
        familyName: "Ahmad",
        alternateName: [
          "Abeer",
          "Abeer Developer",
          "Abeer Software Developer",
          "Abeer Web Developer",
          "Abeer Full Stack Developer",
          "Abeer Ahmad Software Developer",
          "Abeer Ahmad Full Stack Dev",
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
        address: {
          "@type": "PostalAddress",
          addressLocality: "Rawalpindi",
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
        knowsAbout: allSkills,
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: "Abeer Ahmad | Full-Stack Software Developer",
        alternateName: "Abeer Portfolio",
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
