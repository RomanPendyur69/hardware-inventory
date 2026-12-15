export interface AppConfig {
  port: number;
  dbPath: string;
  metricsIntervalSec: number;
  scanIntervalMin: number;
  metricsRetentionDays: number;
  corsOrigin: string;
  apiKey: string;
}

const toInt = (value: string | undefined, fallback: number): number => {
  const parsed = parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export default (): { app: AppConfig } => ({
  app: {
    port: toInt(process.env.PORT, 3000),
    dbPath: process.env.DB_PATH || 'data/inventory.sqlite',
    metricsIntervalSec: toInt(process.env.METRICS_INTERVAL_SEC, 30),
    scanIntervalMin: toInt(process.env.SCAN_INTERVAL_MIN, 60),
    metricsRetentionDays: toInt(process.env.METRICS_RETENTION_DAYS, 7),
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    apiKey: process.env.API_KEY || '',
  },
});
