// ============================================
// UI MANAGER MODULE
// Handles UI updates, results display, and error modals
// ============================================

class UIManager {
    constructor() {
        // Error modal elements
        this.errorModal = document.getElementById('error-modal');
        this.errorMessage = document.getElementById('error-message');
        
        // Results elements
        this.resultsContent = document.getElementById('results-content');
        
        // Loading elements
        this.loadingSteps = [
            document.getElementById('step-1'),
            document.getElementById('step-2'),
            document.getElementById('step-3')
        ];

        // Disposal type icons
        this.icons = {
            'Sell': '💰',
            'Donate': '💝',
            'Give Away': '🎁',
            'Recycle': '♻️',
            'Dispose': '🗑️'
        };
    }

    // ==================== ERROR HANDLING ====================

    showError(message) {
        console.error('✗ Error:', message);
        this.errorMessage.textContent = message;
        this.errorModal.classList.remove('hidden');
    }

    hideError() {
        this.errorModal.classList.add('hidden');
    }

    // ==================== LOADING ANIMATION ====================

    animateLoadingSteps() {
        // Reset all steps
        this.loadingSteps.forEach(step => {
            if (step) step.classList.remove('active');
        });

        // Animate each step with delay
        this.loadingSteps.forEach((step, index) => {
            if (step) {
                setTimeout(() => {
                    step.classList.add('active');
                }, index * 1000);
            }
        });
    }

    // ==================== RESULTS DISPLAY ====================

    displayResults(data) {
        console.log('→ Displaying results...');

        let html = `
            <div class="results-header">
                <h2>${this.escapeHtml(data.identified_item)}</h2>
                <div class="condition-badge">Condition: ${this.escapeHtml(data.condition_assessment)}</div>
            </div>
        `;

        // Sort recommendations by priority
        const sortedRecs = [...data.recommendations].sort((a, b) => a.priority - b.priority);

        sortedRecs.forEach(rec => {
            html += this.renderRecommendation(rec);
        });

        this.resultsContent.innerHTML = html;
        console.log('✓ Results displayed');
    }

    renderRecommendation(rec) {
        let html = `
            <div class="recommendation">
                <h3>${this.icons[rec.type] || '📋'} ${this.escapeHtml(rec.type)}</h3>
                <p class="recommendation-reasoning">${this.escapeHtml(rec.reasoning)}</p>
        `;

        if (rec.options && rec.options.length > 0) {
            rec.options.forEach(option => {
                html += this.renderOption(option);
            });
        } else {
            html += `<p style="color: #999; font-style: italic;">No specific local options available for this method.</p>`;
        }

        html += `</div>`;
        return html;
    }

    renderOption(option) {
        let html = `
            <div class="option-card">
                <div class="option-name">${this.escapeHtml(option.name)}</div>
        `;

        if (option.location) {
            html += `<div class="option-detail">📍 ${this.escapeHtml(option.location)}</div>`;
        }

        if (option.contact) {
            const contactUrl = option.contact.startsWith('http')
                ? option.contact
                : option.contact.startsWith('(')
                    ? `tel:${option.contact}`
                    : option.contact;

            html += `<div class="option-detail">📞 <a href="${this.escapeHtml(contactUrl)}" class="option-contact" target="_blank">${this.escapeHtml(option.contact)}</a></div>`;
        }

        if (option.notes) {
            html += `<div class="option-notes">💡 ${this.escapeHtml(option.notes)}</div>`;
        }

        html += `</div>`;
        return html;
    }

    // ==================== TYPEWRITER ANIMATION ====================

    completeTypewriter() {
        const typewriterText = document.getElementById('typewriter');
        if (typewriterText) {
            typewriterText.classList.add('animation-complete');
            console.log('✓ Typewriter animation complete');
        }
    }

    // ==================== UTILITY FUNCTIONS ====================

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}

// Export for use in main app
export default UIManager;