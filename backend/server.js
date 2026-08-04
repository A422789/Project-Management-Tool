import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import crypto from 'crypto';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './src/config/db.js';
import { encryptSessionData, decryptSessionData } from './src/utils/sessionCrypto.js';
import { globalLimiter } from './src/middlewares/rateLimiter.js';
import logger from './src/utils/logger.js';

import authRoutes from './src/routes/authRoutes.js';
import projectRoutes from './src/routes/projectRoutes.js';
import taskRoutes from './src/routes/taskRoutes.js';
import commentRoutes from './src/routes/commentRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import { errorHandler } from './src/middlewares/errorMiddleware.js';

// Handle uncaught exceptions and unhandled rejections globally to prevent server crashes
process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}\nStack: ${error.stack}`);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? process.env.CLIENT_URL : 'http://localhost:5173',
    credentials: true
  }
});

// Socket.io room management
io.on('connection', (socket) => {
  socket.on('joinTask', (taskId) => {
    socket.join(`task-${taskId}`);
  });

  socket.on('leaveTask', (taskId) => {
    socket.leave(`task-${taskId}`);
  });

  socket.on('joinUser', (userId) => {
    socket.join(`user-${userId}`);
  });

  socket.on('leaveUser', (userId) => {
    socket.leave(`user-${userId}`);
  });
});

// Middlewares
app.set('trust proxy', 1);

app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? process.env.CLIENT_URL : 'http://localhost:5173',
  credentials: true
}));
app.use(cookieParser());

// Session Configuration using MongoStore with encryption
const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGO_URI,
  collectionName: 'sessions',
  serialize: (sessionData) => {
    const dataStr = JSON.stringify(sessionData);
    const encrypted = encryptSessionData(dataStr, process.env.SESSION_SECRET || 'fallback-secret-key-1234567890123456');
    return { data: encrypted };
  },
  unserialize: (storedData) => {
    if (storedData && storedData.data) {
      const decrypted = decryptSessionData(storedData.data, process.env.SESSION_SECRET || 'fallback-secret-key-1234567890123456');
      return JSON.parse(decrypted);
    }
    return storedData;
  }
});

// Handle session store connection errors to prevent server crash
sessionStore.on('error', (err) => {
  logger.error(`Session store connection error: ${err.message}`);
});

app.use(
  session({
    genid: (req) => crypto.randomUUID(),
    secret: process.env.SESSION_SECRET || 'fallback-secret-key-1234567890123456',
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global Rate Limiter
app.use(globalLimiter);

// Attach Socket.io to request object
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use('/projects/:projectId/tasks', taskRoutes);
app.use('/projects/:projectId/tasks/:taskId/comments', commentRoutes);
app.use('/notifications', notificationRoutes);

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running smoothly' });
});

// Centralized error handling middleware
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5000;
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
