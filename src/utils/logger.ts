import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'job-assist-backend' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(
          (info) => {
            const duration = info.durationMs ? ` [${info.durationMs}ms]` : '';
            const stack = info.stack ? `\n${info.stack}` : '';
            return `${info.timestamp} ${info.level}: ${info.message}${duration}${stack}`;
          }
        )
      )
    })
  ]
});

export default logger;
