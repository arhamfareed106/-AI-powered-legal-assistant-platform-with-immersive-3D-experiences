import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Document Particles - For document analysis visualization
const DocumentParticles = ({ document, isAnalyzing = false }) => {
  const particlesRef = useRef();
  
  const particles = React.useMemo(() => {
    const temp = [];
    for (let i = 0; i < 50; i++) {
      temp.push({
        position: [
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 7,
          (Math.random() - 0.5) * 2,
        ],
        speed: Math.random() * 0.05 + 0.02,
      });
    }
    return temp;
  }, []);
  
  useFrame((state, delta) => {
    if (particlesRef.current && isAnalyzing) {
      particles.forEach((particle, i) => {
        particlesRef.current.children[i].position.y += particle.speed;
        particlesRef.current.children[i].rotation.z += delta * 0.5;
        if (particlesRef.current.children[i].position.y > 3.5) {
          particlesRef.current.children[i].position.y = -3.5;
        }
      });
    }
  });

  if (!isAnalyzing) return null;

  return (
    <group ref={particlesRef}>
      {particles.map((particle, i) => (
        <mesh key={i} position={particle.position} rotation={[0, 0, i]}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial 
            color="#0ea5e9" 
            transparent 
            opacity={0.8}
            emissive="#0ea5e9"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
};

export default DocumentParticles;
