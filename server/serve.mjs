/**
 * Standalone production server:
 *   node server/serve.mjs
 * Serves the built site (dist/) + the SQLite-backed API on one port,
 * with route-aware SSR meta/canonical/OpenGraph injection for SEO crawlers,
 * dynamic domain rewriting for sitemap.xml & robots.txt, Gzip compression,
 * and immutable asset caching.
 * Run `npm run build` first.
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { apiMiddleware } from "./api.mjs";

const distDir = path.resolve(process.cwd(), "dist");
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const compressibleExts = new Set([
  ".html",
  ".js",
  ".css",
  ".svg",
  ".json",
  ".webmanifest",
  ".xml",
  ".txt",
]);

const ROUTE_META = {
  "/": {
    title:
      "Abeer Ahmad | Full-Stack Developer & Software Developer in Rawalpindi (Django, Flutter, ERP & POS)",
    description:
      "Abeer Ahmad is a Full-Stack Developer (Full Stack Dev) and Software Developer in Rawalpindi, Pakistan specializing in Python Django, Flutter mobile apps, Retail ERP & POS systems, REST APIs, MySQL, and Stripe payment integrations.",
    image: "/images/projects/retail-erp-systems.jpg",
  },
  "/about": {
    title:
      "About Abeer Ahmad | Full-Stack Developer & Software Engineer in Rawalpindi, Pakistan",
    description:
      "Learn about Abeer Ahmad, a Full-Stack Developer (Full Stack Dev) and Software Developer based in Rawalpindi, Pakistan. Experienced in end-to-end Django ERP & POS systems, Flutter Android/iOS apps, MySQL, and REST APIs.",
    image: "/images/about-workspace.jpg",
  },
  "/services": {
    title:
      "Services | Abeer Ahmad — Full-Stack Developer for Django ERP, POS & Flutter Mobile Apps",
    description:
      "Hire Abeer Ahmad, Full-Stack Developer & Software Developer in Rawalpindi, for custom Django web applications, Retail ERP & POS development, Flutter iOS/Android mobile apps, REST APIs, Stripe payment integration, and ongoing support.",
    image: "/images/projects/pos-systems.jpg",
  },
  "/projects": {
    title:
      "Projects & Case Studies | Abeer Ahmad — Full-Stack Developer (ERP, POS, Flutter Apps)",
    description:
      "Explore production software projects built by Abeer Ahmad (Full-Stack Developer / Software Developer in Rawalpindi): Retail ERP Systems, Real-Time POS Systems, On-Demand Services Flutter App, Food Delivery App, and Face Recognition Attendance System.",
    image: "/images/projects/retail-erp-systems.jpg",
  },
  "/projects/retail-erp-systems": {
    title:
      "Retail ERP Systems (ERP · Django) | Case Study by Abeer Ahmad — Full-Stack Developer",
    description:
      "Retail ERP Systems built by Abeer Ahmad, Full-Stack Developer in Rawalpindi: Django-based ERP systems for retail businesses — marts, electronics stores, and automobile showrooms — covering inventory, sales, and accounting.",
    image: "/images/projects/retail-erp-systems.jpg",
  },
  "/projects/pos-systems": {
    title:
      "POS Systems (POS · Django) | Case Study by Abeer Ahmad — Full-Stack Developer",
    description:
      "POS Systems built by Abeer Ahmad, Full-Stack Developer in Rawalpindi: Point-of-sale systems for retail clients with real-time stock syncing and reporting that keeps inventory honest.",
    image: "/images/projects/pos-systems.jpg",
  },
  "/projects/on-demand-services-app": {
    title:
      "On-Demand Services App (Mobile · Flutter) | Case Study by Abeer Ahmad — Full-Stack Developer",
    description:
      "On-Demand Services App built by Abeer Ahmad, Full-Stack Developer in Rawalpindi: CodeIgniter backend, Flutter app, Stripe subscriptions — delivered end-to-end and published on Google Play and App Store.",
    image: "/images/projects/on-demand-services-app.jpg",
  },
  "/projects/food-delivery-app": {
    title:
      "Food Delivery App (Mobile · Flutter) | Case Study by Abeer Ahmad — Full-Stack Developer",
    description:
      "Food Delivery App built by Abeer Ahmad, Full-Stack Developer in Rawalpindi: A full-stack food delivery application on Laravel and Flutter, with maps-based order tracking and real-time push updates.",
    image: "/images/projects/food-delivery-app.jpg",
  },
  "/projects/face-recognition-attendance": {
    title:
      "Face Recognition Attendance System (IoT · Computer Vision) | Case Study by Abeer Ahmad",
    description:
      "Face Recognition Attendance System built by Abeer Ahmad: IP camera capture and a custom ESP32 attendance device with voice feedback.",
    image: "/images/projects/face-recognition-attendance.jpg",
  },
  "/experience": {
    title:
      "Experience & Skills | Abeer Ahmad — Software Engineer & Full-Stack Developer",
    description:
      "Abeer Ahmad's software engineering experience at Digital Ocean Technologies (Rawalpindi, Pakistan) and technical skills across Python, Django, Flutter, PHP, MySQL, JavaScript, REST APIs, Stripe, ERP & POS systems.",
    image: "/images/laptop-code.jpg",
  },
  "/contact": {
    title:
      "Contact Abeer Ahmad | Hire Full-Stack Developer & Software Developer in Rawalpindi",
    description:
      "Contact Abeer Ahmad — Full-Stack Developer & Software Developer in Rawalpindi, Pakistan (+92 336 7804302, abeermkawan@gmail.com) for custom Django ERP & POS systems, Flutter mobile apps, REST APIs, or ongoing software support.",
    image: "/images/projects/retail-erp-systems.jpg",
  },
  "/admin": {
    title: "Admin | Abeer Ahmad",
    description: "Admin dashboard for Abeer Ahmad portfolio.",
    image: "/images/projects/retail-erp-systems.jpg",
    noindex: true,
  },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getRequestOrigin(req) {
  const proto = String(
    req.headers["x-forwarded-proto"] || "https",
  ).split(",")[0].trim();
  const reqHost = String(
    req.headers["x-forwarded-host"] ||
      req.headers.host ||
      "abeer-portfolio-three.vercel.app",
  ).split(",")[0].trim();
  return `${proto}://${reqHost}`;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function sendBuffer(req, res, buffer, type, cacheControl, status = 200) {
  const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
  if (buffer.length > 1024 && acceptEncoding.includes("gzip")) {
    const compressed = gzipSync(buffer);
    res.writeHead(status, {
      "Content-Type": type,
      "Content-Encoding": "gzip",
      Vary: "Accept-Encoding",
      "Cache-Control": cacheControl,
    });
    res.end(compressed);
    return;
  }

  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": cacheControl,
  });
  res.end(buffer);
}

function sendFile(req, res, filePath, isHashedAsset = false) {
  const ext = path.extname(filePath).toLowerCase();
  const type = mimeTypes[ext] ?? "application/octet-stream";
  const cacheControl = isHashedAsset
    ? "public, max-age=31536000, immutable"
    : ext === ".html"
      ? "no-cache"
      : "public, max-age=86400";

  let raw = readFileSync(filePath);

  if (path.basename(filePath) === "sitemap.xml") {
    const origin = getRequestOrigin(req);
    const updatedXml = raw
      .toString("utf-8")
      .replace(/https:\/\/abeerahmad\.com/g, origin);
    raw = Buffer.from(updatedXml, "utf-8");
  } else if (path.basename(filePath) === "robots.txt") {
    const origin = getRequestOrigin(req);
    const updatedRobots = raw
      .toString("utf-8")
      .replace(/Sitemap:\s*\/sitemap\.xml/g, `Sitemap: ${origin}/sitemap.xml`);
    raw = Buffer.from(updatedRobots, "utf-8");
  }

  const acceptEncoding = String(req.headers["accept-encoding"] ?? "");
  if (
    compressibleExts.has(ext) &&
    raw.length > 1024 &&
    acceptEncoding.includes("gzip")
  ) {
    const compressed = gzipSync(raw);
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Encoding": "gzip",
      Vary: "Accept-Encoding",
      "Cache-Control": cacheControl,
    });
    res.end(compressed);
    return;
  }

  res.writeHead(200, {
    "Content-Type": type,
    "Cache-Control": cacheControl,
  });
  res.end(raw);
}

function sendSeoIndexHtml(req, res, indexPath, pathname) {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname || "/";
  const isKnownRoute = Boolean(ROUTE_META[cleanPath]);
  const meta = ROUTE_META[cleanPath] ?? ROUTE_META["/"];
  const origin = getRequestOrigin(req);
  const canonicalUrl = `${origin}${cleanPath === "/" ? "/" : cleanPath}`;
  const imageUrl = `${origin}${meta.image}`;
  const robotsContent =
    meta.noindex || !isKnownRoute
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  let html = readFileSync(indexPath, "utf-8");
  html = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${robotsContent}" />`,
    )
    .replace(
      /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/>/,
      `<meta name="googlebot" content="${robotsContent}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    );

  const status = isKnownRoute ? 200 : 404;
  sendBuffer(
    req,
    res,
    Buffer.from(html, "utf-8"),
    "text/html; charset=utf-8",
    "no-cache",
    status,
  );
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");

  if (url.pathname.startsWith("/api/")) {
    apiMiddleware(req, res, () =>
      sendJson(res, 404, { ok: false, error: "Not found." }),
    );
    return;
  }

  // Static files (excluding root `/` which should go through SEO HTML injection)
  if (url.pathname !== "/") {
    const requested = path.normalize(path.join(distDir, url.pathname));
    if (
      requested.startsWith(distDir) &&
      existsSync(requested) &&
      statSync(requested).isFile()
    ) {
      const isHashedAsset = url.pathname.startsWith("/assets/");
      sendFile(req, res, requested, isHashedAsset);
      return;
    }
  }

  // Route-aware SEO HTML response
  const indexPath = path.join(distDir, "index.html");
  if (existsSync(indexPath)) {
    sendSeoIndexHtml(req, res, indexPath, url.pathname);
  } else {
    res.writeHead(503, { "Content-Type": "text/plain" });
    res.end("Site not built yet — run: npm run build");
  }
});

server.listen(port, host, () => {
  console.log(`Portfolio server running at http://localhost:${port}`);
});
