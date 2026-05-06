import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text, Line } from '@react-three/drei';
import * as THREE from 'three';

// Legal Visualizer Component - 3D data visualization for legal concepts
const LegalVisualizer = ({ data, visualizationType = 'timeline', onNodeClick }) => {
  return (
    <div className="w-full h-full legal-visualizer">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={60} />
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        
        {/* Visualization based on type */}
        {visualizationType === 'timeline' && (
          <TimelineVisualization data={data} onNodeClick={onNodeClick} />
        )}
        
        {visualizationType === 'hierarchy' && (
          <HierarchyVisualization data={data} onNodeClick={onNodeClick} />
        )}
        
        {visualizationType === 'network' && (
          <NetworkVisualization data={data} onNodeClick={onNodeClick} />
        )}
        
        {visualizationType === 'globe' && (
          <GlobeVisualization data={data} onNodeClick={onNodeClick} />
        )}
      </Canvas>
    </div>
  );
};

// Timeline Visualization
const TimelineVisualization = ({ data, onNodeClick }) => {
  const groupRef = useRef();
  
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  const events = useMemo(() => data?.events || [], [data]);

  return (
    <group ref={groupRef}>
      {/* Timeline line */}
      <Line
        points={events.map((_, i) => [i * 2 - events.length, 0, 0])}
        color="#D4AF37"
        lineWidth={2}
      />
      
      {/* Event nodes */}
      {events.map((event, i) => (
        <TimelineNode
          key={event.id || i}
          event={event}
          position={[i * 2 - events.length, 0, 0]}
          onClick={() => onNodeClick?.(event)}
        />
      ))}
    </group>
  );
};

// Timeline Node Component
const TimelineNode = ({ event, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef();
  
  useFrame((state, delta) => {
    if (meshRef.current && hovered) {
      meshRef.current.scale.setScalar(1.2);
    } else if (meshRef.current) {
      meshRef.current.scale.setScalar(1);
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'upcoming': return '#0ea5e9';
      default: return '#D4AF37';
    }
  };

  return (
    <group 
      ref={meshRef}
      position={event.position || [0, 0, 0]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Node sphere */}
      <mesh castShadow>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial 
          color={getStatusColor(event.status)} 
          roughness={0.4}
          metalness={0.6}
          emissive={hovered ? getStatusColor(event.status) : '#000000'}
          emissiveIntensity={hovered ? 0.5 : 0}
        />
      </mesh>
      
      {/* Label */}
      {hovered && (
        <Text
          position={[0, 0.5, 0]}
          fontSize={0.3}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {event.title}
        </Text>
      )}
      
      {/* Connection line to next node */}
      <Line
        points={[[0, 0, 0], [2, 0, 0]]}
        color="#D4AF37"
        lineWidth={1}
        opacity={0.5}
        transparent
      />
    </group>
  );
};

// Hierarchy Visualization (for law hierarchies)
const HierarchyVisualization = ({ data, onNodeClick }) => {
  const nodes = useMemo(() => {
    if (!data) return [];
    
    const result = [];
    const traverse = (item, level = 0, parentX = 0) => {
      const x = parentX + (item.x || 0);
      const y = -level * 2;
      
      result.push({
        ...item,
        position: [x, y, 0],
        level,
      });
      
      if (item.children) {
        const childSpacing = 3 / (item.children.length + 1);
        item.children.forEach((child, i) => {
          traverse(child, level + 1, x - 1.5 + childSpacing * (i + 1));
        });
      }
    };
    
    traverse(data);
    return result;
  }, [data]);

  return (
    <group>
      {nodes.map((node, i) => (
        <HierarchyNode
          key={node.id || i}
          node={node}
          onClick={() => onNodeClick?.(node)}
        />
      ))}
      
      {/* Connection lines */}
      {nodes.map((node, i) =>
        node.children?.map((child, j) => (
          <Line
            key={`line-${i}-${j}`}
            points={[
              node.position,
              [child.position[0], node.position[1] - 1, 0],
              child.position,
            ]}
            color="#D4AF37"
            lineWidth={1}
            opacity={0.5}
            transparent
          />
        ))
      )}
    </group>
  );
};

// Hierarchy Node Component
const HierarchyNode = ({ node, onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  const getLevelColor = (level) => {
    const colors = ['#1a365d', '#0ea5e9', '#38bdf8', '#7dd3fc'];
    return colors[level % colors.length];
  };

  return (
    <group
      position={node.position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.8, 0.5]} />
        <meshStandardMaterial 
          color={hovered ? '#D4AF37' : getLevelColor(node.level)} 
          roughness={0.6}
        />
      </mesh>
      
      {hovered && (
        <Text
          position={[0, 0, 0.3]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {node.title}
        </Text>
      )}
    </group>
  );
};

// Network Visualization (for evidence connections)
const NetworkVisualization = ({ data, onNodeClick }) => {
  const nodes = useMemo(() => data?.nodes || [], [data]);
  const connections = useMemo(() => data?.connections || [], [data]);

  return (
    <group>
      {/* Connection lines */}
      {connections.map((conn, i) => (
        <Line
          key={i}
          points={[
            nodes.find(n => n.id === conn.from)?.position || [0, 0, 0],
            nodes.find(n => n.id === conn.to)?.position || [0, 0, 0],
          ]}
          color="#D4AF37"
          lineWidth={1}
          opacity={0.5}
          transparent
        />
      ))}
      
      {/* Nodes */}
      {nodes.map((node, i) => (
        <NetworkNode
          key={node.id || i}
          node={node}
          onClick={() => onNodeClick?.(node)}
        />
      ))}
    </group>
  );
};

// Network Node Component
const NetworkNode = ({ node, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);
  
  const handleClick = () => {
    setSelected(!selected);
    onClick?.();
  };

  return (
    <group
      position={node.position || [0, 0, 0]}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh castShadow scale={selected ? 1.3 : hovered ? 1.1 : 1}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial 
          color={selected ? '#D4AF37' : node.color || '#0ea5e9'} 
          roughness={0.4}
          metalness={0.6}
          emissive={hovered || selected ? node.color || '#0ea5e9' : '#000000'}
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {hovered && (
        <Text
          position={[0, 0.6, 0]}
          fontSize={0.25}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {node.label}
        </Text>
      )}
    </group>
  );
};

// Globe Visualization (for jurisdiction maps)
const GlobeVisualization = ({ data, onNodeClick }) => {
  const globeRef = useRef();
  const jurisdictions = useMemo(() => data?.jurisdictions || [], [data]);
  
  useFrame((state, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group>
      {/* Globe */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[3, 32, 32]} />
        <meshStandardMaterial 
          color="#1a365d" 
          roughness={0.8}
          metalness={0.2}
          wireframe
        />
      </mesh>
      
      {/* Jurisdiction markers */}
      {jurisdictions.map((jurisdiction, i) => (
        <JurisdictionMarker
          key={jurisdiction.id || i}
          jurisdiction={jurisdiction}
          onClick={() => onNodeClick?.(jurisdiction)}
        />
      ))}
      
      {/* Inner glow */}
      <mesh>
        <sphereGeometry args={[2.9, 32, 32]} />
        <meshStandardMaterial 
          color="#0ea5e9" 
          transparent
          opacity={0.1}
        />
      </mesh>
    </group>
  );
};

// Jurisdiction Marker Component
const JurisdictionMarker = ({ jurisdiction, onClick }) => {
  const [hovered, setHovered] = useState(false);
  
  // Convert lat/lon to 3D position
  const latLonToVector3 = (lat, lon, radius) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    
    return [x, y, z];
  };

  const position = latLonToVector3(
    jurisdiction.lat || 0,
    jurisdiction.lon || 0,
    3.1
  );

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh castShadow>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial 
          color={hovered ? '#D4AF37' : '#10b981'} 
          emissive={hovered ? '#D4AF37' : '#000000'}
          emissiveIntensity={hovered ? 0.5 : 0}
        />
      </mesh>
      
      {hovered && (
        <Text
          position={[0, 0.3, 0]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {jurisdiction.name}
        </Text>
      )}
    </group>
  );
};

export default LegalVisualizer;
