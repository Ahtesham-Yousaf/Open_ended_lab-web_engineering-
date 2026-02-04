document.addEventListener('DOMContentLoaded', function() {
    const complaintForm = document.getElementById('complaintForm');
    
    if (complaintForm) {
        complaintForm.addEventListener('submit', handleComplaintSubmit);
        initializeFormValidation();
    }
});

function initializeFormValidation() {
    const form = document.getElementById('complaintForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldName = field.name;
    let isValid = true;
    let errorMessage = '';

    switch(fieldName) {
        case 'full_name':
            if (value.length < 3) {
                isValid = false;
                errorMessage = 'Name must be at least 3 characters long';
            }
            break;
            
        case 'email':
            if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
            break;
            
        case 'phone':
            if (!/^[0-9]{10}$/.test(value)) {
                isValid = false;
                errorMessage = 'Phone number must be 10 digits';
            }
            break;
            
        case 'title':
            if (value.length < 5) {
                isValid = false;
                errorMessage = 'Title must be at least 5 characters long';
            }
            break;
            
        case 'description':
            if (value.length < 20) {
                isValid = false;
                errorMessage = 'Description must be at least 20 characters long';
            }
            break;
            
        case 'location':
            if (value.length < 5) {
                isValid = false;
                errorMessage = 'Location must be at least 5 characters long';
            }
            break;
            
        case 'category_id':
            if (!value) {
                isValid = false;
                errorMessage = 'Please select a complaint category';
            }
            break;
    }

    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError({ target: field });
    }
    
    return isValid;
}

function showFieldError(field, message) {
    clearFieldError({ target: field });
    
    field.style.borderColor = '#f44336';
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#f44336';
    errorDiv.style.fontSize = '14px';
    errorDiv.style.marginTop = '5px';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(e) {
    const field = e.target;
    field.style.borderColor = '#e0e0e0';
    
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function validateForm() {
    const form = document.getElementById('complaintForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    let isValid = true;
    
    inputs.forEach(input => {
        const fieldEvent = { target: input };
        if (!validateField(fieldEvent)) {
            isValid = false;
        }
    });
    
    return isValid;
}

async function handleComplaintSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        alert('Please fix all errors before submitting.');
        return;
    }
    
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    try {
        const submitBtn = form.querySelector('.submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        
        const response = await fetch('/api/complaints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccessMessage(result.complaintId);
            form.reset();
        } else {
            showErrorMessage(result.errors || 'Failed to submit complaint');
        }
    } catch (error) {
        console.error('Error:', error);
        showErrorMessage('An error occurred. Please try again.');
    } finally {
        const submitBtn = form.querySelector('.submit-btn');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Complaint';
    }
}

function showSuccessMessage(complaintId) {
    const formContainer = document.querySelector('.form-container');
    
    const successDiv = document.createElement('div');
    successDiv.className = 'complaint-id-display';
    successDiv.innerHTML = `
        <h3>Complaint Submitted Successfully!</h3>
        <p>Your complaint ID is:</p>
        <h2>${complaintId}</h2>
        <p>Please save this ID for tracking your complaint.</p>
        <a href="/track" class="nav-btn" style="display: inline-block; margin-top: 15px;">
            Track Your Complaint
        </a>
    `;
    
    formContainer.parentNode.insertBefore(successDiv, formContainer.nextSibling);
    
    // Scroll to show the success message
    successDiv.scrollIntoView({ behavior: 'smooth' });
}

function showErrorMessage(message) {
    const form = document.getElementById('complaintForm');
    let errorDiv = form.querySelector('.alert-error');
    
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-error';
        form.insertBefore(errorDiv, form.firstChild);
    }
    
    if (Array.isArray(message)) {
        errorDiv.innerHTML = `<strong>Error:</strong><br>${message.join('<br>')}`;
    } else {
        errorDiv.innerHTML = `<strong>Error:</strong> ${message}`;
    }
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}