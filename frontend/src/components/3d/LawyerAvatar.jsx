import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// Lawyer Avatar Component
const LawyerAvatar = ({ emotion = 'neutral', isSpeaking = false, onAvatarClick }) => {
  return (
    <div className="w-full h-full avatar-container">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 1.6, 2.5]} fov={50} />
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          enableRotate={true}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2}
          minDistance={1.5}
          maxDistance={4}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[2, 3, 2]} 
          intensity={1} 
          castShadow 
        />
        <spotLight 
          position={[0, 3, 0]} 
          intensity={0.5} 
          angle={0.4} 
          penumbra={1}
        />
        
        {/* Environment */}
        <Environment preset="office" />
        
        {/* Avatar */}
        <AvatarGroup 
          emotion={emotion} 
          isSpeaking={isSpeaking}
          onClick={onAvatarClick}
        />
        
        {/* Emotion Indicator */}
        <EmotionIndicator emotion={emotion} />
      </Canvas>
    </div>
  );
};

// Avatar Group
const AvatarGroup = ({ emotion, isSpeaking, onClick }) => {
  const groupRef = useRef();
  const headRef = useRef();
  const mouthRef = useRef();
  
  // Animate based on emotion and speaking state
  useFrame((state, delta) => {
    if (groupRef.current) {
      // Subtle breathing animation
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.02;
    }
    
    if (headRef.current) {
      // Head tracking - subtle movement
      headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    
    if (mouthRef.current && isSpeaking) {
      // Mouth movement when speaking
      mouthRef.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} onClick={onClick}>
      {/* Body */}
      <Body />
      
      {/* Head */}
      <Head ref={headRef} emotion={emotion} mouthRef={mouthRef} />
      
      {/* Arms */}
      <Arms emotion={emotion} />
      
      {/* Suit */}
      <Suit />
    </group>
  );
};

// Body Component
const Body = () => {
  return (
    <mesh position={[0, 0.9, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.4, 0.8, 8]} />
      <meshStandardMaterial color="#1a365d" roughness={0.7} />
    </mesh>
  );
};

// Head Component
const Head = React.forwardRef(({ emotion, mouthRef }, ref) => {
  const [hovered, setHovered] = useState(false);
  
  // Eye positions based on emotion
  const getEyeY = () => {
    switch (emotion) {
      case 'happy': return 0.1;
      case 'sad': return -0.05;
      case 'surprised': return 0.15;
      default: return 0;
    }
  };
  
  // Mouth shape based on emotion
  const getMouthY = () => {
    switch (emotion) {
      case 'happy': return -0.25;
      case 'sad': return -0.35;
      case 'surprised': return -0.3;
      default: return -0.3;
    }
  };

  return (
    <group ref={ref} position={[0, 1.5, 0]}>
      {/* Head base */}
      <mesh castShadow>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial 
          color={hovered ? '#D4AF37' : '#F5D0A9'} 
          roughness={0.6}
        />
      </mesh>
      
      {/* Eyes */}
      {[-0.08, 0.08].map((x, i) => (
        <mesh key={i} position={[x, getEyeY(), 0.2]} castShadow>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.4} />
        </mesh>
      ))}
      
      {/* Eyebrows */}
      {[-0.08, 0.08].map((x, i) => (
        <mesh 
          key={`brow-${i}`} 
          position={[x, getEyeY() + 0.04, 0.18]} 
          rotation={[0, 0, emotion === 'sad' ? (x > 0 ? 0.2 : -0.2) : 0]}
          castShadow
        >
          <capsuleGeometry args={[0.01, 0.06, 4, 8]} />
          <meshStandardMaterial color="#4a3728" roughness={0.7} />
        </mesh>
      ))}
      
      {/* Nose */}
      <mesh position={[0, -0.05, 0.22]} castShadow>
        <coneGeometry args={[0.03, 0.08, 8]} />
        <meshStandardMaterial color="#E8C09A" roughness={0.6} />
      </mesh>
      
      {/* Mouth */}
      <mesh 
        ref={mouthRef}
        position={[0, getMouthY(), 0.23]} 
        castShadow
      >
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial 
          color={emotion === 'happy' ? '#D4AF37' : '#8B4513'} 
          roughness={0.4}
        />
      </mesh>
      
      {/* Hair */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <sphereGeometry args={[0.26, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4a3728" roughness={0.8} />
      </mesh>
      
      {/* Glasses (optional) */}
      <mesh position={[0, getEyeY(), 0.22]} castShadow>
        <torusGeometry args={[0.08, 0.005, 8, 16]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
});

// Arms Component
const Arms = ({ emotion }) => {
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  
  useFrame((state, delta) => {
    if (leftArmRef.current && rightArmRef.current) {
      // Arm movement based on emotion
      const targetRotation = emotion === 'happy' ? -0.5 : emotion === 'sad' ? 0.3 : 0;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        targetRotation,
        delta * 2
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        targetRotation,
        delta * 2
      );
    }
  });

  return (
    <group>
      {/* Left Arm */}
      <mesh ref={leftArmRef} position={[-0.45, 1.2, 0]} rotation={[0, 0, 0.3]} castShadow>
        <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
        <meshStandardMaterial color="#1a365d" roughness={0.7} />
      </mesh>
      
      {/* Right Arm */}
      <mesh ref={rightArmRef} position={[0.45, 1.2, 0]} rotation={[0, 0, -0.3]} castShadow>
        <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
        <meshStandardMaterial color="#1a365d" roughness={0.7} />
      </mesh>
      
      {/* Hands */}
      <mesh position={[-0.55, 0.9, 0.1]} castShadow>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#F5D0A9" roughness={0.6} />
      </mesh>
      <mesh position={[0.55, 0.9, 0.1]} castShadow>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#F5D0A9" roughness={0.6} />
      </mesh>
    </group>
  );
};

// Suit Component
const Suit = () => {
  return (
    <group position={[0, 0.9, 0]}>
      {/* Jacket */}
      <mesh castShadow>
        <cylinderGeometry args={[0.32, 0.42, 0.6, 8]} />
        <meshStandardMaterial color="#1a365d" roughness={0.7} />
      </mesh>
      
      {/* Tie */}
      <mesh position={[0, 0.1, 0.25]} castShadow>
        <coneGeometry args={[0.05, 0.4, 8]} />
        <meshStandardMaterial color="#722F37" roughness={0.6} />
      </mesh>
      
      {/* Shirt */}
      <mesh position={[0, 0.15, 0.26]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.3, 8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
      </mesh>
    </group>
  );
};

// Emotion Indicator Component
const EmotionIndicator = ({ emotion }) => {
  const emotions = {
    neutral: '😐',
    happy: '😊',
    sad: '😔',
    surprised: '😮',
    thinking: '🤔',
    confident: '😎',
  };

  return (
    <Html position={[0.8, 1.8, 0]}>
      <div className="avatar-emotion-indicator">
        {emotions[emotion] || '😐'}
      </div>
    </Html>
  );
};

export default LawyerAvatar;
