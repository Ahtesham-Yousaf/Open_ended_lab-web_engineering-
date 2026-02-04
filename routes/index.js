const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Complaint Tracking System API',
        endpoints: {
            submit: 'POST /api/complaints',
            track: 'GET /api/complaints/track/:id',
            admin: 'GET /api/admin/complaints',
            categories: 'GET /api/categories'
        }
    });
});

module.exports = router;