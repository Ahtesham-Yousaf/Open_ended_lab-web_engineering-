const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const { validateComplaint } = require('../../database/middleware/validation');

// Generate unique complaint ID
function generateComplaintId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `CMP-${new Date().getFullYear()}-${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`;
}

// Submit a new complaint
router.post('/', validateComplaint, async (req, res) => {
    try {
        const { title, description, location, full_name, email, phone, category_id } = req.body;
        const complaintId = generateComplaintId();
        
        const [result] = await db.execute(
            `INSERT INTO complaints (complaint_id, title, description, location, full_name, email, phone, category_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [complaintId, title, description, location, full_name, email || null, phone, category_id]
        );
        
        res.status(201).json({
            success: true,
            message: 'Complaint submitted successfully',
            complaintId: complaintId,
            data: {
                id: result.insertId,
                complaintId: complaintId
            }
        });
    } catch (error) {
        console.error('Error submitting complaint:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit complaint',
            error: error.message
        });
    }
});

// Get all complaints (for tracking page)
router.get('/', async (req, res) => {
    try {
        const [complaints] = await db.execute(`
            SELECT c.*, cat.name as category_name 
            FROM complaints c
            LEFT JOIN categories cat ON c.category_id = cat.id
            ORDER BY c.created_at DESC
            LIMIT 50
        `);
        
        res.json({
            success: true,
            data: complaints
        });
    } catch (error) {
        console.error('Error fetching complaints:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch complaints',
            error: error.message
        });
    }
});

// Get specific complaint by ID
router.get('/:id', async (req, res) => {
    try {
        const [complaints] = await db.execute(`
            SELECT c.*, cat.name as category_name 
            FROM complaints c
            LEFT JOIN categories cat ON c.category_id = cat.id
            WHERE c.id = ?
        `, [req.params.id]);
        
        if (complaints.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }
        
        res.json({
            success: true,
            data: complaints[0]
        });
    } catch (error) {
        console.error('Error fetching complaint:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch complaint',
            error: error.message
        });
    }
});

// Track complaint by complaint ID
router.get('/track/:complaintId', async (req, res) => {
    try {
        const [complaints] = await db.execute(`
            SELECT c.*, cat.name as category_name 
            FROM complaints c
            LEFT JOIN categories cat ON c.category_id = cat.id
            WHERE c.complaint_id = ?
        `, [req.params.complaintId]);
        
        if (complaints.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }
        
        res.json({
            success: true,
            data: complaints[0]
        });
    } catch (error) {
        console.error('Error tracking complaint:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to track complaint',
            error: error.message
        });
    }
});

// Get all categories
router.get('/categories/all', async (req, res) => {
    try {
        const [categories] = await db.execute('SELECT * FROM categories ORDER BY name');
        
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        });
    }
});

module.exports = router;