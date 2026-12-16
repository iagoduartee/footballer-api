import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const PRODUCTION_ORIGINS = [
  'https://footballer-ui.onrender.com',
  'https://footballer-ui.vercel.app',
];

function parseHostname(origin: string): string | null {
  try {
    return new URL(origin).hostname;
  } catch {
    return null;
  }
}

function isLocalDevHostname(hostname: string): boolean {
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return true;
  }

  // Private network ranges — LAN IP can change without updating this file.
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }

  return false;
}

function isAllowedOrigin(origin: string, isProduction: boolean): boolean {
  if (PRODUCTION_ORIGINS.includes(origin)) {
    return true;
  }

  if (isProduction) {
    return false;
  }

  const hostname = parseHostname(origin);
  return hostname !== null && isLocalDevHostname(hostname);
}

export function buildCorsOptions(): CorsOptions {
  const isProduction = process.env.NODE_ENV === 'production';
  const extraOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (extraOrigins.includes(origin) || isAllowedOrigin(origin, isProduction)) {
        callback(null, true);
        return;
      }

      callback(null, false);
    },
  };
}
