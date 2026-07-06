# Deployment Guide

## Local Windows Development

1. Install Oracle Database 12c and ensure service is running.
2. Run the database scripts from `database/`.
3. Install Node.js.
4. Open Command Prompt:

```bat
cd backend
copy .env.example .env
npm install
npm run dev
```

5. In a second Command Prompt:

```bat
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Production VPS Basic Flow

1. Upload project to VPS.
2. Install Node.js and PM2.
3. Build frontend:

```bash
cd frontend
npm install
npm run build
```

4. Configure backend `.env` with production Oracle credentials.
5. Start backend:

```bash
cd backend
npm install --production
pm2 start server.js --name apex-salesflow-api
pm2 save
```

6. Configure Nginx using `deployment/nginx/apex-salesflow.conf`.
7. Add SSL certificate using Certbot or hosting panel SSL.

## Hostinger VPS Note

Shared hosting normally does not run a permanent Node.js API connected to Oracle 12c. Use VPS/Cloud server for production deployment.
