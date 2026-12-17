"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const CONFIG_PATH = path.join(ROOT_DIR, "config.json");
const COOKIES_PATH = path.join(ROOT_DIR, "cookies.json");
const ACTIVE_COOKIES_DIR = path.join(DATA_DIR, "active_cookies");
const PANEL_STATE_PATH = path.join(DATA_DIR, "angel_panel_state.json");

const PANEL_PASSWORD = process.env.ANGELA_PANEL_PASS || "Angela60";
const PANEL_PORT = Number(process.env.ANGELA_PANEL_PORT || 8080);

const sessions = new Map();

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function writeJsonAtomic(filePath, obj) {
  ensureDir(path.dirname(filePath));
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

function normalizeCookieArray(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const cleaned = parsed
      .map((c) => {
        if (!c || typeof c !== "object") return null;
        const key = c.key || c.name;
        const value = c.value;
        if (!key || value === undefined) return null;
        return {
          key: String(key),
          value: String(value),
          domain: c.domain || ".facebook.com",
          path: c.path || "/",
          hostOnly: Boolean(c.hostOnly),
          creation: c.creation || new Date().toISOString(),
          lastAccessed: c.lastAccessed || new Date().toISOString()
        };
      })
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : null;
  } catch (_) {
    return null;
  }
}

function createDefaultPanelState() {
  const cfg = readJsonSafe(CONFIG_PATH, {});
  const devs = Array.isArray(cfg.developers) ? cfg.developers.map(String) : [];
  const admins = Array.isArray(cfg.admins) ? cfg.admins.map(String) : [];
  const initialCookies = fs.existsSync(COOKIES_PATH) ? fs.readFileSync(COOKIES_PATH, "utf8") : "";

  const accounts = Array.from({ length: 10 }, (_, i) => ({
    slot: i + 1,
    label: i === 0 ? "ANGEL-01" : `WING-${String(i + 1).padStart(2, "0")}`,
    tag: i === 0 ? "𓆩 ANGELA 𓆪" : "",
    enabled: i === 0 && Boolean(normalizeCookieArray(initialCookies)),
    cookiesJson: i === 0 ? initialCookies : ""
  }));

  return {
    botRunning: true,
    defaultDelaySec: 3,
    accounts,
    developers: devs,
    admins: admins
  };
}

function loadPanelState() {
  const def = createDefaultPanelState();
  const saved = readJsonSafe(PANEL_STATE_PATH, null);
  if (!saved || typeof saved !== "object") {
    writeJsonAtomic(PANEL_STATE_PATH, def);
    return def;
  }

  const mergedAccounts = Array.from({ length: 10 }, (_, i) => {
    const existing = Array.isArray(saved.accounts) ? saved.accounts[i] : null;
    return {
      slot: i + 1,
      label: (existing && existing.label) || def.accounts[i].label,
      tag: (existing && typeof existing.tag === "string") ? existing.tag : def.accounts[i].tag,
      enabled: existing && typeof existing.enabled === "boolean" ? existing.enabled : false,
      cookiesJson: (existing && typeof existing.cookiesJson === "string") ? existing.cookiesJson : ""
    };
  });

  return {
    botRunning: typeof saved.botRunning === "boolean" ? saved.botRunning : true,
    defaultDelaySec: Number.isFinite(Number(saved.defaultDelaySec)) ? Number(saved.defaultDelaySec) : 3,
    accounts: mergedAccounts,
    developers: Array.isArray(saved.developers) ? saved.developers.map(String) : def.developers,
    admins: Array.isArray(saved.admins) ? saved.admins.map(String) : def.admins
  };
}

function getEnabledAccounts(state) {
  return (state.accounts || [])
    .map((acc) => ({
      slot: acc.
