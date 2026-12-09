import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const port = Number(process.env.PORT || 3001);
if (Number.isNaN(port) || port <= 0) {
  throw new Error('Некоректне значення змінної середовища PORT');
}

export const env = {
  port,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 100)
};
