const mongoose = require('mongoose');
require('dotenv').config(); // Load .env file

const dbURI = process.env.MONGODB_URI;
if(!dbURI){
  console.error('Monogodb_URL not found in ,env file');
  process.exit(1);
}

// ✅ Connect to MongoDB only once
mongoose.connect(dbURI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.log('❌ MongoDB connection error:', err));

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to ${dbURI}');
});

mongoose.connection.on('error', err => {
  console.log('Mongoose connection error: ${err}');
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Graceful shutdown
const gracefulShutdown = (msg, callback) => {
  mongoose.connection.close(() => {
    console.log('Mongoose disconnected through ${msg}');
    callback();
  });
};

process.once('SIGUSR2', () => {
  gracefulShutdown('nodemon restart', () => {
    process.kill(process.pid, 'SIGUSR2');
  });
});

process.on('SIGINT', () => {
  gracefulShutdown('app termination', () => {
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  gracefulShutdown('Heroku app shutdown', () => {
    process.exit(0);
  });
});

module.exports = mongoose;