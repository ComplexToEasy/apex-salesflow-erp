# Push Apex SalesFlow ERP to GitHub

Repository URL:

```bash
https://github.com/MSameeArshad/apex-salesflow-erp
```

## First-time upload commands

Open CMD/PowerShell inside the project folder and run:

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit: Apex SalesFlow ERP Oracle 12c Node React starter"
git remote add origin https://github.com/MSameeArshad/apex-salesflow-erp.git
git push -u origin main
```

## If remote already exists

```bash
git remote set-url origin https://github.com/MSameeArshad/apex-salesflow-erp.git
git add .
git commit -m "Update Apex SalesFlow ERP project"
git push origin main
```

## Vercel environment variables

Set these in Vercel Project Settings > Environment Variables:

```env
DB_MOCK=true
ORACLE_USER=APEX_SALESFLOW
ORACLE_PASSWORD=your_real_password
ORACLE_CONNECT_STRING=your-public-db-host:1521/ORCL
JWT_SECRET=change_this_secret
NODE_ENV=production
```

For real Oracle mode:

```env
DB_MOCK=false
```

Important: Vercel cannot connect to `localhost:1521/ORCL` on your own PC. Oracle must be on a public VPS/cloud server or reachable public/static IP.
