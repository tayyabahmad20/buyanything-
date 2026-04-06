# NexVolt ⚡ — Next-Gen Tech E-Commerce Platform

> A full-stack MERN e-commerce website for premium tech products (laptops, custom PCs, accessories). Built with React, Node.js, Express, and MongoDB.

---

## ✨ Features

- **6 Pages**: Home, Products, Product Detail, Cart/Checkout, Admin Dashboard, Support/FAQ
- **Modern Animated UI**: Framer Motion animations, Orbitron font, glassmorphism design
- **Advanced Admin Dashboard**: Products CRUD, orders management, users management, analytics charts, inventory alerts
- **Secure Backend**: JWT auth, bcrypt password hashing, Helmet, rate limiting, CORS, input validation
- **6 Payment Methods** (sandbox/test): Visa, MasterCard, UnionPay, PayPal, JazzCash, EasyPaisa
- **Free FAQ Chatbot**: NexBot with canned Q&A and keyword matching (no external API)
- **Seed Data**: 15 real tech products (laptops, desktops, monitors, GPUs, accessories)

---

## 🗂 Project Structure

```
buyanything-/
├── client/                 # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # Navbar, Footer, ProductCard, Chatbot, AuthModal
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # Home, Products, ProductDetail, Checkout, AdminDashboard, Support
│   │   ├── utils/          # api.js (Axios instance)
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
├── server/                 # Node/Express backend
│   ├── models/             # User, Product, Order (Mongoose)
│   ├── routes/             # auth, products, orders, users, payments, analytics
│   ├── middleware/         # auth.js (protect + adminOnly)
│   ├── seed/               # seedData.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (Step-by-Step for Beginners)

### Prerequisites

Install these before starting:

1. **Node.js** (v18+): https://nodejs.org — click "LTS" version, download and install
2. **MongoDB** (Community Edition): https://www.mongodb.com/try/download/community — install and start it
3. **Git**: https://git-scm.com (optional but recommended)

> **Tip**: After installing Node.js, open a terminal and type `node -v` and `npm -v` to verify installation.

---

### Step 1: Clone the Project

```bash
git clone https://github.com/tayyabahmad20/buyanything-.git
cd buyanything-
```

---

### Step 2: Start MongoDB

**On Windows:**
```
mongod
```
**On Mac:**
```bash
brew services start mongodb-community
```
**On Linux:**
```bash
sudo systemctl start mongod
```

---

### Step 3: Setup & Start Backend

Open **Terminal 1**:

```bash
cd server
npm install
cp .env.example .env
npm run seed      # Seeds 15 products + admin user
npm run dev       # Start backend on port 5000
```

You'll see: `🚀 NexVolt server running on port 5000`

---

### Step 4: Setup & Start Frontend

Open **Terminal 2**:

```bash
cd client
npm install
cp .env.example .env
npm start         # Start React on port 3000
```

Browser opens at **http://localhost:3000** 🎉

---

## 🔑 Default Credentials

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@nexvolt.com      | Admin@123 |
| User  | john@example.com       | Test@123  |

---

## 💳 Payment Testing (Sandbox)

- **Visa/MC/UnionPay**: Any card number (e.g., 4111 1111 1111 1111)
- **PayPal**: Any email + any password
- **JazzCash/EasyPaisa**: Any phone number
- **Simulate failure**: Use any number ending in **0000**

---

## 🔧 API Endpoints Summary

- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET /api/products` — List products (filters: category, brand, search, price, sort, page)
- `GET /api/products/:id` — Product detail
- `POST /api/orders` — Create order (auth required)
- `POST /api/payments/process` — Process payment (auth required)
- `GET /api/analytics/dashboard` — Admin analytics
- Full list in README docs

---

*Built with ⚡ NexVolt*