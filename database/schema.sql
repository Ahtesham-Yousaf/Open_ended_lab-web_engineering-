CREATE DATABASE IF NOT EXISTS complaints_db;
USE complaints_db;

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Complaints table
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id VARCHAR(20) UNIQUE NOT NULL,
    category_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(300) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    status ENUM('Pending', 'In Progress', 'Resolved', 'Closed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Insert default categories
INSERT INTO categories (name, description) VALUES
('Street Light Faults', 'Issues related to street lighting'),
('Garbage Collection', 'Problems with garbage collection and disposal'),
('Water Supply', 'Water-related issues and complaints'),
('Road Damage', 'Road repairs and maintenance issues'),
('Drainage Problems', 'Drainage and sewage issues'),
('Noise Pollution', 'Noise complaints'),
('Other', 'Other community issues');

-- Sample data (optional)
INSERT INTO complaints (complaint_id, category_id, title, description, location, full_name, email, phone, status) VALUES
('CMP-2023-001', 1, 'Street Light Not Working', 'Street light near main road not working for 3 days', 'Main Road, Sector 5', 'John Doe', 'john@example.com', '1234567890', 'Resolved'),
('CMP-2023-002', 2, 'Garbage Not Collected', 'Garbage not collected for 5 days in our area', 'Park Street, Block B', 'Jane Smith', 'jane@example.com', '0987654321', 'In Progress'),
('CMP-2023-003', 3, 'Water Leakage', 'Continuous water leakage on street', 'River View Colony', 'Bob Wilson', 'bob@example.com', '1122334455', 'Pending');