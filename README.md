# 🍽️ CHILEX: Atelier of Culinary Excellence

<div align="center">
  <img src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=1200" alt="Chilex Banner" width="100%" />
  <br />
  <h3>Luxury Restaurant POS & Guest Experience Platform</h3>
  <p><i>"Where Michelin-star service meets next-generation technology."</i></p>
  
  [**Live Demo**](http://13.206.189.92:3001) | [**Report Bug**](https://github.com/umang4zq/chilex-restro/issues) | [**Request Feature**](https://github.com/umang4zq/chilex-restro/issues)
</div>

---

## 📖 About CHILEX

Chilex is a high-end, end-to-end restaurant management ecosystem designed for luxury dining. From the moment a guest makes a reservation with **Email OTP Verification**, to scanning a **QR-based Digital Menu**, and finally receiving a **PDF Invoice** via the live tracking portal—CHILEX ensures a seamless, "contactless yet high-touch" experience.

Built with **Next.js 14**, **Supabase Realtime**, and **Gemini AI**, Chilex provides the speed of a modern SaaS with the refined aesthetic of a Michelin-star establishment.

---

## ✨ Features

- 🔐 **Secure Guest Journey:** Email OTP authentication for reservations and personalized welcome messages.
- 📱 **QR Orchestration:** Automatically generated QR signatures for 25+ tables, linking guests directly to their "Atelier".
- 🤖 **AI Sommelier:** Smart dish recommendations powered by **Gemini 2.0 Flash** based on guest selections.
- 🍳 **Chef's Atelier:** A real-time kitchen dashboard with status management and live order notifications.
- 📊 **Executive Suite:** Comprehensive business intelligence dashboard showing revenue, popular items, and floor orchestration.
- 💳 **Luxury Checkout:** Simulated Razorpay integration for high-end payment experiences.
- 🧾 **Digital Artifacts:** Real-time order tracking and downloadable PDF receipts with GST calculations.

---

## 🛠️ Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Realtime-3ECF8E?style=for-the-badge&logo=supabase)
![Google Gemini](https://img.shields.io/badge/Gemini-2.0%20Flash-4285F4?style=for-the-badge&logo=google-gemini)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?style=for-the-badge&logo=framer)
![PM2](https://img.shields.io/badge/PM2-Cluster-2B037A?style=for-the-badge&logo=pm2)

---

## 🗺️ Application Routes

| Route | Audience | Purpose |
| :--- | :--- | :--- |
| `/` | Guest | Luxury Landing Page |
| `/menu?table=X` | Guest | Interactive ordering with AI recommendations |
| `/reservations` | Guest | Table booking with Email OTP verification |
| `/track/[id]` | Guest | Live order progress & PDF Invoice download |
| `/kitchen` | Staff | Chef's feed for active order fulfillment |
| `/kitchen/menu` | Staff | Live inventory/availability management |
| `/admin` | Admin | Staff portal landing |
| `/admin/dashboard`| Admin | Executive BI stats & analytics |
| `/admin/dashboard/tables` | Admin | Floor plan & QR signature management |
| `/admin/dashboard/menu` | Admin | Full menu collection manager (CRUD) |
| `/admin/dashboard/orders` | Admin | Historical order archives & CSV export |

---

## ⚙️ Environment Variables

To run Chilex locally, create a `.env.local` file with the following:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key (for public clients) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Key (for bypassing RLS in APIs) |
| `GEMINI_API_KEY` | Google AI Studio Key for recommendations |

---

## 🚀 Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/umang4zq/chilex-restro.git
   cd chilex-restro
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Database Setup:**
   - Create a Supabase project.
   - Run the SQL schema found in `supabase/schema.sql` in your Supabase SQL Editor.

4. **Launch Development:**
   ```bash
   npm run dev
   ```

---

## 📦 Deployment (PM2 Cluster)

The live production environment is managed via PM2 for high availability:

```bash
# Build the project
npm run build

# Start the cluster
pm2 start ecosystem.config.js

# View live logs
pm2 logs chilex-luxury
```

---

<div align="center">
  <p>Designed with ❤️ for the future of hospitality.</p>
  <b>© 2026 CHILEX Restaurant Group</b>
</div>
