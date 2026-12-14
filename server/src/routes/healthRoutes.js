import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (_req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    status: 'ok',
    service: 'ExpenseFlow API',
    database: DB_STATES[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

export default router;
