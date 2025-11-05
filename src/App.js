import React, { useState } from 'react';
import LandingPage from './LandingPage';
import Camera from './Camera';

function App() {
  const [showCamera, setShowCamera] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const handleTakePicture = () => {
    console.log('Take Picture clicked');
    setShowCamera(true);
  };

  const handleUploadPicture = () => {
    console.log('Upload Picture clicked');
    setShowUpload(true);
  };

  const handleBack = () => {
    setShowCamera(false);
    setShowUpload(false);
  };

  if (showCamera) {
    return (
      <div>
        <button onClick={handleBack} style={{ margin: '20px' }}>← Back</button>
        <Camera />
      </div>
    );
  }

  if (showUpload) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={handleBack} style={{ marginBottom: '20px' }}>← Back</button>
        <h2>Upload Picture</h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              console.log('File selected:', file.name);
              // TODO: Add upload logic here
            }
          }}
        />
      </div>
    );
  }

  return <LandingPage onTakePicture={handleTakePicture} onUploadPicture={handleUploadPicture} />;
}

export default App;
