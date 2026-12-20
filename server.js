
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const app = express();
const PORT = process.env.PORT || 5050

app.use(cors());
app.use(express.json());

const dataFolder = path.join(process.cwd(), "data");
const dbFile = path.join(dataFolder, "db.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(
    dbFile,
    JSON.stringify({ guests: [], tables: [] }, null, 2)
  );
}

function readDB() {
  return JSON.parse(fs.readFileSync(dbFile, "utf8"));
}

function saveDB(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
}

// Backend check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "VIVAAHVERSE backend is running!"
  });
});

// Get all guests
app.get("/api/guests", (req, res) => {
  const db = readDB();
  res.json(db.guests);
});

// Add guest
app.post("/api/guests", (req, res) => {
  const { name, phone, family, members, rsvp } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Guest name is required" });
  }

  const db = readDB();

  const guest = {
    id: randomUUID(),
    name: name.trim(),
    phone: phone || "",
    family: family || "",
    members: Number(members) || 1,
    rsvp: rsvp || "Pending",
    createdAt: new Date().toISOString()
  };

  db.guests.push(guest);
  saveDB(db);

  res.status(201).json(guest);
});

// Edit guest
app.put("/api/guests/:id", (req, res) => {
  const db = readDB();
  const index = db.guests.findIndex(g => g.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Guest not found" });
  }

  db.guests[index] = {
    ...db.guests[index],
    ...req.body,
    id: db.guests[index].id
  };

  saveDB(db);
  res.json(db.guests[index]);
});

// Delete guest
app.delete("/api/guests/:id", (req, res) => {
  const db = readDB();
  const oldLength = db.guests.length;

  db.guests = db.guests.filter(g => g.id !== req.params.id);

  if (db.guests.length === oldLength) {
    return res.status(404).json({ error: "Guest not found" });
  }

  saveDB(db);
  res.json({ success: true, message: "Guest deleted" });
});

// Get all tables
app.get("/api/tables", (req, res) => {
  const db = readDB();
  res.json(db.tables);
});

// Add table
app.post("/api/tables", (req, res) => {
  const { name, capacity, area } = req.body;

  if (!name || !name.trim() || !Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
    return res.status(400).json({ error: "Valid table name and capacity are required" });
  }

  const db = readDB();

  const table = {
    id: randomUUID(),
    name: name.trim(),
    capacity: Number(capacity),
    area: area || "General"
  };

  db.tables.push(table);
  saveDB(db);

  res.status(201).json(table);
});

// Delete table
app.delete("/api/tables/:id", (req, res) => {
  const db = readDB();
  const oldLength = db.tables.length;

  db.tables = db.tables.filter(t => t.id !== req.params.id);

  if (db.tables.length === oldLength) {
    return res.status(404).json({ error: "Table not found" });
  }

  saveDB(db);
  res.json({ success: true, message: "Table deleted" });
});

// Dashboard statistics
app.get("/api/dashboard", (req, res) => {
  const db = readDB();

  const totalGuests = db.guests.reduce(
    (sum, guest) => sum + guest.members, 0
  );

  const totalChairs = db.tables.reduce(
    (sum, table) => sum + table.capacity, 0
  );

  res.json({
    totalGuestEntries: db.guests.length,
    totalGuests,
    totalTables: db.tables.length,
    totalChairs,
    emptyChairs: totalChairs,
    filledChairs: 0,
    emptyTables: db.tables.filter(t => t.capacity > 0).length
  });
});

app.listen(PORT, () => {
  console.log(`VIVAAHVERSE backend running at http://localhost:${PORT}`);
});
