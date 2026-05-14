// Initialize reports when page is shown
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('[id$="Page"]').forEach(page => {
        page.classList.add('hidden');
    });

    // Show the selected page
    document.getElementById(pageId).classList.remove('hidden');

    // Initialize charts if showing dashboard
    if (pageId === 'dashboardPage') {
        initDashboardCharts();
    }

    // Load reports if showing reports page
    if (pageId === 'reportsPage') {
        loadReports();
    }
}

// Helper: reset all input fields in a form
function resetForm(formId) {
    const form = document.getElementById(formId);
    form.reset(); // clears all inputs
}

// Login/Register Tabs
document.getElementById('loginTab').addEventListener('click', function() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginTab').classList.add('bg-white', 'shadow-sm', 'text-blue-600');
    document.getElementById('registerTab').classList.remove('bg-white', 'shadow-sm', 'text-blue-600');
    
    // Clear the register form when leaving it
    resetForm('registerForm');
});

document.getElementById('registerTab').addEventListener('click', function() {
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerTab').classList.add('bg-white', 'shadow-sm', 'text-blue-600');
    document.getElementById('loginTab').classList.remove('bg-white', 'shadow-sm', 'text-blue-600');
    
    // Clear the login form when leaving it
    resetForm('loginForm');
});

// Password strength for reset form
const resetPasswordInput = document.querySelector('#forgotPasswordForm input[name="new_password"]');
const resetStrengthBar = document.querySelector('#resetPasswordStrength div');
const resetStrengthText = document.getElementById('resetPasswordStrengthText');

resetPasswordInput.addEventListener('input', () => {
    const password = resetPasswordInput.value;
    let strength = 0;
    if (password.length >= 8) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/[0-9]/.test(password)) strength += 20;
    if (/[^A-Za-z0-9]/.test(password)) strength += 20;
    resetStrengthBar.style.width = strength + "%";
    if (strength < 40) {
        resetStrengthBar.style.background = "red";
        resetStrengthText.textContent = "Weak";
    } else if (strength < 80) {
        resetStrengthBar.style.background = "orange";
        resetStrengthText.textContent = "Medium";
    } else {
        resetStrengthBar.style.background = "green";
        resetStrengthText.textContent = "Strong";
    }
});

// Forgot Password Modal
const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
const forgotPasswordModal = document.getElementById('forgotPasswordModal');
const closeForgotModal = document.getElementById('closeForgotModal');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');

forgotPasswordBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetForm('forgotPasswordForm'); // clear old data
    forgotPasswordModal.classList.remove('hidden');
});

closeForgotModal.addEventListener('click', () => {
    forgotPasswordModal.classList.add('hidden');
});

forgotPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(forgotPasswordForm);
    const payload = {
        full_name: formData.get('full_name'),
        email: formData.get('email'),
        new_password: formData.get('new_password'),
        confirm_password: formData.get('confirm_password')
    };
    try {
        const res = await fetch('/api/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            alert('Password reset successfully! Please log in with your new password.');
            forgotPasswordModal.classList.add('hidden');
            forgotPasswordForm.reset();
        } else {
            alert(data.error || 'Failed to reset password.');
        }
    } catch (err) {
        console.error(err);
        alert('An error occurred. Please try again.');
    }
});

// Login Form Submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            showPage('dashboardPage'); // redirect to dashboard
            // Update user name in UI
            document.querySelectorAll('.user-name').forEach(el => {
                el.textContent = data.user.name;
            });
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (err) {
        console.error(err);
        alert('An error occurred.');
    }
});

// Register Form Submission
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
        full_name: formData.get('full_name'),
        email: formData.get('email'),
        password: formData.get('password'),
        confirm_password: formData.get('confirm_password')
    };
    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            alert('Registration successful! Please log in.');
            document.getElementById('loginTab').click(); // switch to login tab
            e.target.reset();
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (err) {
        console.error(err);
        alert('An error occurred.');
    }
});

// Generate Strong Password for Reset Form
document.getElementById('generateResetPassword').addEventListener('click', () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
    let password = "";
    for (let i = 0; i < 12; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    const newPassInput = document.querySelector('#forgotPasswordForm input[name="new_password"]');
    const confirmPassInput = document.querySelector('#forgotPasswordForm input[name="confirm_password"]');
    newPassInput.value = password;
    confirmPassInput.value = password;
    // Update strength bar instantly
    updatePasswordStrengthCustom(password, 'resetPasswordStrength', 'resetPasswordStrengthText');
});

function updatePasswordStrengthCustom(password, barId, textId) {
    const strengthBar = document.getElementById(barId).firstElementChild;
    const strengthText = document.getElementById(textId);
    if (!password || password.length === 0) {
        strengthBar.style.width = "0%";
        strengthText.textContent = "Password Strength: None";
        return;
    }
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    if (strength < 3) {
        strengthBar.style.width = "33%";
        strengthBar.style.background = "red";
        strengthText.textContent = "Password Strength: Weak";
    } else if (strength < 5) {
        strengthBar.style.width = "66%";
        strengthBar.style.background = "orange";
        strengthText.textContent = "Password Strength: Medium";
    } else {
        strengthBar.style.width = "100%";
        strengthBar.style.background = "green";
        strengthText.textContent = "Password Strength: Strong";
    }
}

// Real-time password validation
document.querySelectorAll('input[type="password"]').forEach(input => {
    input.addEventListener('input', function() {
        const password = this.value;
        const strengthDiv = document.getElementById('passwordStrength');
        const strengthText = document.getElementById('strengthText');
        const strengthBar = document.getElementById('strengthBar');
        const suggestionsList = document.getElementById('passwordSuggestions');
        
        if (password.length > 0) {
            strengthDiv.classList.remove('hidden');
            
            // Check password strength (simplified version)
            let strength = 0;
            let suggestions = [];
            
            if (password.length >= 8) strength += 20;
            else suggestions.push("At least 8 characters");
            
            if (/[A-Z]/.test(password)) strength += 20;
            else suggestions.push("One uppercase letter");
            
            if (/[a-z]/.test(password)) strength += 20;
            else suggestions.push("One lowercase letter");
            
            if (/[0-9]/.test(password)) strength += 20;
            else suggestions.push("One number");
            
            if (/[^A-Za-z0-9]/.test(password)) strength += 20;
            else suggestions.push("One special character");
            
            // Update UI
            strengthBar.style.width = strength + '%';
            
            if (strength < 40) {
                strengthText.textContent = "Weak";
                strengthBar.className = "bg-red-600 h-1.5 rounded-full";
            } else if (strength < 80) {
                strengthText.textContent = "Medium";
                strengthBar.className = "bg-yellow-500 h-1.5 rounded-full";
            } else {
                strengthText.textContent = "Strong";
                strengthBar.className = "bg-green-600 h-1.5 rounded-full";
            }
            
            // Update suggestions
            suggestionsList.innerHTML = '';
            if (suggestions.length > 0) {
                suggestions.forEach(suggestion => {
                    const li = document.createElement('li');
                    li.textContent = suggestion;
                    suggestionsList.appendChild(li);
                });
            } else {
                suggestionsList.innerHTML = '<li>Password meets all requirements</li>';
            }
        } else {
            strengthDiv.classList.add('hidden');
        }
    });
});

// Toggle password visibility
document.addEventListener('click', function(e) {
    if (e.target.closest('.toggle-password')) {
        const button = e.target.closest('.toggle-password');
        const input = button.previousElementSibling;
        const icon = button.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
});

// Auto-fill confirm password when generating strong password
document.getElementById('strongPasswordSuggestion').addEventListener('click', function() {
    fetch('/api/generate-password')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const registerForm = document.getElementById('registerForm');
                const passwordInputs = registerForm.querySelectorAll('input[type="password"]');
                
                passwordInputs[0].value = data.password; // Password
                passwordInputs[1].value = data.password; // Confirm Password
                
                const event = new Event('input', { bubbles: true });
                passwordInputs[0].dispatchEvent(event);
                passwordInputs[1].dispatchEvent(event);
            }
        })
        .catch(error => {
            console.error('Error generating password:', error);
        });
});

// Logout Button
document.getElementById('logoutBtn').addEventListener('click', async function(e) {
    e.preventDefault();
    
    try {
        const response = await fetch('/api/logout', { method: 'POST' });
        const data = await response.json();
        
        if (data.success) {
            showPage('loginPage');
        }
    } catch (error) {
        console.error('Error:', error);
        showPage('loginPage');
    }
});

// Check authentication status on page load
document.addEventListener('DOMContentLoaded', function() {
    // Only setup folder upload
    setupFolderUpload();
    fetch('/api/check-auth')
        .then(response => response.json())
        .then(data => {
            if (data.authenticated) {
                showPage('dashboardPage');
                initDashboardCharts();
                loadRecentSegmentations();
                // Update UI with user info
                document.querySelectorAll('.user-name').forEach(el => {
                    el.textContent = data.user.name;
                });
            }
        })
        .catch(error => {
            console.error('Error checking auth status:', error);
        });
    
    // Setup file uploads
    setupFileUpload('segmentationUpload', 'segmentationDropZone', 'segmentationResults', 'segmentation');
});

// Profile Dropdown
document.getElementById('profileDropdown').addEventListener('click', function() {
    document.getElementById('profileMenu').classList.toggle('hidden');
});

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const profileDropdown = document.getElementById('profileDropdown');
    const profileMenu = document.getElementById('profileMenu');
    
    if (!profileDropdown.contains(event.target) && !profileMenu.contains(event.target)) {
        profileMenu.classList.add('hidden');
    }
});

// Setup folder upload (call this on page load)
function setupFolderUpload() {
    const folderInput = document.getElementById('folderUpload');
    const folderDropZone = document.getElementById('folderDropZone');
    const resultsContainer = document.getElementById('segmentationResults');

    folderDropZone.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') {
            folderInput.click();
        }
    });

    folderInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFolderUpload(e.target.files, resultsContainer);
        }
    });

    // Drag and drop for folders
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        folderDropZone.addEventListener(eventName, preventDefaults, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        folderDropZone.addEventListener(eventName, () => {
            folderDropZone.classList.add('drag-over', 'border-blue-400', 'bg-blue-50');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        folderDropZone.addEventListener(eventName, () => {
            folderDropZone.classList.remove('drag-over', 'border-blue-400', 'bg-blue-50');
        }, false);
    });

    folderDropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            handleFolderUpload(files, resultsContainer);
        }
    }, false);

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
}

function handleFolderUpload(files, resultsContainer) {
    // Check if this looks like a BraTS folder
    let hasBratsFiles = false;
    const fileNames = Array.from(files).map(f => f.name.toLowerCase());
    
    // Check for BraTS file patterns
    const hasFlair = fileNames.some(f => f.includes('flair') && (f.endsWith('.nii') || f.endsWith('.nii.gz')));
    const hasT1ce = fileNames.some(f => f.includes('t1ce') && (f.endsWith('.nii') || f.endsWith('.nii.gz')));
    
    if (hasFlair && hasT1ce) {
        hasBratsFiles = true;
    } else if (files.length === 1 && files[0].name.toLowerCase().endsWith('.zip')) {
        // If it's a zip file, assume it contains BraTS data
        hasBratsFiles = true;
    }

    if (!hasBratsFiles) {
        showNotification('Selected files do not appear to be BraTS format. Please select a folder containing flair.nii and t1ce.nii files, or a BraTS zip archive.', 'error');
        return;
    }

    // Store folder information for PDF generation
    const folderInfo = {
        files: Array.from(files).map(f => ({
            name: f.name,
            path: f.webkitRelativePath || f.name,
            size: f.size,
            type: f.type
        })),
        timestamp: new Date().toISOString(),
        fileCount: files.length,
        hasFlair: hasFlair,
        hasT1ce: hasT1ce
    };
    
    sessionStorage.setItem('currentCaseInfo', JSON.stringify(folderInfo));

    // Show loading state
    resultsContainer.innerHTML = `
        <div class="text-center py-8">
            <div class="loading-spinner mb-4"></div>
            <p class="text-gray-600 font-medium">Processing Patient Data...</p>
            <p class="text-gray-500 text-sm mt-2">Processing ${files.length} files. This may take 2-3 minutes.</p>
            <p class="text-gray-400 text-xs mt-1">Please do not close the browser during processing.</p>
            <div class="mt-4 text-blue-600 text-sm" id="progressText">Initializing...</div>
            
            <!-- File List Preview -->
            <div class="mt-6 max-w-2xl mx-auto">
                <p class="text-gray-700 font-medium mb-3">Files detected:</p>
                <div class="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
                        ${Array.from(files).slice(0, 10).map(file => `
                            <div class="flex items-center text-sm">
                                <i class="fas fa-file-medical text-blue-500 mr-2"></i>
                                <span class="truncate">${file.name}</span>
                            </div>
                        `).join('')}
                        ${files.length > 10 ? `
                            <div class="text-gray-500 text-sm">
                                + ${files.length - 10} more files...
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        </div>
    `;

    // Create FormData and add files
    const formData = new FormData();
    Array.from(files).forEach(file => {
        formData.append('folder', file);
    });

    // Upload to patient folder endpoint with NO timeout (let the backend handle it)
    console.log("Starting folder upload...");

    // Update progress text periodically
    let progressStates = [
        "Reading MRI files...",
        "Preprocessing data...",
        "Running segmentation model...",
        "Calculating tumor volumes...",
        "Generating visualizations...",
        "Finalizing results..."
    ];

    let progressIndex = 0;
    const progressInterval = setInterval(() => {
        const progressElement = document.getElementById('progressText');
        if (progressElement) {
            progressElement.textContent = progressStates[progressIndex];
            progressIndex = (progressIndex + 1) % progressStates.length;
        }
    }, 8000); // Update every 8 seconds

    fetch('/api/upload/patient-folder', {
        method: 'POST',
        body: formData
        // Remove timeout - let the request complete naturally
    })
    .then(response => {
        console.log("Got response:", response.status);
        
        if (!response.ok) {
            // Try to get error message from response
            return response.json().then(errorData => {
                throw new Error(errorData.error || `Server error: ${response.status}`);
            }).catch(() => {
                throw new Error(`Server error: ${response.status}`);
            });
        }
        
        return response.json();
    })
    .then(data => {
        console.log('Response data received:', data);
        
        if (data.success) {
            console.log('Processing successful, displaying results...');
            
            // Store the complete response data including PDF info
            sessionStorage.setItem('lastProcessedData', JSON.stringify(data));
            
            displayPatientFolderResults(data, resultsContainer);
            
            if (data.pdf_saved) {
                showNotification('Patient folder processed successfully! PDF report automatically saved.', 'success');
            } else {
                showNotification('Patient folder processed successfully!', 'success');
            }
            
            // Add to recent segmentations
            addToRecentSegmentations(data);
        } else {
            throw new Error(data.error || 'Unknown error occurred');
        }
    })
    .catch(error => {
        console.error('Folder upload error:', error);
        
        let errorMessage = 'Error processing patient data. ';
        
        if (error.name === 'AbortError') {
            errorMessage += 'Request was aborted. The processing might be taking too long. Please try again with a smaller dataset.';
        } else if (error.message.includes('413')) {
            errorMessage += 'File too large. Maximum upload size is 100MB.';
        } else if (error.message.includes('500')) {
            errorMessage += 'Server internal error. Please try again.';
        } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
            errorMessage += 'Network connection lost. Please check your internet connection and try again.';
        } else {
            errorMessage += error.message;
        }
        
        showNotification(errorMessage, 'error');
        resultsContainer.innerHTML = `
            <div class="text-center text-red-600 py-8">
                <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
                <p class="font-medium">Processing Failed</p>
                <p class="text-sm mt-2">${errorMessage}</p>
                <p class="text-xs mt-2 text-gray-600">Check browser console for detailed error information</p>
                <button onclick="retryUpload()" class="mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200">
                    Retry Upload
                </button>
                <button onclick="clearUpload()" class="mt-2 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-200 ml-2">
                    Clear & Start Over
                </button>
            </div>
        `;
    })
    .finally(() => {
        // Clear progress interval when done
        clearInterval(progressInterval);
    });

    // Clear interval after 5 minutes max (safety net)
    setTimeout(() => clearInterval(progressInterval), 300000);
}

// Simple retry function
function retryUpload() {
    const folderInput = document.getElementById('folderUpload');
    const resultsContainer = document.getElementById('segmentationResults');
    
    if (folderInput.files.length > 0) {
        handleFolderUpload(folderInput.files, resultsContainer);
    } else {
        showNotification('Please select files again.', 'error');
    }
}

// Clear upload and start over
function clearUpload() {
    const folderInput = document.getElementById('folderUpload');
    const resultsContainer = document.getElementById('segmentationResults');
    const additionalResults = document.getElementById('additionalResults');
    
    // Clear file input
    folderInput.value = '';
    
    // Clear results
    resultsContainer.innerHTML = `
        <p class="text-gray-500 text-center">Upload a patient folder to see 3D segmentation results</p>
    `;
    
    // Hide additional results
    additionalResults.classList.add('hidden');
    
    // Clear stored data
    sessionStorage.removeItem('currentCaseInfo');
    sessionStorage.removeItem('lastProcessedData');
    
    showNotification('Upload cleared. Ready for new folder upload.', 'info');
}

// Enhanced notification system
function showNotification(message, type = 'info') {
    // Remove any existing notifications
    document.querySelectorAll('.custom-notification').forEach(notification => {
        notification.remove();
    });

    const notification = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' :
                   type === 'error' ? 'bg-red-500' :
                   type === 'warning' ? 'bg-yellow-500' :
                   'bg-blue-500';

    const icon = type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                type === 'warning' ? 'fa-exclamation-triangle' :
                'fa-info-circle';

    notification.className = `custom-notification fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-0`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${icon} mr-3"></i>
            <span class="flex-1">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200 focus:outline-none">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

function displaySegmentationResults(data, container) {
    const result = data.result;
    
    // Create a more informative results display
    container.innerHTML = `
        <div class="space-y-6">
            <!-- Case Info -->
            <div class="bg-blue-50 rounded-lg p-4">
                <div class="flex items-center justify-between">
                    <div>
                        <h4 class="font-semibold text-blue-800">Case: ${data.case_id}</h4>
                        <p class="text-blue-600 text-sm">Completed: ${new Date().toLocaleString()}</p>
                    </div>
                    <div class="text-right">
                        <span class="px-3 py-1 rounded-full ${result.tumor_area > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'} text-sm font-medium">
                            ${result.tumor_area > 0 ? 'Tumor Detected' : 'No Tumor Found'}
                        </span>
                    </div>
                </div>
            </div>
            
            <!-- Segmentation Legend -->
            <div class="segmentation-legend">
                <div class="legend-item">
                    <div class="legend-color color-background"></div>
                    <span>Background</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color color-necrotic"></div>
                    <span>Necrotic</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color color-edema"></div>
                    <span>Edema</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color color-enhancing"></div>
                    <span>Enhancing</span>
                </div>
            </div>
            
            <!-- Image Results Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="text-center">
                    <p class="text-sm text-gray-600 mb-2 font-medium">Original MRI</p>
                    <img src="${result.original_image}" alt="Original MRI" 
                         class="rounded-lg shadow-md w-full h-48 object-cover border-2 border-gray-200">
                </div>
                <div class="text-center">
                    <p class="text-sm text-gray-600 mb-2 font-medium">Segmentation Overlay</p>
                    <img src="${result.segmented_image}" alt="Segmented MRI" 
                         class="rounded-lg shadow-md w-full h-48 object-cover border-2 border-blue-200">
                </div>
                <div class="text-center">
                    <p class="text-sm text-gray-600 mb-2 font-medium">Tumor Mask</p>
                    <img src="${result.mask_image}" alt="Segmentation Mask" 
                         class="rounded-lg shadow-md w-full h-48 object-cover border-2 border-red-200">
                </div>
            </div>
            
            <!-- Quick Stats -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="bg-white rounded-lg p-3 text-center border border-gray-200">
                    <p class="text-2xl font-bold text-blue-600">${result.tumor_area}</p>
                    <p class="text-xs text-gray-600">Tumor Area (mm²)</p>
                </div>
                <div class="bg-white rounded-lg p-3 text-center border border-gray-200">
                    <p class="text-2xl font-bold text-green-600">${(result.confidence * 100).toFixed(1)}%</p>
                    <p class="text-xs text-gray-600">Confidence</p>
                </div>
                <div class="bg-white rounded-lg p-3 text-center border border-gray-200">
                    <p class="text-2xl font-bold text-purple-600">${result.circularity}</p>
                    <p class="text-xs text-gray-600">Circularity</p>
                </div>
                <div class="bg-white rounded-lg p-3 text-center border border-gray-200">
                    <p class="text-2xl font-bold text-orange-600">${result.eccentricity}</p>
                    <p class="text-xs text-gray-600">Eccentricity</p>
                </div>
            </div>
        </div>
    `;
}

function validateFile(file) {
    const maxSize = 15 * 1024 * 1024; // 15MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/octet-stream'];
    
    if (file.size > maxSize) {
        showNotification('File too large. Maximum size is 15MB.', 'error');
        return false;
    }
    
    if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.nii') && !file.name.toLowerCase().endsWith('.nii.gz')) {
        showNotification('Invalid file type. Please upload JPG, PNG, or NIfTI files.', 'error');
        return false;
    }
    
    return true;
}

// Chatbot functionality
// Open / Close Chatbot
function openChatbot() {
    document.getElementById('chatbotWindow').classList.remove('hidden');
}

function closeChatbot() {
    document.getElementById('chatbotWindow').classList.add('hidden');
}

document.getElementById('chatbotToggle').addEventListener('click', function () {
    const chatbotWindow = document.getElementById('chatbotWindow');
    chatbotWindow.classList.toggle('hidden');
});

document.getElementById('chatbotClose').addEventListener('click', closeChatbot);

// Send Message
const sendBtn = document.getElementById("chatbotSend");
const inputField = document.getElementById("chatbotInput");
const messageContainer = document.getElementById("chatbotMessages");

sendBtn.addEventListener("click", sendMessage);
inputField.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});

function sendMessage() {
    const message = inputField.value.trim();
    if (message === "") return;

    // Add User Message
    const userMessage = document.createElement("div");
    userMessage.className = "mb-4 flex justify-end";
    userMessage.innerHTML = `
        <div class="bg-teal-600 text-white rounded-lg p-3 max-w-xs">
            <p class="text-sm">${message}</p>
        </div>
    `;
    messageContainer.appendChild(userMessage);

    inputField.value = "";

    // Bot Reply after delay
    setTimeout(() => {
        const botReply = generateBotReply(message);

        const botMessage = document.createElement("div");
        botMessage.className = "mb-4";
        botMessage.innerHTML = `
            <div class="bg-blue-50 rounded-lg p-3 max-w-xs">
                <p class="text-sm">${botReply}</p>
            </div>
        `;
        messageContainer.appendChild(botMessage);

        messageContainer.scrollTop = messageContainer.scrollHeight;
    }, 800);
}

// Brain Tumor Related Basic AI Logic
function generateBotReply(message) {
    const msg = message.toLowerCase();

    if (msg.includes("headache")) {
        return "Persistent headaches can be a symptom of a brain tumor, especially if they worsen over time. Please consult a neurologist for proper evaluation.";
    }
    else if (msg.includes("symptoms")) {
        return "Common brain tumor symptoms include headaches, seizures, vision problems, nausea, and personality changes.";
    }
    else if (msg.includes("mri")) {
        return "MRI scan is the most effective imaging technique to detect and segment brain tumors accurately.";
    }
    else if (msg.includes("treatment")) {
        return "Brain tumor treatments may include surgery, radiation therapy, chemotherapy, or targeted therapy depending on tumor type.";
    }
    else {
        return "I recommend consulting a medical professional for accurate diagnosis. You may describe your symptoms in more detail.";
    }
}

// Initialize dashboard charts
async function initDashboardCharts() {
    try {
        console.log("🔄 Initializing dashboard...");
        
        // Fetch real data from backend
        const [statsResponse, chartResponse, recentResponse] = await Promise.all([
            fetch('/api/dashboard/stats'),
            fetch('/api/dashboard/chart-data'),
            fetch('/api/dashboard/recent-segmentations')
        ]);
        
        const statsData = await statsResponse.json();
        const chartData = await chartResponse.json();
        const recentData = await recentResponse.json();
        
        console.log("📊 Dashboard data loaded:", { statsData, chartData, recentData });

        if (statsData.success) {
            updateDashboardStats(statsData.stats);
        } else {
            console.error("❌ Failed to load stats:", statsData);
        }
        
        if (chartData.success) {
            createCharts(chartData);
        } else {
            console.error("❌ Failed to load chart data:", chartData);
        }
        
        if (recentData.success) {
            loadRecentSegmentations(recentData.reports);
        } else {
            console.error("❌ Failed to load recent segmentations:", recentData);
        }
        
    } catch (error) {
        console.error('❌ Error loading dashboard data:', error);
        // Fallback to mock data if API fails
        loadFallbackData();
    }
}

function updateDashboardStats(stats) {
    // Update the stats cards with real data
    const cards = document.querySelectorAll('.bg-white.rounded-xl.shadow-sm.p-6');
    
    if (cards.length >= 4) {
        cards[0].querySelector('p.text-2xl').textContent = stats.total_scans.toLocaleString();
        cards[1].querySelector('p.text-2xl').textContent = stats.tumors_detected.toLocaleString();
        cards[2].querySelector('p.text-2xl').textContent = stats.accuracy_rate + '%';
        cards[3].querySelector('p.text-2xl').textContent = stats.avg_processing_time + 's';
    }
}

function createCharts(chartData) {
    console.log("📊 Chart data received:", chartData);
    
    // Line chart - Cases over time
    const lineCtx = document.getElementById('lineChart')?.getContext('2d');
    if (lineCtx && chartData.line_chart) {
        // Destroy existing chart if it exists
        if (window.lineChartInstance) {
            window.lineChartInstance.destroy();
        }
        
        window.lineChartInstance = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: chartData.line_chart.labels,
                datasets: [{
                    label: 'MRI Scans Analyzed',
                    data: chartData.line_chart.data,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // Performance chart
    const perfCtx = document.getElementById('performanceChart')?.getContext('2d');
    if (perfCtx && chartData.performance_data) {
        // Destroy existing chart if it exists
        if (window.perfChartInstance) {
            window.perfChartInstance.destroy();
        }
        
        window.perfChartInstance = new Chart(perfCtx, {
            type: 'bar',
            data: {
                labels: ['Dice Score', 'Precision', 'Recall', 'Specificity'],
                datasets: [{
                    label: 'Segmentation Metrics',
                    data: chartData.performance_data,
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(139, 92, 246, 0.8)'
                    ],
                    borderColor: [
                        'rgb(59, 130, 246)',
                        'rgb(16, 185, 129)',
                        'rgb(245, 158, 11)',
                        'rgb(139, 92, 246)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1.0,
                        ticks: {
                            callback: function(value) {
                                return (value * 100) + '%';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + (context.parsed.y * 100).toFixed(1) + '%';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Load recent segmentations for dashboard
function loadRecentSegmentations(reports) {
    const tbody = document.getElementById('recentSegmentations');
    tbody.innerHTML = '';

    if (!reports || reports.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="py-4 text-center text-gray-500">
                    No recent segmentations. Upload your first MRI scan to get started.
                </td>
            </tr>
        `;
        return;
    }

    // Show only first 3 reports for dashboard
    const displayReports = reports.slice(0, 3);
    
    displayReports.forEach(item => {
        const row = document.createElement('tr');
        row.className = 'border-b border-gray-100 hover:bg-gray-50';
        
        const status = item.has_tumor ? 'Positive' : 'Negative';
        const statusClass = item.has_tumor ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
        
        row.innerHTML = `
            <td class="py-3 px-4 font-medium text-blue-600">${item.case_id}</td>
            <td class="py-3 px-4 text-gray-600">${formatDate(item.date)}</td>
            <td class="py-3 px-4">
                <span class="px-2 py-1 ${statusClass} rounded-full text-xs font-medium">
                    ${status}
                </span>
            </td>
            <td class="py-3 px-4 text-gray-600">
                ${item.has_tumor ? (item.tumor_area ? item.tumor_area.toFixed(1) + ' mm³' : 'Tumor detected') : 'No tumor'}
            </td>
            <td class="py-3 px-4 text-gray-600">${(item.confidence * 100).toFixed(1)}%</td>
            <td class="py-3 px-4">
                <button class="text-blue-600 hover:underline text-sm" onclick="showPage('reportsPage')">
                    View Report
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    // If there are more than 3 reports, show a "View All" row
    if (reports.length > 3) {
        const viewAllRow = document.createElement('tr');
        viewAllRow.innerHTML = `
            <td colspan="6" class="py-3 px-4 text-center">
                <button onclick="showPage('reportsPage')" 
                        class="text-blue-600 hover:text-blue-800 font-medium text-sm">
                    View all ${reports.length} reports →
                </button>
            </td>
        `;
        tbody.appendChild(viewAllRow);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function loadFallbackData() {
    // Only use if API calls fail
    console.log('Using fallback data');
    updateDashboardStats({
        total_scans: 0,
        tumors_detected: 0,
        accuracy_rate: 0,
        avg_processing_time: 0
    });
    
    const tbody = document.getElementById('recentSegmentations');
    tbody.innerHTML = `
        <tr>
            <td colspan="5" class="py-4 text-center text-gray-500">
                Unable to load recent segmentations. Please check your connection.
            </td>
        </tr>
    `;
}

function addToRecentSegmentations(data) {
    // The data is now automatically saved to database and will be fetched on page reload
    console.log('Segmentation completed:', data.case_id);
    displayPatientFolderResults(data, document.getElementById("segmentationResults"));
    // Refresh the dashboard to show new data
    if (!document.getElementById('dashboardPage').classList.contains('hidden')) {
        initDashboardCharts();
    }
}

// Reports functionality
let allReports = [];
let filteredReports = [];
let currentPage = 1;
const reportsPerPage = 10;

// Load reports with filtering and pagination
async function loadReports() {
    try {
        showReportsLoading(true);
        
        const response = await fetch('/api/reports');
        const data = await response.json();

        if (data.success && data.reports) {
            allReports = data.reports;
            applyFiltersAndSort();
        } else {
            showReportsEmpty();
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        showReportsError();
    } finally {
        showReportsLoading(false);
    }
}

// Apply filters and sort
function applyFiltersAndSort() {
    let filtered = [...allReports];
    
    // Get filter values
    const searchTerm = document.getElementById('searchReports').value.toLowerCase();
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    const tumorSize = document.getElementById('filterTumorSize').value;
    const growthStage = document.getElementById('filterGrowthStage').value;
    const sortBy = document.getElementById('sortReports').value;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(report => 
            report.case_id.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply date range filter
    if (dateFrom) {
        filtered = filtered.filter(report => 
            new Date(report.created_at) >= new Date(dateFrom)
        );
    }
    if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999); // End of the day
        filtered = filtered.filter(report => 
            new Date(report.created_at) <= toDate
        );
    }
    
    // Apply tumor size filter
    if (tumorSize) {
        const [min, max] = tumorSize.split('-').map(Number);
        filtered = filtered.filter(report => {
            const volume = report.tumor_volume || 0;
            return volume >= min && volume <= max;
        });
    }
    
    // Apply growth stage filter
    if (growthStage) {
        filtered = filtered.filter(report => 
            report.growth_stage && report.growth_stage.toLowerCase() === growthStage.toLowerCase()
        );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
        switch (sortBy) {
            case 'newest':
                return new Date(b.created_at) - new Date(a.created_at);
            case 'oldest':
                return new Date(a.created_at) - new Date(b.created_at);
            case 'confidence_high':
                return (b.confidence || 0) - (a.confidence || 0);
            case 'confidence_low':
                return (a.confidence || 0) - (b.confidence || 0);
            case 'volume_high':
                return (b.tumor_volume || 0) - (a.tumor_volume || 0);
            case 'volume_low':
                return (a.tumor_volume || 0) - (b.tumor_volume || 0);
            default:
                return new Date(b.created_at) - new Date(a.created_at);
        }
    });
    
    filteredReports = filtered;
    currentPage = 1;
    displayReportsTable();
    updatePagination();
}

// Display reports in table
function displayReportsTable() {
    const tbody = document.getElementById('reportsTableBody');
    const startIndex = (currentPage - 1) * reportsPerPage;
    const endIndex = startIndex + reportsPerPage;
    const pageReports = filteredReports.slice(startIndex, endIndex);
    
    console.log(`📋 Displaying ${pageReports.length} reports on page ${currentPage}`);
    
    if (pageReports.length === 0) {
        showReportsEmpty();
        return;
    }
    
    tbody.innerHTML = pageReports.map((report, index) => {
        console.log(`Report ${index}:`, report);
        return `
        <tr class="hover:bg-gray-50 transition duration-150">
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <i class="fas fa-file-pdf text-red-500 mr-3"></i>
                    <div>
                        <div class="text-sm font-medium text-gray-900">${report.case_id || 'Unknown Case'}</div>
                        <div class="text-xs text-gray-500">${report.filename || 'No filename'}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${formatDate(report.created_at)}</div>
                <div class="text-xs text-gray-500">${formatTime(report.created_at)}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                    ${report.tumor_volume ? report.tumor_volume.toLocaleString() + ' mm³' : 'N/A'}
                </div>
                ${report.tumor_area ? `
                    <div class="text-xs text-gray-500">${report.tumor_area.toLocaleString()} mm² area</div>
                ` : ''}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getGrowthStageColorClass(report.growth_stage)}">
                    ${report.growth_stage || 'Unknown'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div class="bg-green-600 h-2 rounded-full" 
                             style="width: ${Math.max((report.confidence || 0) * 100, 5)}%"></div>
                    </div>
                    <span class="text-sm text-gray-900">${((report.confidence || 0) * 100).toFixed(1)}%</span>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button onclick="downloadReport(${report.id})" 
                            class="text-blue-600 hover:text-blue-900 transition duration-150"
                            title="Download PDF">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="viewReport(${report.id})" 
                            class="text-green-600 hover:text-green-900 transition duration-150"
                            title="View PDF">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="deleteReport(${report.id})" 
                            class="text-red-600 hover:text-red-900 transition duration-150"
                            title="Delete Report">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `}).join('');
    
    // Show table
    document.getElementById('reportsTableBody').classList.remove('hidden');
    document.getElementById('reportsEmpty').classList.add('hidden');
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredReports.length / reportsPerPage);
    const startIndex = (currentPage - 1) * reportsPerPage + 1;
    const endIndex = Math.min(currentPage * reportsPerPage, filteredReports.length);
    
    document.getElementById('showingFrom').textContent = startIndex;
    document.getElementById('showingTo').textContent = endIndex;
    document.getElementById('totalReports').textContent = filteredReports.length;
    document.getElementById('reportCount').textContent = `${filteredReports.length} reports`;
    
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages || totalPages === 0;
    
    // Show/hide pagination
    const pagination = document.getElementById('pagination');
    if (filteredReports.length <= reportsPerPage) {
        pagination.classList.add('hidden');
    } else {
        pagination.classList.remove('hidden');
    }
}

// Pagination handlers
document.getElementById('prevPage').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        displayReportsTable();
        updatePagination();
    }
});

document.getElementById('nextPage').addEventListener('click', () => {
    const totalPages = Math.ceil(filteredReports.length / reportsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayReportsTable();
        updatePagination();
    }
});

// UI state management
function showReportsLoading(show) {
    const loading = document.getElementById('reportsLoading');
    const tableBody = document.getElementById('reportsTableBody');
    
    if (show) {
        loading.classList.remove('hidden');
        tableBody.classList.add('hidden');
        document.getElementById('reportsEmpty').classList.add('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

function showReportsEmpty() {
    document.getElementById('reportsTableBody').classList.add('hidden');
    document.getElementById('reportsEmpty').classList.remove('hidden');
    document.getElementById('pagination').classList.add('hidden');
    document.getElementById('reportCount').textContent = '0 reports';
}

function showReportsError() {
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="px-6 py-8 text-center text-red-600">
                <i class="fas fa-exclamation-circle text-2xl mb-2"></i>
                <div>Error loading reports. Please try again.</div>
            </td>
        </tr>
    `;
    tbody.classList.remove('hidden');
    document.getElementById('reportsEmpty').classList.add('hidden');
}

// Filter event listeners
document.getElementById('applyFilters').addEventListener('click', applyFiltersAndSort);

document.getElementById('clearFilters').addEventListener('click', () => {
    document.getElementById('searchReports').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    document.getElementById('filterTumorSize').value = '';
    document.getElementById('filterGrowthStage').value = '';
    document.getElementById('sortReports').value = 'newest';
    applyFiltersAndSort();
});

// Real-time search
document.getElementById('searchReports').addEventListener('input', debounce(applyFiltersAndSort, 300));

// Real-time filters
['filterTumorSize', 'filterGrowthStage', 'sortReports'].forEach(id => {
    document.getElementById(id).addEventListener('change', applyFiltersAndSort);
});

// Date range real-time filtering
['dateFrom', 'dateTo'].forEach(id => {
    document.getElementById(id).addEventListener('change', applyFiltersAndSort);
});

// Helper functions
function formatTime(dateString) {
    if (!dateString) return 'N/A';
    
    try {
        // Handle SQLite datetime format: "2024-01-15 18:07:00"
        if (dateString.includes(' ')) {
            const [datePart, timePart] = dateString.split(' ');
            const [hours, minutes] = timePart.split(':');
            
            // Convert to 12-hour format
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour % 12 || 12;
            
            return `${hour12}:${minutes} ${ampm}`;
        }
        
        // Fallback for other date formats
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return 'Invalid Time';
        }
        
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    } catch (error) {
        console.error('Error formatting time:', error, dateString);
        return 'Time Error';
    }
}

function getGrowthStageColorClass(stage) {
    if (!stage) return 'bg-gray-100 text-gray-800';
    const stageLower = stage.toLowerCase();
    if (stageLower === 'early') return 'bg-green-100 text-green-800';
    if (stageLower === 'intermediate') return 'bg-yellow-100 text-yellow-800';
    if (stageLower === 'advanced') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function formatFileSize(bytes) {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
}

// Report actions
async function downloadReport(reportId) {
    try {
        window.open(`/api/reports/${reportId}/download`, '_blank');
        showNotification('Report download started', 'success');
    } catch (error) {
        console.error('Error downloading report:', error);
        showNotification('Error downloading report', 'error');
    }
}

function viewReport(reportId) {
    window.open(`/api/reports/${reportId}/download?view=1`, '_blank');
}

async function deleteReport(reportId) {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`/api/reports/${reportId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Report deleted successfully', 'success');
            loadReports(); // Reload the reports
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('Error deleting report:', error);
        showNotification('Error deleting report: ' + error.message, 'error');
    }
}

function displayPatientFolderResults(data, container) {
    const result = data.result;
    console.log("✅ displayPatientFolderResults called", result);
    
    // Check if PDF was automatically saved
    const pdfSaved = data.pdf_saved || false;
    const pdfInfo = data.pdf_info;

    container.innerHTML = `
        <div class="space-y-8">
            <!-- Case Info with PDF Auto-save Status -->
            <div class="bg-green-50 rounded-lg p-4">
                <div class="flex items-center justify-between">
                    <div>
                        <h4 class="font-semibold text-green-800">Patient Case: ${data.case_id}</h4>
                        <p class="text-green-600 text-sm">3D Volume Analysis Complete</p>
                        <p class="text-green-600 text-sm">Growth Stage: <span class="font-bold">${result.growth_stage}</span></p>
                        ${pdfSaved ? `
                            <p class="text-green-600 text-sm mt-1">
                                <i class="fas fa-check-circle mr-1"></i>
                                PDF Report automatically saved to your reports
                            </p>
                        ` : ''}
                    </div>
                    <div class="text-right">
                        <span class="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                            Complete Analysis
                        </span>
                    </div>
                </div>
            </div>
            
            <!-- 1. Four MRI Modalities in One Line -->
            <div class="bg-white rounded-lg p-4 border border-gray-200">
                <h5 class="text-center text-lg font-bold text-gray-800 mb-4">Input MRI Modalities</h5>
                <div class="flex justify-center">
                    <img src="${result.visualizations.four_modalities}" 
                         alt="Four MRI Modalities"
                         class="rounded-lg shadow-md max-w-4xl w-full">
                </div>
            </div>
            
            <!-- 2. Simple 3-Panel Visualization -->
            <div class="bg-white rounded-lg p-4 border border-gray-200">
                <h5 class="text-center text-lg font-bold text-gray-800 mb-4">Simple 3-Panel Visualization</h5>
                <div class="flex justify-center">
                    <img src="${result.visualizations.simple_3panel}" 
                         alt="Simple 3-Panel Visualization"
                         class="rounded-lg shadow-md max-w-4xl w-full">
                </div>
            </div>
            
            <!-- 3. Multi-Channel Visualization -->
            <div class="bg-white rounded-lg p-4 border border-gray-200">
                <h5 class="text-center text-lg font-bold text-gray-800 mb-4">Multi-Channel Visualization</h5>
                <div class="flex justify-center">
                    <img src="${result.visualizations.multi_channel}" 
                         alt="Multi-Channel Visualization"
                         class="rounded-lg shadow-md max-w-4xl w-full">
                </div>
            </div>
            
            <!-- 4. Enhancing Tumor Overlay -->
            <div class="bg-white rounded-lg p-4 border border-gray-200">
                <h5 class="text-center text-lg font-bold text-gray-800 mb-4">Enhancing Tumor Overlay</h5>
                <div class="flex justify-center">
                    <img src="${result.visualizations.enhancing_overlay}" 
                         alt="Enhancing Tumor Overlay"
                         class="rounded-lg shadow-md max-w-4xl w-full">
                </div>
            </div>
            
            <div class="flex flex-col md:flex-row md:space-x-6">
                <!-- 3D Tumor Volume Box -->
                <div class="flex-1 bg-blue-50 p-4 rounded-lg shadow-md mb-4 md:mb-0">
                    <h5 class="font-semibold text-blue-800 mb-3">3D Tumor Volume (mm³)</h5>
                    <div class="grid grid-cols-2 md:grid-cols-2 gap-4 text-center">
                        <div>
                            <p class="text-2xl font-bold text-red-600">${result.volume_data.necrotic_volume}</p>
                            <p class="text-xs text-gray-600">Necrotic Core</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-green-600">${result.volume_data.edema_volume}</p>
                            <p class="text-xs text-gray-600">Edema</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-yellow-600">${result.volume_data.enhancing_volume}</p>
                            <p class="text-xs text-gray-600">Enhancing Tumor</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-purple-600">${result.volume_data.total_volume}</p>
                            <p class="text-xs text-gray-600">Total Volume</p>
                        </div>
                    </div>
                </div>

                <!-- 2D Tumor Area Box -->
                <div class="flex-1 bg-green-50 p-4 rounded-lg shadow-md">
                    <h5 class="font-semibold text-green-800 mb-3">2D Tumor Area (mm²)</h5>
                    <div class="grid grid-cols-2 md:grid-cols-2 gap-4 text-center">
                        <div>
                            <p class="text-2xl font-bold text-red-600">${result.area_data.necrotic_area}</p>
                            <p class="text-xs text-gray-600">Necrotic Core</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-green-600">${result.area_data.edema_area}</p>
                            <p class="text-xs text-gray-600">Edema</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-yellow-600">${result.area_data.enhancing_area}</p>
                            <p class="text-xs text-gray-600">Enhancing Tumor</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-purple-600">${result.area_data.total_area}</p>
                            <p class="text-xs text-gray-600">Total Area</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Confidence Scores & Growth Stage -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-white rounded-lg p-4 border border-gray-200">
                    <p class="text-sm text-gray-600 mb-1">Overall Confidence</p>
                    <p class="text-2xl font-bold text-blue-600">${(result.confidence_scores.overall * 100).toFixed(1)}%</p>
                </div>
                <div class="bg-white rounded-lg p-4 border border-gray-200">
                    <p class="text-sm text-gray-600 mb-1">Tumor Region Confidence</p>
                    <p class="text-2xl font-bold text-green-600">${(result.confidence_scores.tumor_region * 100).toFixed(1)}%</p>
                </div>
                <div class="bg-white rounded-lg p-4 border border-gray-200">
                    <p class="text-sm text-gray-600 mb-1">Growth Stage</p>
                    <p class="text-lg font-semibold ${getGrowthStageColor(result.growth_stage)}">${result.growth_stage.toUpperCase()}</p>
                </div>
            </div>

            <!-- Enhanced PDF Download Section -->
            <div class="bg-white rounded-xl shadow-sm p-8 mt-8 text-center border-2 border-dashed border-blue-200">
                <div class="mb-6">
                    <i class="fas fa-file-pdf text-6xl ${pdfSaved ? 'text-green-500' : 'text-red-500'} mb-4"></i>
                    <h3 class="text-2xl font-bold text-gray-800 mb-3">
                        ${pdfSaved ? 'PDF Report Saved!' : 'Generate PDF Report'}
                    </h3>
                    <p class="text-gray-600 text-lg mb-2">
                        ${pdfSaved ? 
                          'Your report has been automatically saved to your reports library.' : 
                          'Download a detailed PDF report with complete analysis'}
                    </p>
                    <p class="text-gray-500 text-sm">
                        ${pdfSaved ?
                          'You can access this report anytime from the Reports page.' :
                          'Includes all visualizations, quantitative metrics, and clinical interpretation'}
                    </p>
                </div>
                
                <div class="flex flex-col sm:flex-row gap-4 justify-center">
                    <button id="downloadPdfBtn" 
                            class="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg transition duration-200 transform hover:scale-105 shadow-lg text-lg">
                        <i class="fas fa-download mr-3"></i>
                        ${pdfSaved ? 'Download Again' : 'Download PDF Report'}
                    </button>
                    
                    ${pdfSaved ? `
                        <button onclick="showPage('reportsPage')" 
                                class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg transition duration-200 transform hover:scale-105 shadow-lg text-lg">
                            <i class="fas fa-folder mr-3"></i>
                            View All Reports
                        </button>
                    ` : ''}
                </div>
                
                <div class="mt-4 text-xs text-gray-500">
                    <p>• Complete tumor volume analysis • Multi-modality visualizations • Confidence metrics • Growth stage assessment</p>
                </div>
            </div>
        </div>
    `;

    // Add event listener for PDF download
    document.getElementById('downloadPdfBtn').addEventListener('click', function() {
        downloadPdfReport(data);
    });
    
    // Show notification about auto-save
    if (pdfSaved) {
        showNotification('PDF report automatically saved to your reports library!', 'success');
    }
}

// Enhanced PDF Download Function
async function downloadPdfReport(data) {
    const downloadBtn = document.getElementById('downloadPdfBtn');
    const originalText = downloadBtn.innerHTML;
    
    try {
        // Show loading state
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-3"></i> Generating Comprehensive PDF Report...';
        downloadBtn.disabled = true;
        downloadBtn.classList.remove('hover:scale-105', 'hover:bg-red-700');
        downloadBtn.classList.add('bg-red-500');

        // Get case information from session storage
        const caseInfo = JSON.parse(sessionStorage.getItem('currentCaseInfo') || '{}');
        
        // Show progress notification
        showNotification('Generating comprehensive PDF report... This may take a moment.', 'info');
        
        // Call the PDF generation endpoint
        const response = await fetch('/api/generate-pdf-report', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                case_id: data.case_id,
                result_data: data.result,
                case_info: caseInfo
            })
        });

        const result = await response.json();

        if (result.success) {
            // Convert base64 to blob and download
            const pdfBlob = base64ToBlob(result.pdf_data, 'application/pdf');
            const url = window.URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = result.filename;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showNotification('Comprehensive PDF report downloaded successfully!', 'success');
        } else {
            throw new Error(result.error || 'Failed to generate PDF report');
        }

    } catch (error) {
        console.error('PDF download error:', error);
        showNotification('❌ Error generating PDF report: ' + error.message, 'error');
    } finally {
        // Restore button state
        downloadBtn.innerHTML = '<i class="fas fa-download mr-3"></i>Download PDF Report';
        downloadBtn.disabled = false;
        downloadBtn.classList.remove('bg-red-500');
        downloadBtn.classList.add('bg-red-600', 'hover:bg-red-700', 'hover:scale-105');
    }
}

// Helper function to convert base64 to blob
function base64ToBlob(base64, contentType = '') {
    const byteCharacters = atob(base64);
    const byteArrays = [];
    
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);
        const byteNumbers = new Array(slice.length);
        
        for (let i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i);
        }
        
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
    }
    
    return new Blob(byteArrays, { type: contentType });
}

// Helper function for growth stage colors
function getGrowthStageColor(stage) {
    const stageLower = stage.toLowerCase();
    if (stageLower === 'early') return 'text-green-600';
    if (stageLower === 'intermediate') return 'text-yellow-600';
    if (stageLower === 'advanced') return 'text-red-600';
    return 'text-purple-600';
}
