import dotenv from "dotenv";

dotenv.config();

const parsePort = (value: string | undefined): number => {
  const parsed = Number(value ?? 4000);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 4000;
  }

  return parsed;
};

const getEnvValue = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: parsePort(process.env.PORT),
  MONGODB_URI: getEnvValue("MONGODB_URI"),
  JWT_SECRET: getEnvValue("JWT_SECRET"),
  JWT_EXPIRES_IN: getEnvValue("JWT_EXPIRES_IN", "1d"),
} as const;