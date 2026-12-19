/**
 * Database layer for the portfolio: admin credentials, settings,
 * and contact-form inquiries.
 * - Uses Node.js built-in `node:sqlite` (`DatabaseSync`) when available
 * - Automatically uses `/tmp/portfolio-data` on Vercel serverless filesystem
 * - Automatically falls back to a JSON file store if `node:sqlite` is unavailable
 *   on older serverless Node runtimes (Node 18/20)
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_ADMIN_PASSWORD, DEFAULT_ADMIN_USERNAME } from "./config.mjs";

const require = createRequire(import.meta.url);

/* ---------------- Masking (simple at-rest obfuscation) ---------------- */
const MARKER = "@#";

export function mask(value) {
  if (value.length < 2) return value + MARKER;
  return value.slice(0, 2) + MARKER + value.slice(2);
}

export function unmask(value) {
  return value.replace(MARKER, "");
}

function getDataDir() {
  let dataDir = path.resolve(process.cwd(), "server", "data");
  try {
    if (process.env.VERCEL) {
      dataDir = path.join(os.tmpdir(), "portfolio-data");
    }
    mkdirSync(dataDir, { recursive: true });
  } catch {
    dataDir = path.join(os.tmpdir(), "portfolio-data");
    mkdirSync(dataDir, { recursive: true });
  }
  return dataDir;
}

const seedUser = () => process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME;
const seedPass = () => process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

let _db = null;
let _useJsonFallback = false;

function getJsonStorePath() {
  return path.join(getDataDir(), "portfolio-store.json");
}

function readJsonStore() {
  const file = getJsonStorePath();
  if (existsSync(file)) {
    try {
      return JSON.parse(readFileSync(file, "utf8"));
    } catch {
      // recreate below
    }
  }
  const initial = {
    admin: {
      username: mask(seedUser()),
      password: mask(seedPass()),
      updated_at: new Date().toISOString(),
    },
    settings: {
      email_enabled: "1",
    },
    inquiries: [],
    nextId: 1,
  };
  try {
    writeFileSync(file, JSON.stringify(initial, null, 2), "utf8");
  } catch {
    // ignore read-only error
  }
  return initial;
}

function writeJsonStore(store) {
  try {
    writeFileSync(getJsonStorePath(), JSON.stringify(store, null, 2), "utf8");
  } catch {
    // ignore
  }
}

function getDb() {
  if (_useJsonFallback) return null;
  if (_db) return _db;

  try {
    const { DatabaseSync } = require("node:sqlite");
    const dataDir = getDataDir();
    const db = new DatabaseSync(path.join(dataDir, "portfolio.db"));
    db.exec("PRAGMA journal_mode = WAL;");

    db.exec(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        whatsapp TEXT,
        project_type TEXT,
        message TEXT NOT NULL,
        email_status TEXT NOT NULL DEFAULT 'pending',
        handled INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS admin_users (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const adminCount = db.prepare("SELECT COUNT(*) AS c FROM admin_users").get();
    if (!adminCount || Number(adminCount.c) === 0) {
      db.prepare("INSERT INTO admin_users (username, password) VALUES (?, ?)").run(
        mask(seedUser()),
        mask(seedPass()),
      );
    }

    const emailSetting = db
      .prepare("SELECT value FROM settings WHERE key = 'email_enabled'")
      .get();
    if (!emailSetting) {
      db.prepare(
        "INSERT INTO settings (key, value) VALUES ('email_enabled', '1')",
      ).run();
    }

    _db = db;
    return _db;
  } catch {
    _useJsonFallback = true;
    return null;
  }
}

/* ---------------- Admin credentials ---------------- */

export function getAdminRecord() {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    return store.admin;
  }
  const row = db
    .prepare("SELECT username, password FROM admin_users WHERE id = 1")
    .get();
  return row ? { username: String(row.username), password: String(row.password) } : null;
}

export function verifyAdminCredentials(username, password) {
  const row = getAdminRecord();
  if (!row) return false;
  return unmask(row.username) === username.trim() && unmask(row.password) === password;
}

export function updateAdminCredentials(username, password) {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    store.admin = {
      username: mask(username.trim()),
      password: mask(password),
      updated_at: new Date().toISOString(),
    };
    writeJsonStore(store);
    return;
  }
  db.prepare(
    "UPDATE admin_users SET username = ?, password = ?, updated_at = datetime('now') WHERE id = 1",
  ).run(mask(username.trim()), mask(password));
}

/* ---------------- Settings ---------------- */

export function getEmailEnabled() {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    return store.settings?.email_enabled === "1";
  }
  const row = db
    .prepare("SELECT value FROM settings WHERE key = 'email_enabled'")
    .get();
  return row?.value === "1";
}

export function setEmailEnabled(enabled) {
  const value = enabled ? "1" : "0";
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    store.settings = { ...store.settings, email_enabled: value };
    writeJsonStore(store);
    return;
  }
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('email_enabled', ?) ON CONFLICT(key) DO UPDATE SET value = ?",
  ).run(value, value);
}

/* ---------------- Inquiries ---------------- */

export function insertInquiry({ name, email, whatsapp, projectType, message }) {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    const id = store.nextId || 1;
    store.nextId = id + 1;
    store.inquiries.unshift({
      id,
      name,
      email,
      whatsapp: whatsapp || null,
      project_type: projectType || null,
      message,
      email_status: "pending",
      handled: 0,
      created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
    });
    writeJsonStore(store);
    return id;
  }
  const stmt = db.prepare(`
    INSERT INTO inquiries (name, email, whatsapp, project_type, message)
    VALUES (?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    name,
    email,
    whatsapp || null,
    projectType || null,
    message,
  );
  return Number(info.lastInsertRowid);
}

export function setEmailStatus(id, status) {
  if (!["sent", "failed", "pending", "disabled"].includes(status)) return false;
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    const item = store.inquiries.find((r) => r.id === Number(id));
    if (!item) return false;
    item.email_status = status;
    writeJsonStore(store);
    return true;
  }
  const info = db
    .prepare("UPDATE inquiries SET email_status = ? WHERE id = ?")
    .run(status, Number(id));
  return Number(info.changes) > 0;
}

export function listInquiries(limit = 200) {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    return store.inquiries.slice(0, Number(limit));
  }
  const rows = db
    .prepare("SELECT * FROM inquiries ORDER BY id DESC LIMIT ?")
    .all(Number(limit));
  return rows.map((r) => ({ ...r }));
}

export function setHandled(id, handled) {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    const item = store.inquiries.find((r) => r.id === Number(id));
    if (!item) return false;
    item.handled = handled ? 1 : 0;
    writeJsonStore(store);
    return true;
  }
  const info = db
    .prepare("UPDATE inquiries SET handled = ? WHERE id = ?")
    .run(handled ? 1 : 0, Number(id));
  return Number(info.changes) > 0;
}

export function deleteInquiry(id) {
  const db = getDb();
  if (!db) {
    const store = readJsonStore();
    const before = store.inquiries.length;
    store.inquiries = store.inquiries.filter((r) => r.id !== Number(id));
    writeJsonStore(store);
    return store.inquiries.length < before;
  }
  const info = db
    .prepare("DELETE FROM inquiries WHERE id = ?")
    .run(Number(id));
  return Number(info.changes) > 0;
}
