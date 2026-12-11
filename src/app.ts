import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import loansRouter from './routes/loans';
import membersRouter from './routes/members';
import toolsRouter from './routes/tools';

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/tools', toolsRouter);
  app.use('/members', membersRouter);
  app.use('/loans', loansRouter);

  app.use(errorHandler);

  return app;
}
