import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Icosahedron } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

const FloatingCoin = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={1.5}>
      <mesh ref={ref} position={position} scale={scale}>
        <cylinderGeometry args={[0.5, 0.5, 0.08, 32]} />
        <meshStandardMaterial color="#00C896" metalness={0.8} roughness={0.2} emissive="#00C896" emissiveIntensity={0.3} />
      </mesh>
    </Float>
  );
};

const GlowOrb = ({ position, color, size = 0.3 }: { position: [number, number, number]; color: string; size?: number }) => {
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={2}>
      <Sphere args={[size, 32, 32]} position={position}>
        <MeshDistortMaterial color={color} emissive={color} emissiveIntensity={0.4} distort={0.3} speed={2} transparent opacity={0.7} />
      </Sphere>
    </Float>
  );
};

const FloatingGeometry = ({ position }: { position: [number, number, number] }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.2;
      ref.current.rotation.z = state.clock.elapsedTime * 0.3;
    }
  });
  return (
    <Float speed={1} rotationIntensity={1} floatIntensity={1}>
      <Icosahedron ref={ref} args={[0.4, 0]} position={position}>
        <meshStandardMaterial color="#F5A623" wireframe metalness={0.5} roughness={0.3} emissive="#F5A623" emissiveIntensity={0.2} />
      </Icosahedron>
    </Float>
  );
};

const Particles = ({ count = 50 }: { count?: number }) => {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    return positions;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
      ref.current.rotation.x = state.clock.elapsedTime * 0.01;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={points} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#00C896" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

const FloatingRing = ({ position }: { position: [number, number, number] }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.4;
      ref.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });
  return (
    <Float speed={1.2} floatIntensity={1}>
      <Torus ref={ref} args={[0.5, 0.05, 16, 32]} position={position}>
        <meshStandardMaterial color="#00C896" metalness={0.9} roughness={0.1} emissive="#00C896" emissiveIntensity={0.2} />
      </Torus>
    </Float>
  );
};

interface FloatingSceneProps {
  variant?: 'full' | 'subtle' | 'hero';
  className?: string;
}

const FloatingScene = ({ variant = 'subtle', className = '' }: FloatingSceneProps) => {
  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={0.8} color="#00C896" />
        <pointLight position={[-5, -5, 3]} intensity={0.4} color="#F5A623" />

        {variant === 'full' && (
          <>
            <FloatingCoin position={[-2, 1.5, 0]} scale={1.2} />
            <FloatingCoin position={[2.5, -1, -1]} scale={0.8} />
            <GlowOrb position={[3, 2, -2]} color="#00C896" size={0.4} />
            <GlowOrb position={[-3, -1.5, -1]} color="#F5A623" size={0.25} />
            <GlowOrb position={[0, -2.5, -2]} color="#FF4757" size={0.2} />
            <FloatingGeometry position={[-1.5, -2, -1]} />
            <FloatingRing position={[1, 2.5, -1.5]} />
            <Particles count={80} />
          </>
        )}

        {variant === 'hero' && (
          <>
            <FloatingCoin position={[0, 0, 0]} scale={2} />
            <GlowOrb position={[2, 1, -1]} color="#00C896" size={0.5} />
            <GlowOrb position={[-2, -1, -1]} color="#F5A623" size={0.3} />
            <FloatingRing position={[1.5, -1.5, -0.5]} />
            <Particles count={40} />
          </>
        )}

        {variant === 'subtle' && (
          <>
            <GlowOrb position={[3, 2, -3]} color="#00C896" size={0.3} />
            <GlowOrb position={[-3, -2, -2]} color="#F5A623" size={0.2} />
            <Particles count={30} />
          </>
        )}
      </Canvas>
    </div>
  );
};

export default FloatingScene;
