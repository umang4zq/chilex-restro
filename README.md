# ⚜️ CHILEX | Luxury Dining Digital Ecosystem

<div align="center">
  <img src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=1200&h=400" alt="Chilex Banner" width="100%" style="border-radius: 10px;" />
  <br />
  <p align="center">
    <b>A Michelin-star digital experience for the most discerning palates.</b>
    <br />
    <i>Redefining hospitality through precision, elegance, and real-time culinary orchestration.</i>
  </p>
  
  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
    <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" />
  </p>
</div>

---

## ✨ Features

- 🥂 **Premium Guest Experience**: Mobile-first menu with horizontal category navigation and elegant grid layouts.
- 🛒 **Graceful Cart Management**: High-end drawer with spring-physics quantity controls and soft-shadow persistence.
- 💳 **Secure Payments**: Integrated Razorpay gateway for seamless executive transactions.
- 📡 **Live Order Tracking**: Real-time status updates (Pending → Cooking → Ready → Served) via Supabase Realtime.
- 👨‍🍳 **Kitchen Atelier**: Staff dashboard with live order feed and culinary status management.
- 📈 **Executive Overview**: Super Admin panel with revenue analytics, popular item charts, and table orchestration.
- 📱 **QR Table Signatures**: Automated generation of table-specific QR codes for instant digital menu access.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Animations**: Framer Motion (Luxury easing & transitions)
- **Backend/Database**: Supabase (PostgreSQL + Realtime Engine)
- **Payments**: Razorpay
- **Icons**: Lucide React
- **Deployment**: AWS EC2 + PM2

---

## 📊 Database Architecture

```mermaid
erDiagram
    TABLES ||--o{ ORDERS : hosts
    MENU_CATEGORIES ||--o{ MENU_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : includes
    MENU_ITEMS ||--o{ ORDER_ITEMS : part_of

    TABLES {
        uuid id PK
        int table_number
        text qr_code
        text status "available | occupied | reserved"
    }

    MENU_CATEGORIES {
        uuid id PK
        text name
        text icon
        int sort_order
    }

    MENU_ITEMS {
        uuid id PK
        uuid category_id FK
        text name
        text description
        decimal price
        text image_url
        boolean is_available
    }

    ORDERS {
        uuid id PK
        uuid table_id FK
        enum status "pending | cooking | ready | served | paid"
        decimal total_amount
        timestamp created_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid menu_item_id FK
        int quantity
        decimal price
    }
```

---

## 🚀 Setup Instructions

### 1. Clone the Collection
```bash
git clone https://github.com/your-username/chilex.git
cd chilex
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase Anon Public Key |
| `NEXT_PUBLIC_ADMIN_EMAIL` | The authorized email for Super Admin access |

### 4. Database Initialization
Execute the SQL found in `supabase/schema.sql` within your Supabase SQL Editor to establish the schema and seed luxury data.

### 5. Run Development Atelier
```bash
npm run dev
```

---

## 📱 QR Code Usage Guide

Chilex uses a digital-first approach for guests.
1. Navigate to **Admin Panel > Table Orchestration**.
2. Commission a new table.
3. A unique QR code is automatically generated.
4. **Guest Flow**: Scan QR → Redirect to `/menu?table=X` → Order & Pay → Track Live.

---

## 🖼 Screenshots

<div align="center">
  <table border="0">
    <tr>
      <td><img src="https://via.placeholder.com/300x600?text=Mobile+Menu" width="200" /></td>
      <td><img src="https://via.placeholder.com/300x600?text=Live+Tracking" width="200" /></td>
      <td><img src="https://via.placeholder.com/600x300?text=Executive+Dashboard" width="400" /></td>
    </tr>
  </table>
</div>

---

## ☁️ Deployment Guide (EC2 + PM2)

### 1. Server Preparation
```bash
# Update and install Node.js
sudo apt update
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install PM2 Globally
```bash
sudo npm install pm2 -g
```

### 3. Build & Deploy
```bash
# Clone and Install
git clone https://github.com/your-username/chilex.git
cd chilex
npm install

# Build Production Asset
npm run build

# Start with PM2
pm2 start npm --name "chilex-luxury" -- start

# Save for Reboot
pm2 save
pm2 startup
```

---

<div align="center">
  <p>Built with passion for the culinary arts. © 2024 CHILEX.</p>
</div>
