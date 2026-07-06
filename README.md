# Apex SalesFlow ERP

**Apex SalesFlow ERP** is a professional SalesFlo-style Sales & Distribution starter system developed with:

- Oracle Database 12c
- Node.js + Express API
- React + Vite dashboard
- Original branding: ApexSoft AI Technologies

This starter package is designed for FMCG / distributor operations such as order booking, shop/customer master, item master, stock visibility, delivery planning, recovery, and management dashboard.

> Note: This is an original starter system. Do not copy third-party brand names, logos, colors, or exact screens from SalesFlo/Nestlé.

---

## 1. Folder Structure

```text
apex-salesflow-erp/
├── backend/                 Node.js + Express + Oracle API
├── frontend/                React + Vite dashboard
├── database/                Oracle 12c SQL scripts
├── deployment/              PM2 / Nginx / Windows deployment helpers
└── docs/                    project notes and module list
```

---

## 2. Oracle 12c Database Setup

Connect as SYS/SYSTEM in SQL*Plus or SQL Developer and run:

```sql
@database/00_create_user.sql
```

Then connect with the new schema:

```sql
CONNECT APEX_SALESFLOW/Apex@123@localhost:1521/ORCL
@database/01_schema.sql
@database/02_seed_data.sql
@database/03_views.sql
```

Default login after seed:

```text
Username: admin
Password: admin123
```

Change this password before production use.

---

## 3. Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Default backend URL:

```text
http://localhost:5000
```

Test:

```text
http://localhost:5000/api/health
```

### Important Oracle Connection

Edit `backend/.env`:

```env
ORACLE_USER=APEX_SALESFLOW
ORACLE_PASSWORD=Apex@123
ORACLE_CONNECT_STRING=localhost:1521/ORCL
```

For preview without Oracle connection, use:

```env
DB_MOCK=true
```

For real Oracle 12c usage:

```env
DB_MOCK=false
```

---

## 4. Frontend Setup

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

---

## 5. Production Build

Frontend:

```bash
cd frontend
npm run build
```

Backend:

```bash
cd backend
npm start
```

For VPS deployment, use PM2:

```bash
npm install -g pm2
cd backend
pm2 start ../deployment/pm2/ecosystem.config.js
pm2 save
```

---

## 6. Main Modules Included

- Login and JWT authentication
- Dashboard summary cards
- Product / item master
- Customer / shop master
- Salesman and route tables
- Order booking master/detail
- Stock ledger and stock summary view
- Recovery master table
- API routes for dashboard, products, customers, orders, stock
- Professional React dashboard layout

---

## 7. Next Development Phases

1. Delivery challan processing
2. Invoice posting and stock deduction
3. Scheme/discount engine
4. Recovery receipt printing
5. Salesman mobile app in Flutter/React Native
6. GPS route tracking
7. PDF/Excel reports
8. Role-based menu permissions
9. Oracle stored procedures for posting
10. Online deployment with SSL/domain
