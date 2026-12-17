const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const monitorRoutes = require('./routes/monitorRoutes');
const errorHandler = require('./middleware/errorHandler');
const { runScheduledChecks } = require('./controllers/monitorController');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'PulseCheck API is running' });
});

app.use('/api/monitors', monitorRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  // Auto-check all monitors every 60 seconds
  setInterval(runScheduledChecks, 60 * 1000);
});