import React, { useState, useEffect } from 'react';
import LandingPage from './LandingPage';
import UploadPage from './components/UploadPage';
import LoadingPage from './components/LoadingPage';
import ResultsPage from './components/ResultsPage';
import ErrorModal from './components/ErrorModal';
import { checkHealth, uploadAndAnalyze } from './apiService';
import './App.css';

/**
 * Main App Component
 *
 * Manages application state and navigation between pages:
 * 1. Landing Page - choose upload method
 * 2. Upload Page - select and preview image
 * 3. Loading Page - while API processes
 * 4. Results Page - display OpenAI analysis
 *
 * Integrates with backend OpenAI Vision API for image analysis
 */
function App() {
  // Page navigation state
  const [currentPage, setCurrentPage] = useState('landing');

  // File upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Results state
  const [results, setResults] = useState(null);

  // Error state
  const [error, setError] = useState(null);
  const [showError, setShowError] = useState(false);

  // Check server health on mount
  useEffect(() => {
    const performHealthCheck = async () => {
      try {
        await checkHealth();
      } catch (err) {
        console.error('Health check failed:', err);
        // Don't show error modal on mount, just log it
        // User will see error when they try to upload
      }
    };

    performHealthCheck();
  }, []);

  // Clean up preview URL on unmount or when it changes
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  /**
   * Handle file selection from UploadPage
   * Validates file and stores it with preview URL
   */
  const handleFileSelect = (file, previewUrl) => {
    console.log('File selected:', file.name);

    // Clean up old preview URL if exists
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    // Store file and preview
    setSelectedFile(file);
    setImagePreview(previewUrl);
  };

  /**
   * Handle analyze button click
   * Sends image to backend for OpenAI analysis
   */
  const handleAnalyze = async () => {
    if (!selectedFile) {
      showErrorModal('Please select an image first');
      return;
    }

    try {
      // Show loading page
      setCurrentPage('loading');

      // Call API
      const data = await uploadAndAnalyze(selectedFile);

      // Store results
      setResults(data);

      // Show results page
      setCurrentPage('results');
    } catch (err) {
      console.error('Analysis failed:', err);
      showErrorModal(err.message || 'Failed to analyze image. Please try again.');

      // Return to upload page on error
      setCurrentPage('upload');
    }
  };

  /**
   * Handle new search button from results page
   * Resets state and returns to landing page
   */
  const handleNewSearch = () => {
    // Clean up
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    // Reset state
    setSelectedFile(null);
    setImagePreview(null);
    setResults(null);

    // Return to landing
    setCurrentPage('landing');
  };

  /**
   * Handle back button from upload page
   * Returns to landing page
   */
  const handleBack = () => {
    // Clean up
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    // Reset upload state
    setSelectedFile(null);
    setImagePreview(null);

    // Return to landing
    setCurrentPage('landing');
  };

  /**
   * Show error modal with message
   */
  const showErrorModal = (message) => {
    setError(message);
    setShowError(true);
  };

  /**
   * Close error modal
   */
  const handleCloseError = () => {
    setShowError(false);
    setError(null);
  };

  /**
   * Handle landing page button clicks
   */
  const handleTakePicture = () => {
    console.log('Take Picture clicked');
    setCurrentPage('upload');
  };

  const handleUploadPicture = () => {
    console.log('Upload Picture clicked');
    setCurrentPage('upload');
  };

  // Render current page
  return (
    <div className="app">
      {currentPage === 'landing' && (
        <LandingPage
          onTakePicture={handleTakePicture}
          onUploadPicture={handleUploadPicture}
        />
      )}

      {currentPage === 'upload' && (
        <UploadPage
          onFileSelect={handleFileSelect}
          onAnalyze={handleAnalyze}
          onBack={handleBack}
          imagePreview={imagePreview}
          selectedFile={selectedFile}
        />
      )}

      {currentPage === 'loading' && (
        <LoadingPage />
      )}

      {currentPage === 'results' && (
        <ResultsPage
          results={results}
          onNewSearch={handleNewSearch}
        />
      )}

      {/* Error modal - can appear on any page */}
      <ErrorModal
        isOpen={showError}
        message={error}
        onClose={handleCloseError}
      />
    </div>
  );
}

export default App;
