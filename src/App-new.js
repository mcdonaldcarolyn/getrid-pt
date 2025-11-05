// ============================================
// DISPOSAL ASSISTANT - MAIN APP
// Clean entry point using modular components
// ============================================

import NavigationManager from './navigation.js';
import UploadHandler from './uploadHandler.js';
import ApiService from '../apiService.js';
import UIManager from '../uimanager.js';

// ==================== INITIALIZE MODULES ====================

const nav = new NavigationManager();
const uploadHandler = new UploadHandler();
const api = new ApiService();
const ui = new UIManager();

console.log('🚀 Disposal Assistant App Loaded');

// ==================== DOM ELEMENTS ====================

// Buttons
const takePictureBtn = document.getElementById('take-picture-btn');
const uploadPictureBtn = document.getElementById('upload-picture-btn');
const backBtn = document.getElementById('back-btn');
const analyzeBtn = document.getElementById('analyze-btn');
const retakeBtn = document.getElementById('retake-btn');
const newSearchBtn = document.getElementById('new-search-btn');
const closeErrorBtn = document.getElementById('close-error-btn');

// File inputs
const cameraInput = document.getElementById('camera-input');
const fileInput = document.getElementById('file-input');

// Error modal
const errorModal = document.getElementById('error-modal');

// ==================== INITIALIZATION ====================

// Test server connection on load
window.addEventListener('load', async () => {
    try {
        await api.checkHealth();
    } catch (error) {
        ui.showError(error.message);
    }
});

// Complete typewriter animation after 20 seconds
setTimeout(() => {
    ui.completeTypewriter();
}, 20000);

// ==================== BUTTON EVENT HANDLERS ====================

// Take a picture button - triggers camera on mobile devices
takePictureBtn.addEventListener('click', () => {
    console.log('📷 Take Picture button clicked');
    nav.goToUpload();
    cameraInput.click();
});

// Upload picture button - opens file picker
uploadPictureBtn.addEventListener('click', () => {
    console.log('📁 Upload Picture button clicked');
    nav.goToUpload();
    fileInput.click();
});

// Back button - return to landing page
backBtn.addEventListener('click', () => {
    console.log('← Back button clicked');
    nav.goToLanding();
    uploadHandler.reset();
    resetFileInputs();
});

// New search button - return to landing page from results
newSearchBtn.addEventListener('click', () => {
    console.log('← New Search button clicked');
    nav.goToLanding();
    uploadHandler.reset();
    resetFileInputs();
});

// Retake button - choose a different photo
retakeBtn.addEventListener('click', () => {
    console.log('🔄 Retake button clicked');
    uploadHandler.reset();
    resetFileInputs();
    fileInput.click();
});

// Analyze button - send image to API
analyzeBtn.addEventListener('click', async () => {
    if (!uploadHandler.hasFile()) {
        ui.showError('Please select an image first');
        return;
    }

    // Show loading page
    nav.goToLoading();
    ui.animateLoadingSteps();

    try {
        // Upload and analyze
        const data = await api.uploadAndAnalyze(uploadHandler.getCurrentFile());

        // Display results
        ui.displayResults(data);
        nav.goToResults();

    } catch (error) {
        ui.showError(error.message || 'Failed to analyze image. Please try again.');
        nav.goToUpload();
    }
});

// Close error modal button
closeErrorBtn.addEventListener('click', () => {
    ui.hideError();
});

// Click outside modal to close
errorModal.addEventListener('click', (e) => {
    if (e.target === errorModal) {
        ui.hideError();
    }
});

// ==================== FILE INPUT HANDLERS ====================

// Handle camera input change
cameraInput.addEventListener('change', (event) => {
    handleFileInput(event);
});

// Handle file input change
fileInput.addEventListener('change', (event) => {
    handleFileInput(event);
});

function handleFileInput(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }

    const result = uploadHandler.handleFileSelect(file);
    
    if (!result.success) {
        ui.showError(result.error);
        resetFileInputs();
    }
}

function resetFileInputs() {
    cameraInput.value = '';
    fileInput.value = '';
}

// ==================== KEYBOARD SHORTCUTS ====================

document.addEventListener('keydown', (e) => {
    // ESC key closes modal or goes back
    if (e.key === 'Escape') {
        if (!errorModal.classList.contains('hidden')) {
            ui.hideError();
        } else if (!document.getElementById('upload-page').classList.contains('hidden')) {
            nav.goToLanding();
            uploadHandler.reset();
            resetFileInputs();
        }
    }
});

// ==================== READY ====================

console.log('✓ App initialized and ready!');