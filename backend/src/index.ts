import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Load the single root-level .env (one level above /backend)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mock Data
let shelves = [
  { id: "A-12", status: "active", locked: true, stockLevel: 85, lastPing: "2s ago" },
  { id: "B-04", status: "warning", locked: true, stockLevel: 15, lastPing: "1s ago" },
  { id: "C-01", status: "active", locked: false, stockLevel: 45, lastPing: "5s ago" },
  { id: "A-05", status: "error", locked: true, stockLevel: 0, lastPing: "12m ago" },
  { id: "D-22", status: "active", locked: true, stockLevel: 98, lastPing: "Just now" },
  { id: "E-10", status: "warning", locked: false, stockLevel: 22, lastPing: "4s ago" },
];

let stats = [
  { label: "Total Inventory Items", value: "12,450", trend: "+5.2%", icon: "Package", positive: true },
  { label: "Active Shelves", value: "842", trend: "+12", icon: "Server", positive: true },
  { label: "Low Stock Alerts", value: "14", trend: "-3", icon: "AlertTriangle", positive: true },
  { label: "Expiring Soon", value: "8", trend: "+2", icon: "Clock", positive: false },
];

let activityFeed = [
  { time: "2 min ago", action: "Stock Added", detail: "+50 Laptops (Shelf A4)", user: "Admin", type: "add" },
  { time: "15 min ago", action: "Low Stock Alert", detail: "Wireless Mice < 10 units", type: "alert" },
  { time: "1 hour ago", action: "Shelf Unlocked", detail: "Shelf B2 manually overridden", user: "Manager", type: "info" },
  { time: "3 hours ago", action: "Stock Removed", detail: "-20 Monitors (Shelf C1)", user: "Admin", type: "remove" },
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Shelves endpoints
app.get('/api/shelves', (req, res) => {
  res.json(shelves);
});

app.post('/api/shelves/:id/toggle-lock', (req, res) => {
  const { id } = req.params;
  const shelf = shelves.find(s => s.id === id);
  if (shelf) {
    shelf.locked = !shelf.locked;
    
    // Add an activity log
    activityFeed.unshift({
      time: "Just now",
      action: shelf.locked ? "Shelf Locked" : "Shelf Unlocked",
      detail: `Shelf ${id} manually overridden`,
      user: "Admin",
      type: "info"
    });
    // Keep feed length manageable
    if (activityFeed.length > 20) activityFeed.pop();

    res.json({ success: true, shelf });
  } else {
    res.status(404).json({ error: "Shelf not found" });
  }
});

// Dashboard endpoints
app.get('/api/dashboard', (req, res) => {
  res.json({ stats, activityFeed });
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'admin@warehouse.com' && password === 'password') {
    res.json({ success: true, token: 'mock-jwt-token' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
