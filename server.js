require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;
const HOTEL_PHONE = (process.env.HOTEL_PHONE || "919459239617").replace(/\D/g, "");
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false
    })
  : null;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

async function initDb() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id BIGSERIAL PRIMARY KEY,
      guest_name VARCHAR(100) NOT NULL,
      email VARCHAR(160) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      check_in DATE NOT NULL,
      check_out DATE NOT NULL,
      guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 12),
      message VARCHAR(1000) DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "Manali Woods BnB website", databaseConfigured: Boolean(pool) });
});

app.post("/api/enquiries", async (req, res) => {
  const { name, email, phone, checkIn, checkOut, guests, message, website } = req.body || {};
  // Honeypot field: real visitors leave this blank.
  if (website) return res.status(400).json({ error: "Unable to submit this request." });

  const guestCount = Number(guests);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  const inDate = new Date(`${checkIn}T00:00:00Z`);
  const outDate = new Date(`${checkOut}T00:00:00Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (!name || String(name).trim().length < 2 || String(name).length > 100 ||
      !validEmail || !phone || String(phone).trim().length < 7 || String(phone).length > 30 ||
      !checkIn || !checkOut || Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime()) ||
      inDate < today || outDate <= inDate || !Number.isInteger(guestCount) ||
      guestCount < 1 || guestCount > 12 || String(message || "").length > 1000) {
    return res.status(400).json({ error: "Please check the details and try again. Check-out must be after check-in." });
  }
  if (!pool) return res.status(503).json({ error: "Enquiry service is not configured yet. Please contact the property on WhatsApp." });

  try {
    const result = await pool.query(
      `INSERT INTO enquiries (guest_name, email, phone, check_in, check_out, guests, message)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [String(name).trim(), String(email).trim(), String(phone).trim(), checkIn, checkOut,
       guestCount, String(message || "").trim()]
    );
    res.status(201).json({ ok: true, reference: result.rows[0].id, message: "Your enquiry has been received. The property team will contact you to confirm availability." });
  } catch (err) {
    console.error("Enquiry save failed:", err.message);
    res.status(500).json({ error: "We couldn't save your enquiry. Please contact the property on WhatsApp." });
  }
});

app.get("/admin", (_req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));

app.get("/api/admin/enquiries", async (req, res) => {
  const supplied = req.get("x-admin-password") || "";
  if (!process.env.ADMIN_PASSWORD || supplied !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorised" });
  }
  if (!pool) return res.status(503).json({ error: "Database is not configured." });
  try {
    const result = await pool.query("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200");
    res.json({ enquiries: result.rows });
  } catch (err) {
    res.status(500).json({ error: "Could not load enquiries." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

initDb().then(() => {
  app.listen(PORT, () => console.log(`Manali Woods BnB website running on port ${PORT}`));
}).catch(err => {
  console.error("Database initialisation failed:", err.message);
  process.exit(1);
});
