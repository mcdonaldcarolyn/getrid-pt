// ============================================
// NAVIGATION MANAGER MODULE
// Handles page navigation and visibility
// ============================================

class NavigationManager {
    constructor() {
        // Page elements
        this.landingPage = document.getElementById('landing-page');
        this.uploadPage = document.getElementById('upload-page');
        this.loadingPage = document.getElementById('loading-page');
        this.resultsPage = document.getElementById('results-page');

        this.pages = [
            this.landingPage,
            this.uploadPage,
            this.loadingPage,
            this.resultsPage
        ];
    }

    // Hide all pages
    hideAll() {
        this.pages.forEach(page => {
            if (page) page.classList.add('hidden');
        });
    }

    // Navigate to landing page
    goToLanding() {
        console.log('→ Navigating to: Landing Page');
        this.hideAll();
        if (this.landingPage) this.landingPage.classList.remove('hidden');
    }

    // Navigate to upload page
    goToUpload() {
        console.log('→ Navigating to: Upload Page');
        this.hideAll();
        if (this.uploadPage) this.uploadPage.classList.remove('hidden');
    }

    // Navigate to loading page
    goToLoading() {
        console.log('→ Navigating to: Loading Page');
        this.hideAll();
        if (this.loadingPage) this.loadingPage.classList.remove('hidden');
    }

    // Navigate to results page
    goToResults() {
        console.log('→ Navigating to: Results Page');
        this.hideAll();
        if (this.resultsPage) this.resultsPage.classList.remove('hidden');
    }
}

// Export for use in main app
export default NavigationManager;
