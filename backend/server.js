import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const MSG_FILE = path.join(__dirname, "data", "messages.json");
const profile = () => JSON.parse(fs.readFileSync(path.join(__dirname, "data", "profile.json"), "utf8"));

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/profile", (_req, res) => res.json(profile()));

// Contact form: validates, rate-limits (5 per 10 min per IP) and stores in a JSON file.
const hits = new Map();
app.post("/api/contact", (req, res) => {
  const ip = req.ip, now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 5) return res.status(429).json({ error: "Too many messages. Try again in a few minutes." });
  const { name = "", email = "", message = "" } = req.body || {};
  if (name.trim().length < 2) return res.status(400).json({ error: "Enter your name." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (message.trim().length < 10) return res.status(400).json({ error: "Message must be at least 10 characters." });
  const list = fs.existsSync(MSG_FILE) ? JSON.parse(fs.readFileSync(MSG_FILE, "utf8")) : [];
  list.push({ name: name.trim(), email: email.trim(), message: message.trim(), at: new Date().toISOString() });
  fs.writeFileSync(MSG_FILE, JSON.stringify(list, null, 2));
  hits.set(ip, [...recent, now]);
  res.status(201).json({ ok: true });
});

// Serve the built frontend in production.
const dist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}
app.listen(PORT, () => console.log(`Portfolio running on http://localhost:${PORT}`));
