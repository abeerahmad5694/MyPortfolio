/**
 * Vercel Serverless Function entrypoint for all `/api/*` routes.
 * Delegates to the shared `apiMiddleware` in `server/api.mjs`.
 */
import { apiMiddleware } from "../server/api.mjs";

export default function handler(req, res) {
  apiMiddleware(req, res, () => {
    res.writeHead(404, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify({ ok: false, error: "Not found." }));
  });
}
