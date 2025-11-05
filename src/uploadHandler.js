// ============================================
// UPLOAD HANDLER MODULE
// Manages file selection, validation, and preview
// ============================================

class UploadHandler {
    constructor() {
        this.currentFile = null;
        this.previewImage = document.getElementById('preview-image');
        this.analyzeBtn = document.getElementById('analyze-btn');

        // File validation
        this.maxFileSize = 5 * 1024 * 1024; // 5MB
        this.allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    }

    handleFileSelect(file) {
        console.log('→ File selected:', file.name);

        // Validate file type
        if (!this.allowedTypes.includes(file.type)) {
            return {
                success: false,
                error: 'Please upload a valid image file (JPEG, PNG, or WebP)'
            };
        }

        // Validate file size
        if (file.size > this.maxFileSize) {
            return {
                success: false,
                error: `File is too large. Maximum size is ${this.formatBytes(this.maxFileSize)}`
            };
        }

        // Store file
        this.currentFile = file;

        // Show preview
        this.showPreview(file);

        console.log('✓ File validated:', file.name);
        console.log('  Size:', this.formatBytes(file.size));
        console.log('  Type:', file.type);

        return { success: true };
    }

    showPreview(file) {
        if (!this.previewImage) return;

        const reader = new FileReader();

        reader.onload = (e) => {
            this.previewImage.src = e.target.result;
            this.previewImage.classList.remove('hidden');

            if (this.analyzeBtn) {
                this.analyzeBtn.disabled = false;
            }

            console.log('✓ Preview displayed');
        };

        reader.readAsDataURL(file);
    }

    reset() {
        console.log('→ Resetting upload handler');
        this.currentFile = null;

        if (this.previewImage) {
            this.previewImage.src = '';
            this.previewImage.classList.add('hidden');
        }

        if (this.analyzeBtn) {
            this.analyzeBtn.disabled = true;
        }
    }

    hasFile() {
        return this.currentFile !== null;
    }

    getCurrentFile() {
        return this.currentFile;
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
export default UploadHandler;
