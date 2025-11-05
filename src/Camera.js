import React, { useState, useRef } from "react";
import { Camera as CameraComponent } from "react-camera-pro";

const Camera = () => {
  const camera = useRef(null);
  const [image, setImage] = useState(null);

  return (
    <div>
      <CameraComponent ref={camera} />
      <button onClick={() => setImage(camera.current.takePhoto())}>Take photo</button>
      <img src={image} alt='Taken photo'/>
    </div>
  );
}

export default Camera;
