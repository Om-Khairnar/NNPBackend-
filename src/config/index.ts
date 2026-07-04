export interface DatabaseConfig {
  url: string;
  logging: boolean;
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
}

export function getDatabaseConfig(): DatabaseConfig {
  return {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/nestjs_db',
    logging: process.env.NODE_ENV !== 'production',
  };
}

export function getAppConfig(): AppConfig {
  return {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || '*',
  };
}
