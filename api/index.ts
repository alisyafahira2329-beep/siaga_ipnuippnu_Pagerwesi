import express from 'express';
import { createApiRouter } from '../backend/routes.js';

const app = express();
app.set('trust proxy', 1);
app.use('/api', createApiRouter());

export default app;
