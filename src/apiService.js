// ============================================
// API SERVICE MODULE
// Handles all API communication with backend
// ============================================

/**
 * Updated to function-based exports for easier React integration
 * Includes file validation and improved error handling
 */

// Base URL for API - empty string for proxy, or use environment variable
// When empty, uses relative URLs which are proxied to backend by Create React App
const API_BASE_URL = process.env.REACT_APP_API_URL || '';

/**
 * Check server health
 *
 * Verifies backend is running and OpenAI is configured
 *
 * @returns {Promise<Object>} Health status object
 * @throws {Error} If server is unreachable
 */
export const checkHealth = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        console.log('✓ Connected to server:', data.message);
        console.log('✓ OpenAI configured:', data.openai_configured);

        // Warn if OpenAI not configured
        if (!data.openai_configured) {
            console.warn('⚠️ OpenAI API key not configured on server');
        }

        return data;
    } catch (error) {
        console.error('✗ Server connection failed:', error);
        throw new Error('Cannot connect to server. Please make sure the server is running.');
    }
};

/**
 * Upload image and get OpenAI analysis
 *
 * Validates file before upload, sends to backend for analysis
 *
 * @param {File} file - Image file to analyze
 * @returns {Promise<Object>} Analysis results with recommendations
 * @throws {Error} If validation fails or upload fails
 */
export const uploadAndAnalyze = async (file) => {
    // Validate input
    if (!file) {
        throw new Error('No file provided for analysis');
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        throw new Error('Invalid file type. Please upload a JPEG, PNG, or WebP image.');
    }

    // Validate file size (5MB limit to match backend)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
        throw new Error('File is too large. Maximum size is 5MB.');
    }

    console.log('\n=== STARTING ANALYSIS ===');
    console.log('→ Analyzing:', file.name);
    console.log('→ Size:', formatFileSize(file.size));
    console.log('→ Type:', file.type);

    try {
        // Create form data
        const formData = new FormData();
        formData.append('image', file);

        console.log('→ Uploading image to server...');

        // Send to API
        const response = await fetch(`${API_BASE_URL}/api/upload`, {
            method: 'POST',
            body: formData
            // Note: Don't set Content-Type - browser sets it with boundary
        });

        console.log('← Response received:', response.status);

        const data = await response.json();

        if (!response.ok || !data.success) {
            const errorMessage = data.error || data.message || 'Failed to analyze image';
            throw new Error(errorMessage);
        }

        // Validate response structure
        if (!data.identified_item || !data.recommendations) {
            throw new Error('Invalid response from server - missing required fields');
        }

        console.log('✓ Analysis complete!');
        console.log('  Item:', data.identified_item);
        console.log('  Category:', data.category);
        console.log('  Condition:', data.condition_assessment);
        console.log('  Recommendations:', data.recommendations.length);
        console.log('=== ANALYSIS COMPLETE ===\n');

        return data;

    } catch (error) {
        console.error('✗ Analysis failed:', error);

        // Provide user-friendly error messages
        if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
            throw new Error('Network error. Please check your connection and try again.');
        }

        throw error;
    }
};

/**
 * Get available categories (optional endpoint)
 *
 * @returns {Promise<Array<string>>} List of categories
 */
export const getCategories = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/categories`);
        const data = await response.json();
        return data.categories || [];
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
};

/**
 * Helper: Format file size for display
 *
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted size (e.g., "2.5 MB")
 */
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Default export for backward compatibility (if standalone version needs it)
export default {
    checkHealth,
    uploadAndAnalyze,
    getCategories
};