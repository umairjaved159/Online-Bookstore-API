
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware to read JSON data
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl} - ${new Date().toLocaleString()}`);
    next();
});

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Online Bookstore API is Running'
    });
});
app.use(async (req, res, next) => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        next();
    } catch (error) {
        next(error);
    }
});
// Import book routes
const bookRoutes = require('./routes/books');

// Use book routes
app.use('/api/books', bookRoutes);

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(500).json({
        message: 'Internal Server Error'
    });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;