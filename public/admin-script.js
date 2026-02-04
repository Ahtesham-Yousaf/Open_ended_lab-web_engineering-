let allComplaints = [];

// Load complaints on page load
document.addEventListener('DOMContentLoaded', loadComplaints);

async function loadComplaints() {
    try {
        const response = await fetch('/api/admin/complaints');
        allComplaints = await response.json();
        updateStats();
        filterComplaints();
    } catch (error) {
        console.error('Error loading complaints:', error);
        alert('Failed to load complaints');
    }
}

function updateStats() {
    const pending = allComplaints.filter(c => c.status === 'pending').length;
    const inProgress = allComplaints.filter(c => c.status === 'in_progress').length;
    const resolved = allComplaints.filter(c => c.status === 'resolved').length;
    
    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('progressCount').textContent = inProgress;
    document.getElementById('resolvedCount').textContent = resolved;
    document.getElementById('totalCount').textContent = allComplaints.length;
}

function filterComplaints() {
    const serviceFilter = document.getElementById('filterService').value;
    const statusFilter = document.getElementById('filterStatus').value;
    const urgencyFilter = document.getElementById('filterUrgency').value;
    
    let filtered = allComplaints;
    
    if (serviceFilter !== 'all') {
        filtered = filtered.filter(c => c.service_type === serviceFilter);
    }
    
    if (statusFilter !== 'all') {
        filtered = filtered.filter(c => c.status === statusFilter);
    }
    
    if (urgencyFilter !== 'all') {
        filtered = filtered.filter(c => c.urgency === urgencyFilter);
    }
    
    displayComplaints(filtered);
}

function displayComplaints(complaints) {
    const tbody = document.getElementById('complaintsTableBody');
    tbody.innerHTML = '';
    
    complaints.forEach(complaint => {
        const row = document.createElement('tr');
        const date = new Date(complaint.submission_date).toLocaleDateString();
        
        row.innerHTML = `
            <td>${complaint.complaint_id}</td>
            <td>${complaint.full_name}</td>
            <td>${complaint.service_type.toUpperCase()}</td>
            <td>${complaint.complaint_type.replace(/_/g, ' ')}</td>
            <td><span class="urgency-badge urgency-${complaint.urgency}">${complaint.urgency}</span></td>
            <td><span class="status-badge status-${complaint.status.replace('_', '-')}">${complaint.status.replace('_', ' ')}</span></td>
            <td>${date}</td>
            <td>
                <button class="btn-action btn-view" onclick="viewComplaint('${complaint.complaint_id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-action btn-update" onclick="updateStatus('${complaint.complaint_id}')">
                    <i class="fas fa-edit"></i> Update
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

async function viewComplaint(complaintId) {
    try {
        const response = await fetch(`/api/complaints/${complaintId}`);
        const complaint = await response.json();
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <div class="modal-details">
                <div class="detail-item">
                    <span class="detail-label">Complaint ID:</span>
                    <span class="detail-value">${complaint.complaint_id}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Name:</span>
                    <span class="detail-value">${complaint.full_name}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Contact:</span>
                    <span class="detail-value">
                        Phone: ${complaint.phone}<br>
                        ${complaint.email ? `Email: ${complaint.email}` : ''}
                    </span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Address:</span>
                    <span class="detail-value">${complaint.address}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Service Type:</span>
                    <span class="detail-value">${complaint.service_type.toUpperCase()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Complaint Type:</span>
                    <span class="detail-value">${complaint.complaint_type.replace(/_/g, ' ')}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Urgency:</span>
                    <span class="detail-value urgency-${complaint.urgency}">${complaint.urgency.toUpperCase()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value status-${complaint.status.replace('_', '-')}">${complaint.status.replace('_', ' ').toUpperCase()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Description:</span>
                    <span class="detail-value">${complaint.description}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Submitted:</span>
                    <span class="detail-value">${new Date(complaint.submission_date).toLocaleString()}</span>
                </div>
                ${complaint.resolution_date ? `
                <div class="detail-item">
                    <span class="detail-label">Resolved:</span>
                    <span class="detail-value">${new Date(complaint.resolution_date).toLocaleString()}</span>
                </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('complaintModal').classList.remove('hidden');
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load complaint details');
    }
}

async function updateStatus(complaintId) {
    const newStatus = prompt('Enter new status (pending/in_progress/resolved/closed):');
    
    if (newStatus && ['pending', 'in_progress', 'resolved', 'closed'].includes(newStatus.toLowerCase())) {
        try {
            const response = await fetch(`/api/admin/complaints/${complaintId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus.toLowerCase() })
            });
            
            const result = await response.json();
            
            if (result.success) {
                alert('Status updated successfully');
                loadComplaints(); // Reload complaints
            } else {
                alert('Failed to update status: ' + result.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to update status');
        }
    } else if (newStatus) {
        alert('Invalid status. Please enter: pending, in_progress, resolved, or closed');
    }
}

function closeModal() {
    document.getElementById('complaintModal').classList.add('hidden');
}

function refreshComplaints() {
    loadComplaints();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('complaintModal');
    if (event.target === modal) {
        closeModal();
    }
};