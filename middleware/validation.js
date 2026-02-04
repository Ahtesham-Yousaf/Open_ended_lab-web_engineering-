const validateComplaint = (req, res, next) => {
    const { title, description, location, full_name, email, phone, category_id } = req.body;
    const errors = [];

    if (!title || title.trim().length < 5) {
        errors.push('Title must be at least 5 characters long');
    }

    if (!description || description.trim().length < 20) {
        errors.push('Description must be at least 20 characters long');
    }

    if (!location || location.trim().length < 5) {
        errors.push('Location is required (at least 5 characters)');
    }

    if (!full_name || full_name.trim().length < 3) {
        errors.push('Full name is required (at least 3 characters)');
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Invalid email format');
    }

    if (!phone || !/^[0-9]{10}$/.test(phone)) {
        errors.push('Phone number must be 10 digits');
    }

    if (!category_id) {
        errors.push('Please select a category');
    }

    if (errors.length > 0) {
        return res.status(400).json({ 
            success: false, 
            errors 
        });
    }

    next();
};

const validateStatusUpdate = (req, res, next) => {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Closed'];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status value'
        });
    }

    next();
};

module.exports = { validateComplaint, validateStatusUpdate };