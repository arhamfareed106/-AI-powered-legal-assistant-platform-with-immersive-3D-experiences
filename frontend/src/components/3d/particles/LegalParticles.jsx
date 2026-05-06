import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Legal Particles - Background particle effects
const LegalParticles = ({ count = 100 }) => {
  const particlesRef = useRef();
  
  const particles = React.useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: [
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
        ],
        speed: Math.random() * 0.02 + 0.01,
        size: Math.random() * 0.1 + 0.05,
      });
    }
    return temp;
  }, [count]);
  
  useFrame((state, delta) => {
    if (particlesRef.current) {
      particles.forEach((particle, i) => {
        particlesRef.current.children[i].position.y += particle.speed;
        if (particlesRef.current.children[i].position.y > 10) {
          particlesRef.current.children[i].position.y = -10;
        }
      });
    }
  });

  return (
    <group ref={particlesRef}>
      {particles.map((particle, i) => (
        <mesh key={i} position={particle.position}>
          <sphereGeometry args={[particle.size, 8, 8]} />
          <meshStandardMaterial 
            color="#D4AF37" 
            transparent 
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
};

export default LegalParticles;
