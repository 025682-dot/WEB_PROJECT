import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import coursesRoutes from './routes/coursesRoutes.js';

const app = express();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Забагато запитів. Спробуйте трохи пізніше.'
    }
  }
});

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use(requestLogger);
app.use('/api', limiter);

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok', env: env.nodeEnv });
});

app.use('/api/v1/courses', coursesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
