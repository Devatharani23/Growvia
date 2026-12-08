import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import path from 'node:path';
import 'express-async-errors';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';
import { errorHandler } from './middleware/errors.js';
import interviewPrepRoutes from './routes/interviewPrep.js';



const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve('uploads')));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Growvia API' }));
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/api/interview-prep', interviewPrepRoutes);
app.use(errorHandler);

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(port, () => console.log(`Growvia API listening on ${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
