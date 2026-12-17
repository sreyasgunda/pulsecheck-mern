const mongoose = require('mongoose');

const checkHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['UP', 'DOWN'],
      required: true,
    },
    statusCode: {
      type: Number,
      default: null,
    },
    responseTimeMs: {
      type: Number,
      required: true,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
    errorMessage: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [60, 'Service name cannot exceed 60 characters'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['API', 'Website', 'Database', 'Microservice', 'Other'],
      default: 'API',
    },
    alertEmail: {
      type: String,
      trim: true,
      default: '',
    },
    currentStatus: {
      type: String,
      enum: ['UP', 'DOWN', 'PENDING'],
      default: 'PENDING',
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastResponseTimeMs: {
      type: Number,
      default: 0,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
    history: {
      type: [checkHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);