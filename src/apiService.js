// ============================================
// API SERVICE MODULE
// Handles all API communication with backend
// ============================================

class ApiService {
    constructor() {
        this.baseUrl = window.location.origin;
    }

    async checkHealth() {
        try {
            const response = await fetch(`${this.baseUrl}/api/health`);
            const data = await response.json();
            console.log('✓ Connected to server:', data.message);
            console.log('✓ OpenAI configured:', data.openai_configured);
            return data;
        } catch (error) {
            console.error('✗ Server connection failed:', error);
            throw new Error('Cannot connect to server. Please make sure the server is running.');
        }
    }

    async uploadAndAnalyze(file) {
        if (!file) {
            throw new Error('No file provided for analysis');
        }

        console.log('\n=== STARTING ANALYSIS ===');
        console.log('→ Analyzing:', file.name);

        try {
            // Create form data
            const formData = new FormData();
            formData.append('image', file);

            console.log('→ Uploading image to server...');

            // Send to API
            const response = await fetch(`${this.baseUrl}/api/upload`, {
                method: 'POST',
                body: formData
            });

            console.log('← Response received:', response.status);

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || data.error || 'Failed to analyze image');
            }

            console.log('✓ Analysis complete!');
            console.log('  Item:', data.identified_item);
            console.log('  Category:', data.category);
            console.log('  Recommendations:', data.recommendations.length);

            return data;

        } catch (error) {
            console.error('✗ Analysis failed:', error);
            throw error;
        }
    }

    async getCategories() {
        try {
            const response = await fetch(`${this.baseUrl}/api/categories`);
            const data = await response.json();
            return data.categories;
        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    }
}

// Export for use in main app
export default ApiService;