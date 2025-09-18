const mongoose = require('mongoose');

const mongoURI = process.env.MONGODB_URI

// const mongoURI = 'mongodb://127.0.0.1:27017/inotebook'; // add DB name here

// Function to connect to MongoDB
const connectToMongo = async () => {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
  }
};

module.exports = connectToMongo;
