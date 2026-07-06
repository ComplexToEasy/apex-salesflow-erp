require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./src/routes');
const { initPool, closePool, isMockMode } = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({
    app: process.env.APP_NAME || 'Apex SalesFlow ERP',
    status: 'running',
    databaseMode: isMockMode() ? 'mock' : 'oracle',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', routes);
app.use(errorHandler);

async function start() {
  try {
    await initPool();
    app.listen(port, () => {
      console.log(`Apex SalesFlow API running on http://localhost:${port}`);
      console.log(`Database mode: ${isMockMode() ? 'MOCK' : 'ORACLE'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  await closePool();
  process.exit(0);
});

start();
