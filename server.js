require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/complaints', require('./routes/complaints.js'));
app.use('/api/admin', require('./routes/admin.js'));

// Serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/track', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'track.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API endpoint to get categories
app.get('/api/categories', async (req, res) => {
    try {
        const db = require('./config/database.js');
        const categories = await db.query('SELECT * FROM categories ORDER BY name');
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load categories'
        });
    }
});

app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`Complaint Tracking System`);
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`✅ NO PASSWORD NEEDED - Using SQLite file database`);
    console.log(`========================================`);
});