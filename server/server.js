import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { seedDatabase } from './seed/seedData.js';
import authRoutes from './routes/authRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import algorithmRoutes from './routes/algorithmRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import progressRoutes from './routes/progressRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'ByteSight API', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/algorithms', algorithmRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/progress', progressRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({
    message: err.message || 'Internal Server Error',
  });
});

const startServer = async () => {
  const { isEmbedded } = await connectDB();
  if (isEmbedded) {
    await seedDatabase({ connect: false, closeConnection: false, onlyIfEmpty: true });
  }
  app.listen(PORT, () => {
    console.log(`ByteSight server running on http://localhost:${PORT}`);
  });
};

startServer();
