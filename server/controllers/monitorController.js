const axios = require('axios');
const Monitor = require('../models/Monitor');
const { sendDownAlert } = require('../utils/mailer');

const isValidHttpUrl = (string) => {
  try {
    const parsed = new URL(string);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const performHealthCheck = async (url) => {
  const start = Date.now();
  try {
    const response = await axios.get(url, {
      timeout: 8000,
      validateStatus: () => true,
      headers: { 'User-Agent': 'PulseCheck-Monitor/1.0' },
    });
    const responseTimeMs = Date.now() - start;
    const isUp = response.status >= 200 && response.status < 400;

    return {
      status: isUp ? 'UP' : 'DOWN',
      statusCode: response.status,
      responseTimeMs,
      checkedAt: new Date(),
      errorMessage: isUp ? '' : `HTTP ${response.status} ${response.statusText || ''}`.trim(),
    };
  } catch (err) {
    const responseTimeMs = Date.now() - start;
    return {
      status: 'DOWN',
      statusCode: null,
      responseTimeMs,
      checkedAt: new Date(),
      errorMessage: err.code === 'ECONNABORTED' ? 'Request timed out (8s)' : err.message,
    };
  }
};

const evaluateAndSaveMonitor = async (monitor) => {
  const previousStatus = monitor.currentStatus;
  const checkResult = await performHealthCheck(monitor.url);

  monitor.currentStatus = checkResult.status;
  monitor.lastStatusCode = checkResult.statusCode;
  monitor.lastResponseTimeMs = checkResult.responseTimeMs;
  monitor.lastCheckedAt = checkResult.checkedAt;
  monitor.history = [checkResult, ...monitor.history].slice(0, 15);

  await monitor.save();

  if (previousStatus === 'UP' && checkResult.status === 'DOWN') {
    await sendDownAlert(monitor, checkResult);
  }

  return monitor;
};

const getMonitors = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.currentStatus = status;
    }
    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { url: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const monitors = await Monitor.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: monitors.length, data: monitors });
  } catch (error) {
    next(error);
  }
};

const createMonitor = async (req, res, next) => {
  try {
    const { name, url, category, alertEmail } = req.body;

    if (!name || !url) {
      res.status(400);
      throw new Error('Both service name and URL are required');
    }

    const normalizedUrl = url.trim();
    if (!isValidHttpUrl(normalizedUrl)) {
      res.status(400);
      throw new Error('Please enter a valid URL starting with http:// or https://');
    }

    const checkResult = await performHealthCheck(normalizedUrl);

    const monitor = await Monitor.create({
      name: name.trim(),
      url: normalizedUrl,
      category: category || 'API',
      alertEmail: alertEmail ? alertEmail.trim() : '',
      currentStatus: checkResult.status,
      lastStatusCode: checkResult.statusCode,
      lastResponseTimeMs: checkResult.responseTimeMs,
      lastCheckedAt: checkResult.checkedAt,
      history: [checkResult],
    });

    res.status(201).json({ success: true, data: monitor });
  } catch (error) {
    next(error);
  }
};

const pingMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      res.status(404);
      throw new Error('Monitor not found');
    }

    const updated = await evaluateAndSaveMonitor(monitor);
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

const pingAllMonitors = async (req, res, next) => {
  try {
    const monitors = await Monitor.find();
    const updated = await Promise.all(monitors.map((m) => evaluateAndSaveMonitor(m)));
    res.status(200).json({ success: true, count: updated.length, data: updated });
  } catch (error) {
    next(error);
  }
};

const deleteMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      res.status(404);
      throw new Error('Monitor not found');
    }

    await monitor.deleteOne();
    res.status(200).json({ success: true, message: 'Monitor removed' });
  } catch (error) {
    next(error);
  }
};

const runScheduledChecks = async () => {
  try {
    const monitors = await Monitor.find();
    if (monitors.length === 0) return;
    await Promise.all(monitors.map((m) => evaluateAndSaveMonitor(m)));
  } catch (err) {
    console.error('Scheduled check error:', err.message);
  }
};

module.exports = {
  getMonitors,
  createMonitor,
  pingMonitor,
  pingAllMonitors,
  deleteMonitor,
  runScheduledChecks,
};