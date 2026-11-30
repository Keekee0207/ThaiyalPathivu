# 🧵 ThaiyalPathivu (தையல் பதிவு)
### Voice-First Digital Tailoring Register & Operating System for Bharat's Artisans

[![Scaler & Wispr Flow Hackathon 2026](https://img.shields.io/badge/Scaler%20%26%20Wispr%20Flow-Hackathon%202026-0047FF?style=for-the-badge&logo=codeforces&logoColor=white)](https://hackos.scaler.com/wispr/)
[![Team K Cube](https://img.shields.io/badge/Team-K%20Cube-C89447?style=for-the-badge)](https://github.com/Keekee0207/ThaiyalPathivu)
[![React 19](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> *"Built for the Scaler & Wispr Flow 'India Runs on Voice' Hackathon 2026 by Team K Cube. Making voice technology adapt to how Indian tailors naturally speak, instead of forcing them to type on complex English screens."*

---

## 🌟 Live Demo & One-Click Deployments

Deploy your own live instance of ThaiyalPathivu in under 60 seconds:

| Platform | Deployment Button | Status |
| :--- | :--- | :--- |
| **Vercel** | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Keekee0207/ThaiyalPathivu) | ✅ Zero-config Vite SPA |
| **Netlify** | [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy) | ✅ Pre-configured `netlify.toml` |
| **Docker** | `docker-compose up --build` | ✅ Port 3000 Production Container |

---

## 📖 The Problem in Bharat & The Story

Across India, over **12 million independent tailoring shops, home-based women stitching entrepreneurs, and local boutiques** power everyday festive, wedding, and school wear. Yet, their daily workflow is severely hindered by manual friction:
- 📓 **Faded Paper Diaries & Registers**: Torn pages, pencil-written measurements easily smudged, and lost slips during festival rushes (Diwali, Pongal, Eid, weddings).
- ✋ **Chalk-Dusted Hands**: Tailors constantly handle fabric shears and tailoring chalk. They cannot type on smartphone keyboards while holding a measuring tape.
- 🗣️ **Language & Dialect Barriers**: Most small-business software forces rigid English navigation, completely detached from how Bharat speaks in mixed regional vernaculars.
- 💰 **Disputed Balances**: Forgotten customer advances and manual fabric math errors.

**ThaiyalPathivu (தையல் பதிவு)** solves this by giving every tailor a **100% voice-first digital assistant**. Tailors simply tap the golden microphone and dictate in **Tamil, English, Tanglish, Hindi, or Hinglish** — capturing orders, body measurements, and stitching bills in **under 3 seconds**.

---

## 🎯 Key Features

### 1. 🎙️ WisprFlow Omnilingual Voice Engine
- **5 Indian Dialects**: Full support for Tamil (`ta-IN`), Indian English (`en-IN`), Hindi (`hi-IN`), Tanglish, and Hinglish.
- **Indian Fraction Parsing**: Automatically recognizes and calculates vernacular spoken fractions:
  - `"arai"` (அரை) $\to$ `+0.5"`
  - `"kaal"` (கால்) $\to$ `+0.25"`
  - `"mukkaal"` (முக்கால்) $\to$ `+0.75"`
  - `"aadha"` (आधा) $\to$ `+0.5"`
  - `"paun"` (पौने) $\to$ `-0.25"`
- **Bidirectional Speech Syntax**: Handles both prefix (*"chest 36"*) and suffix (*"36 chest"*) dictation styles naturally.
- **Real-Time Soundwave Frequency Visualizer**: Integrated Web Audio API (`AudioContext` + `AnalyserNode`) visualizes live voice decibels with golden animated frequency equalizer waves.

### 2. 📐 Master Tailor CAD Garment Anatomy & Blueprints
- **Interactive Saree Blouse Blueprint**:
  - **Front View**: Contoured sweetheart/round neckline with front neck depth indicator, shoulder slope, armhole curves, bust apex points (bust peak dots), princess seam curves, and underbust waist band (patti).
  - **Back View**: Deep back neck depth cutout with vertical drop ruler, dori tie tassels with hanging latkan bells, and dual vertical spine-shaping back tuck darts.
- **Interactive Churidar & Salwar Blueprint**:
  - **Kurti Top**: Contoured waist nip, hip flare, and chaak (side slit) opening markers with full top length ruler.
  - **Salwar / Trouser Bottom**: Waistband box with drawstring loops, thigh ease, knee taper, and ankle/mori opening cuffs.
- **Bidirectional Mannequin Interactivity**:
  - **Tap to Focus**: Clicking any dimension line or badge on the mannequin blueprint auto-focuses the corresponding input field.
  - **Live Glow Feedback**: Hovering or speaking any measurement lights up that exact dimension line on the mannequin in glowing antique gold (`#C89447`).
  - **Contextual Tailor Guidance**: Dynamic advice box explains master cutting rules and ease allowances in real time.

### 3. 🧵 41-Stitching Master Rate Card Catalogue
Pre-loaded with 41 cloth stitching services across 7 specialized categories with real-time search and filter tabs:
1. **Saree Blouses** (Ordinary Simple, Lining Double Stitch, Princess Cut with Pads, Bridal Aari Work, Boat Neck, Katori Cut, Collar Neck, Sleeveless).
2. **Churidar / Salwar** (Simple Salwar, Lining Kurti, Anarkali Flare, Straight Cut Pant, Patiala Suit, Palazzo).
3. **Traditional & Gowns** (Pattu Pavadai, Western Evening Gown, Ready-made Lehenga Choli, Half Saree, Dhavani).
4. **Sarees, Falls & Pico** (Saree Fall & Pico, Zig-zag Hemming, Saree Kuchu / Tassels, Saree Rolling & Polishing).
5. **Bottoms & Inskirts** (Saree Inskirt Petticoat, 6-Piece Inskirt, Canvas Pocket Trousers, Legging Alteration).
6. **Men & Uniforms** (Men's Formal Shirt, Formal Trousers, School Uniform Shirt, School Skirt / Pinafore).
7. **Alterations & Custom Work** (Tightening / Loosening, Hem Shortening, Zip Replacement, Neck Piping / Dori Latkan).

### 4. 📱 1-Click WhatsApp Invoicing & UPI QR Payments
- Generates beautiful, professional bilingual digital receipts in English and Tamil.
- Auto-calculates total stitching charges, deducted advance payments, and remaining balance due.
- Embeds dynamic UPI payment QR codes for fast, cashless advance collections.
- **One-Click WhatsApp Sharing**: Formats a clean WhatsApp message with full order details, delivery dates, and payment links sent straight to the customer's phone.

### 5. 👥 Customer Directory & CRM
- Search customer fitting history by name or phone number.
- Direct 1-tap measurement lookups for returning customers.
- Secure customer record removal with confirmation safety modal.

### 6. ⚡ 100% Offline-First Architecture
- Zero cloud latency: all customer records, measurements, and rate cards persist locally via browser `localStorage`.
- Operates reliably even during spotty village or basement shop network connectivity.

---

## 🚀 Quick Start (Local Setup)

Anyone can clone and run ThaiyalPathivu locally in 3 simple steps:

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` or `pnpm`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/thaiyalpathivu.git

# 2. Navigate to the project directory
cd thaiyalpathivu

# 3. Install dependencies
npm install

# 4. Start the Vite development server
npm run dev
```

Open your browser at:  
👉 **`http://localhost:5173`**

---

## 🐳 Run with Docker (Production Mode)

Run the entire application in a high-performance multi-stage Docker container:

```bash
# Build and start the production container
docker-compose up --build
```

Access the production server at:  
👉 **`http://localhost:3000`**

---

## 🏗️ Project Architecture & Directory Structure

```
thaiyalpathivu/
├── public/
│   ├── thaiyalpathivu-logo.jpg     # High-resolution brand artisan logo
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Navigation, stats, language toggle & tap-to-speak
│   │   ├── OrderManager.jsx        # Order lifecycle pipeline (Received ➔ Delivered)
│   │   ├── MeasurementBook.jsx     # Master tailor CAD visual garment anatomy
│   │   ├── CustomerDirectory.jsx   # Customer CRM with search & safe deletion
│   │   ├── RateCardModal.jsx       # 41-stitching rate catalogue & category filters
│   │   ├── VoiceAssistantModal.jsx # WisprFlow voice dictation with live audio equalizer
│   │   └── BillingModal.jsx        # Bilingual WhatsApp invoice generator & UPI QR
│   ├── data/
│   │   ├── mockData.js             # 41-cloth rates & seed customer orders
│   │   └── translations.js         # Complete English & Tamil localization strings
│   ├── utils/
│   │   └── voiceParser.js          # WisprFlow omnilingual semantic parser & fraction engine
│   ├── App.jsx                     # Root application state & storage synchronization
│   ├── index.css                   # Tailwind CSS v4 styling & typography
│   └── main.jsx                    # React 19 entry point
├── Dockerfile                      # Production multi-stage Alpine build
├── docker-compose.yml              # Container orchestration on port 3000
├── package.json                    # Dependencies & scripts
├── server.js                       # Express production server
├── tailwind.config.js              # Theme color palette & font configuration
├── vercel.json                     # Vercel deployment configuration
├── netlify.toml                    # Netlify deployment configuration
└── vite.config.js                  # Vite bundler plugins & settings
```

---

## 🎨 Design System & Typography

- **Deep Wine Plum (`#2A1521`)**: Primary royal heritage base.
- **Antique Gold Thread (`#C89447` / `#D4A359`)**: Accent highlighting active measurement lines and voice visualizers.
- **Warm Cream Linen (`#FAF6EE` / `#FFFDF9`)**: High-contrast, easy-on-the-eyes workshop canvas.
- **Typography**: Neo-grotesque sans-serif ([Inter Tight](https://fonts.google.com/specimen/Inter+Tight) and [Inter]) paired with [Anek Tamil](https://fonts.google.com/specimen/Anek+Tamil) and [Noto Sans Devanagari](https://fonts.google.com/specimen/Noto+Sans+Devanagari).

---

## 🏆 Hackathon Metadata

- **Competition**: Scaler & Wispr Flow "India Runs on Voice" Hackathon 2026
- **Track**: Small Businesses & Everyday Access
- **Team Name**: **K Cube**
- **Core Technology**: Wispr Flow Omnilingual Speech-to-Text Model & Semantic Parser

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — feel free to use and adapt it for small businesses and local tailors worldwide.
