import React, { useRef } from 'react';
import './UploadPage.css';

/**
 * UploadPage Component
 *
 * Purpose: Handles image upload/selection with preview
 *
 * Props:
 * - onFileSelect (function): Callback when user selects a file
 *   - Receives: (file, previewUrl)
 * - onAnalyze (function): Callback when user clicks "Analyze"
 * - onBack (function): Callback when user clicks "Back"
 * - imagePreview (string): URL for image preview (or null)
 * - selectedFile (object): Currently selected file (or null)
 *
 * Design decisions:
 * - Two hidden file inputs (camera vs file picker)
 * - Camera input uses capture="environment" for back camera on mobile
 * - Parent handles validation and state
 * - Component only handles UI and file input triggers
 * - Preview shows immediately after selection
 * - Analyze button disabled until file selected
 */
const UploadPage = ({
  onFileSelect,
  onAnalyze,
  onBack,
  imagePreview,
  selectedFile
}) => {
  // Refs for hidden file inputs
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Handle file selection from either input
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      // Pass file and preview to parent
      onFileSelect(file, previewUrl);
    }
  };

  // Trigger camera input
  const handleCameraClick = () => {
    cameraInputRef.current.click();
  };

  // Trigger file picker
  const handleFilePickerClick = () => {
    fileInputRef.current.click();
  };

  // Reset file inputs and trigger file picker again
  const handleRetake = () => {
    // Clear the inputs so same file can be selected again
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
    // Open file picker
    fileInputRef.current.click();
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        {/* Back button */}
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>

        <h2>Select Your Image</h2>

        {/* Show preview if image is selected */}
        {imagePreview ? (
          <div className="preview-section">
            <img
              src={imagePreview}
              alt="Preview"
              className="preview-image"
            />
            <div className="button-group">
              <button
                className="btn btn-primary"
                onClick={onAnalyze}
                disabled={!selectedFile}
              >
                Analyze Image
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleRetake}
              >
                Choose Different Image
              </button>
            </div>
          </div>
        ) : (
          /* Show upload options if no image selected */
          <div className="upload-options">
            <p className="upload-instructions">
              Choose how you'd like to provide an image:
            </p>
            <div className="upload-buttons">
              <button
                className="btn btn-camera"
                onClick={handleCameraClick}
              >
                📷 Take Picture
              </button>
              <button
                className="btn btn-upload"
                onClick={handleFilePickerClick}
              >
                📁 Upload from Device
              </button>
            </div>
          </div>
        )}

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
};

export default UploadPage;
