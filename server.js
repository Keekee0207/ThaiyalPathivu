import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Pure live data without any fake or pre-seeded data
let customers = [];
let measurements = [];
let orders = [];

let rateCard = [
  { id: "rate-1", name: "Ordinary Simple Blouse", nameTamil: "சாதாரண பிளவுஸ் (Normal Cut)", price: 220, category: "Blouse" },
  { id: "rate-2", name: "Lining Blouse (Double Stitch)", nameTamil: "லைனிங் பிளவுஸ் (Double Stitch)", price: 420, category: "Blouse" },
  { id: "rate-3", name: "Princess Cut Blouse with Pads", nameTamil: "பிரின்சஸ் கட் பிளவுஸ் (Padded)", price: 650, category: "Blouse" },
  { id: "rate-4", name: "Designer / Aari Embroidery Blouse", nameTamil: "ஆரி ஒர்க் டிசைனர் பிளவுஸ்", price: 1500, category: "Blouse" },
  { id: "rate-5", name: "Katori Cut Blouse", nameTamil: "கட்டோரி கட் பிளவுஸ்", price: 350, category: "Blouse" },
  { id: "rate-6", name: "High Neck / Collar Neck Blouse", nameTamil: "காலர் நெக் / ஹை நெக் பிளவுஸ்", price: 500, category: "Blouse" },
  { id: "rate-7", name: "Boat Neck Designer Blouse", nameTamil: "போட் நெக் பிளவுஸ்", price: 480, category: "Blouse" },
  { id: "rate-8", name: "Sleeveless Blouse with Piping", nameTamil: "ஸ்லீவ்லெஸ் பிளவுஸ் (பைப்பிங்)", price: 380, category: "Blouse" },
  { id: "rate-9", name: "Potli Button / Back Open Blouse", nameTamil: "பாட்லி பட்டன் டிசைன் பிளவுஸ்", price: 550, category: "Blouse" },
  { id: "rate-10", name: "Ordinary Plain Churidar / Salwar", nameTamil: "சாதாரண சுடிதார் செட்", price: 380, category: "Churidar" },
  { id: "rate-11", name: "Lining Churidar Set", nameTamil: "லைனிங் சுடிதார் செட்", price: 580, category: "Churidar" },
  { id: "rate-12", name: "Anarkali Suit / Umbrella Flare", nameTamil: "அனார்கலி சுடிதார் (அம்ப்ரெல்லா)", price: 850, category: "Churidar" },
  { id: "rate-13", name: "Patiala / Dhoti Salwar Suit", nameTamil: "பாட்டியாலா சல்வார் செட்", price: 600, category: "Churidar" },
  { id: "rate-14", name: "Palazzo / Straight Pant Suit", nameTamil: "பலாஸோ பேண்ட் சுடிதார்", price: 550, category: "Churidar" },
  { id: "rate-15", name: "Designer Kurti / Kurta Top", nameTamil: "டிசைனர் குர்த்தி டாப்", price: 320, category: "Churidar" },
  { id: "rate-16", name: "Feeding Kurti with Side Zippers", nameTamil: "ஃபீடிங் குர்த்தி (ஜிப் வைத்து)", price: 400, category: "Churidar" },
  { id: "rate-17", name: "A-Line Long Kurti with Slits", nameTamil: "ஏ-லைன் லாங் குர்த்தி", price: 350, category: "Churidar" },
  { id: "rate-18", name: "Pattu Pavadai Sattai (Kids)", nameTamil: "பட்டு பாவாடை சட்டை (குழந்தைகள்)", price: 450, category: "Traditional" },
  { id: "rate-19", name: "Half Saree / Dhavani Set", nameTamil: "தாவணி பாவாடை & பிளவுஸ்", price: 950, category: "Traditional" },
  { id: "rate-20", name: "Lehenga Choli / Ghagra Stitching", nameTamil: "லெஹெங்கா சோளி தையல்", price: 1200, category: "Traditional" },
  { id: "rate-21", name: "Western Long Gown / Evening Dress", nameTamil: "லாங் கவுன் / ஈவினிங் கவுன்", price: 850, category: "Traditional" },
  { id: "rate-22", name: "Kids Birthday Frock / Net Frock", nameTamil: "குழந்தைகள் பர்த்டே பிராக்", price: 400, category: "Traditional" },
  { id: "rate-23", name: "Saree Fall & Pico Stitches", nameTamil: "சேலை பால்ஸ் & பிகோ", price: 90, category: "Sarees" },
  { id: "rate-24", name: "Silk Thread Saree Kuchu / Tassels", nameTamil: "சேலை குச்சு / பட்டு நூல் டசல்ஸ்", price: 250, category: "Sarees" },
  { id: "rate-25", name: "One-Minute Readymade Pleated Saree", nameTamil: "ரெடிமேட் ப்ளீட்ஸ் சேலை (1-Minute)", price: 450, category: "Sarees" },
  { id: "rate-26", name: "Zari Border & Lace Attachment", nameTamil: "சேலை பார்டர் / லேஸ் பொருத்துதல்", price: 150, category: "Sarees" },
  { id: "rate-27", name: "Saree Net Patch & Stone Fixing", nameTamil: "ஸ்டோன் ஒட்டுதல் / நெட் பேட்ச்", price: 200, category: "Sarees" },
  { id: "rate-28", name: "Cotton Inskirt / Petticoat (Normal)", nameTamil: "சாதாரண உள்பாவாடை / இன்ஸ்கர்ட்", price: 140, category: "Bottoms" },
  { id: "rate-29", name: "6-Panel / 8-Panel Fishcut Inskirt", nameTamil: "6-பாக உள்பாவாடை (ஃபிஷ்கட்)", price: 180, category: "Bottoms" },
  { id: "rate-30", name: "Saree Silhouette Shapewear", nameTamil: "ஷேப்வேர் உள்பாவாடை தையல்", price: 280, category: "Bottoms" },
  { id: "rate-31", name: "Ladies Cigarette / Pencil Pants", nameTamil: "பென்சில் பேண்ட் / சிகரெட் பேண்ட்", price: 300, category: "Bottoms" },
  { id: "rate-32", name: "Tulip Pants / Dhoti Pants", nameTamil: "துலிப் பேண்ட் / தோத்தி பேண்ட்", price: 350, category: "Bottoms" },
  { id: "rate-33", name: "Men's Formal / Casual Shirt", nameTamil: "ஆண்கள் சட்டை (Formal / Casual)", price: 350, category: "MenKids" },
  { id: "rate-34", name: "Men's Formal Trousers / Pant", nameTamil: "ஆண்கள் பேண்ட் (Formal Pant)", price: 450, category: "MenKids" },
  { id: "rate-35", name: "Men's Kurta & Pyjama Set", nameTamil: "ஆண்கள் குர்தா & பைஜாமா", price: 600, category: "MenKids" },
  { id: "rate-36", name: "School Uniform Set (Shirt + Skirt/Pant)", nameTamil: "பள்ளி சீருடை செட் (சட்டை + பேண்ட்/பாவாடை)", price: 400, category: "MenKids" },
  { id: "rate-37", name: "Garment Tightening / Size Alteration", nameTamil: "சைஸ் சரிசெய்தல் / டைட் செய்தல்", price: 60, category: "Alteration" },
  { id: "rate-38", name: "Length Shortening & Bottom Hemming", nameTamil: "உயரம் குறைத்தல் / மடிப்பு தையல்", price: 50, category: "Alteration" },
  { id: "rate-39", name: "Concealed / Regular Zip Replacement", nameTamil: "ஜிப் மாற்றுதல் (Concealed Zip)", price: 70, category: "Alteration" },
  { id: "rate-40", name: "Hook Fixing & Button Attachment", nameTamil: "கொக்கி கட்டுதல் / பட்டன் மாட்டுதல்", price: 40, category: "Alteration" },
  { id: "rate-41", name: "Neck Piping / Latkan Dori Rope", nameTamil: "பைப்பிங் / லட்கன் கயிறு பொருத்துதல்", price: 80, category: "Alteration" }
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Thaiyal', version: '2.0.0' });
});

app.get('/api/customers', (req, res) => {
  res.json(customers);
});

app.post('/api/customers', (req, res) => {
  const { name, phone, address, notes } = req.body;
  if (!name) return res.status(400).json({ error: "Customer name is required" });
  
  const newCust = {
    id: `cust-${Date.now()}`,
    name,
    phone: phone || "",
    address: address || "",
    notes: notes || "",
    createdAt: new Date().toISOString()
  };
  customers.unshift(newCust);
  res.status(201).json(newCust);
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const o = req.body;
  const newOrder = {
    id: `ord-${Date.now()}`,
    orderNumber: `TH-${100 + orders.length + 1}`,
    customerName: o.customerName || "Customer",
    customerPhone: o.customerPhone || "",
    garmentName: o.garmentName || "Tailored Garment",
    stitchingPrice: Number(o.stitchingPrice) || 0,
    advancePaid: Number(o.advancePaid) || 0,
    balanceDue: Math.max(0, (Number(o.stitchingPrice) || 0) - (Number(o.advancePaid) || 0)),
    deliveryDate: o.deliveryDate || "",
    status: o.status || "received",
    urgency: o.urgency || "normal",
    notes: o.notes || "",
    orderDate: new Date().toISOString().split('T')[0]
  };
  orders.unshift(newOrder);
  res.status(201).json(newOrder);
});

app.patch('/api/orders/:id', (req, res) => {
  const idx = orders.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Order not found" });
  orders[idx] = { ...orders[idx], ...req.body };
  res.json(orders[idx]);
});

app.get('/api/measurements', (req, res) => {
  res.json(measurements);
});

app.post('/api/measurements', (req, res) => {
  const m = req.body;
  const newMeas = {
    id: `meas-${Date.now()}`,
    ...m,
    updatedAt: new Date().toISOString()
  };
  measurements.unshift(newMeas);
  res.status(201).json(newMeas);
});

app.get('/api/rates', (req, res) => {
  res.json(rateCard);
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, 'dist')));

// SPA fallback
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🧵 Thaiyal (தையல்) running on http://0.0.0.0:${PORT}`);
});
