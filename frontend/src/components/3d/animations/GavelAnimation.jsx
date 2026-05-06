import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Gavel Animation - For court decisions
const GavelAnimation = ({ isStriking = false, onComplete }) => {
  const gavelRef = useRef();
  const strikeRef = useRef(false);
  
  useFrame((state, delta) => {
    if (isStriking && !strikeRef.current && gavelRef.current) {
      strikeRef.current = true;
      
      // Animate gavel strike
      const startTime = state.clock.elapsedTime;
      
      const animate = () => {
        const elapsed = state.clock.elapsedTime - startTime;
        
        if (elapsed < 0.5) {
          // Downward motion
          gavelRef.current.rotation.x = (elapsed / 0.5) * (Math.PI / 2);
        } else if (elapsed < 1.0) {
          // Upward motion
          gavelRef.current.rotation.x = Math.PI / 2 - ((elapsed - 0.5) / 0.5) * (Math.PI / 2);
        } else {
          strikeRef.current = false;
          onComplete?.();
          return;
        }
        
        requestAnimationFrame(animate);
      };
      
      animate();
    }
  });

  return (
    <group ref={gavelRef} position={[0, 2, 0]} rotation={[-Math.PI / 4, 0, 0]}>
      {/* Gavel handle */}
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#8B4513" roughness={0.5} />
      </mesh>
      
      {/* Gavel head */}
      <mesh position={[0.4, 0.2, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.15, 0.15, 0.4, 8]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
};

export default GavelAnimation;
