import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// Courtroom Scene Component
const CourtroomScene = ({ onObjectClick, autoRotate = true }) => {
  return (
    <div className="w-full h-full courtroom-scene">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={75} />
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[5, 5, 5]} 
          intensity={1} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        <spotLight 
          position={[0, 5, 0]} 
          intensity={0.8} 
          angle={0.3} 
          penumbra={1}
        />
        
        {/* Environment */}
        <Environment preset="courtroom" />
        
        {/* Courtroom Group */}
        <CourtroomGroup onObjectClick={onObjectClick} autoRotate={autoRotate} />
        
        {/* Shadows */}
        <ContactShadows 
          position={[0, -0.01, 0]} 
          opacity={0.4} 
          scale={10} 
          blur={2} 
          far={0.5} 
        />
      </Canvas>
    </div>
  );
};

// Courtroom Group containing all elements
const CourtroomGroup = ({ onObjectClick, autoRotate }) => {
  const groupRef = useRef();
  
  useFrame((state, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Floor */}
      <Floor />
      
      {/* Judge's Bench */}
      <JudgesBench onClick={() => onObjectClick?.('judgesBench')} />
      
      {/* Witness Stand */}
      <WitnessStand onClick={() => onObjectClick?.('witnessStand')} />
      
      {/* Jury Box */}
      <JuryBox onClick={() => onObjectClick?.('juryBox')} />
      
      {/* Lawyer Tables */}
      <LawyerTables onClick={() => onObjectClick?.('lawyerTables')} />
      
      {/* Gallery Seats */}
      <GallerySeats onClick={() => onObjectClick?.('gallerySeats')} />
      
      {/* Decorative Elements */}
      <DecorativeElements />
    </group>
  );
};

// Floor Component
const Floor = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[10, 12]} />
      <meshStandardMaterial 
        color="#8B4513" 
        roughness={0.8} 
        metalness={0.2}
      />
    </mesh>
  );
};

// Judge's Bench Component
const JudgesBench = ({ onClick }) => {
  const benchRef = useRef();
  
  const [hovered, setHovered] = useState(false);
  
  return (
    <group 
      ref={benchRef}
      position={[0, 0, -4]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Bench Base */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[3, 1, 1.5]} />
        <meshStandardMaterial 
          color={hovered ? '#D4AF37' : '#4A3728'} 
          roughness={0.6}
        />
      </mesh>
      
      {/* Bench Top */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[3.2, 0.2, 1.7]} />
        <meshStandardMaterial 
          color={hovered ? '#F4C430' : '#6B4423'} 
          roughness={0.4}
        />
      </mesh>
      
      {/* Judge's Chair */}
      <mesh position={[0, 1, -0.5]} castShadow>
        <boxGeometry args={[0.8, 1.5, 0.8]} />
        <meshStandardMaterial color="#2C1810" roughness={0.7} />
      </mesh>
      
      {/* Gavel */}
      <Gavel position={[1, 1.3, 0]} />
      
      {/* Label */}
      {hovered && (
        <Html position={[0, 2, 0]} center>
          <div className="courtroom-label">Judge's Bench</div>
        </Html>
      )}
    </group>
  );
};

// Gavel Component with animation
const Gavel = ({ position }) => {
  const gavelRef = useRef();
  const [isStriking, setIsStriking] = useState(false);
  
  useFrame((state, delta) => {
    if (isStriking && gavelRef.current) {
      gavelRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 10) * 0.3;
    }
  });
  
  const handleClick = () => {
    setIsStriking(true);
    setTimeout(() => setIsStriking(false), 1000);
  };

  return (
    <group ref={gavelRef} position={position} onClick={handleClick}>
      {/* Handle */}
      <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#8B4513" roughness={0.5} />
      </mesh>
      
      {/* Head */}
      <mesh position={[0.4, 0.2, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.3, 8]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
};

// Witness Stand Component
const WitnessStand = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  return (
    <group 
      position={[2, 0, -2]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Platform */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.5, 0.6, 1.5]} />
        <meshStandardMaterial color="#6B4423" roughness={0.7} />
      </mesh>
      
      {/* Railing */}
      <mesh position={[0, 1, -0.6]} castShadow>
        <boxGeometry args={[1.5, 1, 0.1]} />
        <meshStandardMaterial color="#4A3728" roughness={0.6} />
      </mesh>
      
      {/* Microphone */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.8} />
      </mesh>
      
      {hovered && (
        <Html position={[0, 2, 0]} center>
          <div className="courtroom-label">Witness Stand</div>
        </Html>
      )}
    </group>
  );
};

// Jury Box Component
const JuryBox = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  // Create 12 jury seats
  const jurySeats = useMemo(() => {
    return Array(12).fill(0).map((_, i) => ({
      x: (i % 4) * 0.6 - 1.2,
      z: Math.floor(i / 4) * 0.8 - 1.5,
    }));
  }, []);

  return (
    <group 
      position={[-3, 0, -1]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Base */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[3, 0.4, 2.5]} />
        <meshStandardMaterial color="#5C4033" roughness={0.7} />
      </mesh>
      
      {/* Seats */}
      {jurySeats.map((seat, i) => (
        <mesh key={i} position={[seat.x, 0.6, seat.z]} castShadow>
          <boxGeometry args={[0.5, 0.8, 0.5]} />
          <meshStandardMaterial color="#4A3728" roughness={0.6} />
        </mesh>
      ))}
      
      {/* Railing */}
      <mesh position={[0, 1, 0.8]} castShadow>
        <boxGeometry args={[3, 1, 0.1]} />
        <meshStandardMaterial color="#3D2817" roughness={0.6} />
      </mesh>
      
      {hovered && (
        <Html position={[0, 2, 0]} center>
          <div className="courtroom-label">Jury Box (12 seats)</div>
        </Html>
      )}
    </group>
  );
};

// Lawyer Tables Component
const LawyerTables = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  return (
    <group 
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Prosecution Table */}
      <mesh position={[1.5, 0.4, 1]} castShadow>
        <boxGeometry args={[2, 0.8, 1]} />
        <meshStandardMaterial color="#6B4423" roughness={0.6} />
      </mesh>
      
      {/* Defense Table */}
      <mesh position={[-1.5, 0.4, 1]} castShadow>
        <boxGeometry args={[2, 0.8, 1]} />
        <meshStandardMaterial color="#6B4423" roughness={0.6} />
      </mesh>
      
      {/* Chairs */}
      {[1.5, -1.5].map((x, i) => (
        <mesh key={i} position={[x, 0.3, 1.8]} castShadow>
          <boxGeometry args={[0.6, 0.8, 0.6]} />
          <meshStandardMaterial color="#2C1810" roughness={0.7} />
        </mesh>
      ))}
      
      {hovered && (
        <Html position={[0, 1.5, 1]} center>
          <div className="courtroom-label">Counsel Tables</div>
        </Html>
      )}
    </group>
  );
};

// Gallery Seats Component
const GallerySeats = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  const rows = 3;
  const seatsPerRow = 6;
  
  const seats = useMemo(() => {
    const result = [];
    for (let row = 0; row < rows; row++) {
      for (let seat = 0; seat < seatsPerRow; seat++) {
        result.push({
          x: (seat - (seatsPerRow - 1) / 2) * 0.6,
          z: 3 + row * 0.8,
        });
      }
    }
    return result;
  }, []);

  return (
    <group 
      position={[0, 0, 0]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Floor platform */}
      <mesh position={[0, 0.1, 4]} castShadow>
        <boxGeometry args={[4, 0.2, 3]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
      
      {/* Seats */}
      {seats.map((seat, i) => (
        <mesh key={i} position={[seat.x, 0.4, seat.z]} castShadow>
          <boxGeometry args={[0.5, 0.6, 0.5]} />
          <meshStandardMaterial color="#5C4033" roughness={0.7} />
        </mesh>
      ))}
      
      {hovered && (
        <Html position={[0, 1.5, 4]} center>
          <div className="courtroom-label">Public Gallery</div>
        </Html>
      )}
    </group>
  );
};

// Decorative Elements Component
const DecorativeElements = () => {
  return (
    <group>
      {/* Columns */}
      {[-4, 4].map((x, i) => (
        <mesh key={i} position={[x, 2.5, -5]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 5, 8]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      
      {/* Flag */}
      <mesh position={[4, 3, -4]}>
        <boxGeometry args={[0.1, 2, 1.5]} />
        <meshStandardMaterial color="#002868" roughness={0.7} />
      </mesh>
      
      {/* Scales of Justice */}
      <mesh position={[0, 3.5, -5.5]}>
        <torusGeometry args={[0.5, 0.05, 8, 16]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.9} />
      </mesh>
    </group>
  );
};

export default CourtroomScene;
