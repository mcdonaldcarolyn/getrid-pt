import React from 'react';
import './Landingpage.css';

function LandingPage({ onTakePicture, onUploadPicture }) {
  return (
    <div className="landing-container">
      <div className="typewriter-container">
        <h1 className="typewriter-text">
          <span>What do you want to get rid of?</span>
        </h1>
      </div>

      <div className="button-container">
        <button className="btn btn-camera" onClick={onTakePicture}>
          Take Picture
        </button>
        <button className="btn btn-upload" onClick={onUploadPicture}>
          Upload Picture
        </button>
      </div>
    </div>
  );
}

export default LandingPage;