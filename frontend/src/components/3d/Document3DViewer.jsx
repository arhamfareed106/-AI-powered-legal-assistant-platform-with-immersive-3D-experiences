import React from 'react';
import { Canvas } from '@react-three/fiber';

// Document 3D Viewer - Placeholder
const Document3DViewer = ({ document, onClose }) => {
  return (
    <div className="w-full h-full document-3d-viewer">
      <Canvas>
        {/* Basic 3D document viewer */}
        <mesh>
          <boxGeometry args={[2, 3, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </Canvas>
      <div className="absolute top-4 right-4">
        <button onClick={onClose} className="text-white bg-black/50 rounded-full p-2">
          ✕
        </button>
      </div>
    </div>
  );
};

export default Document3DViewer;
