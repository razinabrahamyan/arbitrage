const winston = require('winston');
const config = require('../config/config');

// Custom format for logs
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Console format for development - only show opportunities and important messages
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    // Only show opportunities, errors, and important startup messages
    if (level === 'error' || 
        message.includes('[ARBITRAGE]') || 
        message.includes('[TRADE]') ||
        message.includes('[PROFIT]') ||
        message.includes('💰') ||
        message.includes('✅ Bot initialized') ||
        message.includes('❌')) {
      let msg = `${timestamp} [${level}]: ${message}`;
      if (Object.keys(meta).length > 0) {
        try {
          const seen = new WeakSet();
          const cleanMeta = JSON.stringify(meta, (key, value) => {
            if (typeof value === 'object' && value !== null) {
              if (seen.has(value)) return '[Circular]';
              seen.add(value);
            }
            return value;
          });
          msg += ` ${cleanMeta}`;
        } catch (error) {
          msg += ` [Meta data could not be serialized]`;
        }
      }
      return msg;
    }
    return null; // Don't show other messages
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.monitoring.logLevel,
  format: logFormat,
  defaultMeta: { service: 'arbitrage-bot' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: consoleFormat
    }),
    
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Create logs directory if it doesn't exist
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Add methods for specific log types
logger.trade = (message, meta = {}) => {
  logger.info(`[TRADE] ${message}`, { ...meta, type: 'trade' });
};

logger.arbitrage = (message, meta = {}) => {
  logger.info(`[ARBITRAGE] ${message}`, { ...meta, type: 'arbitrage' });
};

logger.profit = (message, meta = {}) => {
  logger.info(`[PROFIT] ${message}`, { ...meta, type: 'profit' });
};

logger.error = (message, meta = {}) => {
  logger.log('error', `[ERROR] ${message}`, { ...meta, type: 'error' });
};

module.exports = logger;
