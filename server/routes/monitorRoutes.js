const express = require('express');
const router = express.Router();
const {
  getMonitors,
  createMonitor,
  pingMonitor,
  pingAllMonitors,
  deleteMonitor,
} = require('../controllers/monitorController');

router.route('/').get(getMonitors).post(createMonitor);
router.post('/ping-all', pingAllMonitors);
router.post('/:id/ping', pingMonitor);
router.delete('/:id', deleteMonitor);

module.exports = router;