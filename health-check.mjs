#!/usr/bin/env node
/**
 * Zero-dependency health check script for Coding Minang Status Dashboard.
 * Usage:
 *   node health-check.mjs           # dry run (prints report)
 *   node health-check.mjs --write   # updates status.json in place
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const statusPath = path.join(__dirname, "status.json");
const shouldWrite = process.argv.includes("--write");

const TARGETS = [
  { id: "portal", layer: "frontend", url: "https://www.gadgetkinipadang.web.id/", timeoutMs: 12000 },
  { id: "ai-pollinations", layer: "api", url: "https://text.pollinations.ai/", timeoutMs: 12000 },
  { id: "cdn-assets", layer: "cdn", url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400", timeoutMs: 12000 }
];

async function checkTarget({ id, layer, url, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, { method: "HEAD", signal: controller.signal, redirect: "follow" });
    const ms = Math.round(performance.now() - start);
    let status = "available";
    if (res.status >= 500) status = "outage";
    else if (res.status >= 400 || ms > 4000) status = "warning";
    return { id, layer, url, ok: res.ok, http: res.status, ms, status };
  } catch (err) {
    const ms = Math.round(performance.now() - start);
    const reason = err?.name === "AbortError" ? `timeout (${timeoutMs}ms)` : err?.message || "fetch error";
    return { id, layer, url, ok: false, http: null, ms, status: "outage", reason };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const results = await Promise.all(TARGETS.map(checkTarget));
  console.log("=== Coding Minang Health Check ===");
  for (const r of results) {
    const extra = r.reason ? ` (${r.reason})` : ` (HTTP ${r.http})`;
    console.log(`- ${r.id.padEnd(16)} [${r.status.toUpperCase()}] ${r.ms}ms${extra} — ${r.url}`);
  }

  if (shouldWrite) {
    const data = JSON.parse(fs.readFileSync(statusPath, "utf8"));
    data.updated_at = new Date().toISOString();
    for (const r of results) {
      const svc = data.services.find((s) => s.id === r.id);
      if (svc) {
        svc.status[r.layer] = r.status;
      }
    }
    fs.writeFileSync(statusPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    console.log(`\nUpdated ${statusPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
