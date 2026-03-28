import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import { useRef, useMemo, useState } from 'react';
import * as THREE from 'three';
import { formatCurrency } from '@/constants/categories';

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  centerLabel?: string;
  centerValue?: string;
}

/** Convert CSS hsl(...) string to a THREE.Color-compatible hex */
const hslToHex = (hslStr: string): string => {
  const match = hslStr.match(/[\d.]+/g);
  if (!match || match.length < 3) return '#888888';
  const h = parseFloat(match[0]) / 360;
  const s = parseFloat(match[1]) / 100;
  const l = parseFloat(match[2]) / 100;
  const color = new THREE.Color();
  color.setHSL(h, s, l);
  return `#${color.getHexString()}`;
};

const CategorySphere = ({
  color,
  position,
  size,
  onHover,
  onUnhover,
}: {
  color: string;
  position: [number, number, number];
  size: number;
  onHover: () => void;
  onUnhover: () => void;
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const hex = useMemo(() => hslToHex(color), [color]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.8}>
      <mesh
        ref={ref}
        position={position}
        onPointerOver={(e) => { e.stopPropagation(); onHover(); }}
        onPointerOut={onUnhover}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <MeshDistortMaterial
          color={hex}
          emissive={hex}
          emissiveIntensity={0.35}
          distort={0.15}
          speed={1.5}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>
    </Float>
  );
};

const CenterSphere = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.15;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.45, 32, 32]} />
      <meshStandardMaterial
        color="#1a1d2e"
        transparent
        opacity={0.6}
        metalness={0.9}
        roughness={0.1}
      />
    </mesh>
  );
};

const DonutChart = ({ data, centerLabel, centerValue }: DonutChartProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);

  const spheres = useMemo(() => {
    if (data.length === 0) return [];
    const sorted = [...data].sort((a, b) => b.value - a.value);
    const angleStep = (2 * Math.PI) / sorted.length;
    const radius = 1.3;

    return sorted.map((item, i) => {
      const angle = angleStep * i - Math.PI / 2;
      const proportion = item.value / total;
      const size = 0.2 + proportion * 0.6;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = (Math.random() - 0.5) * 0.3;
      return { ...item, position: [x, y, z] as [number, number, number], size, index: i };
    });
  }, [data, total]);

  return (
    <div className="relative h-[240px]">
      <Canvas camera={{ position: [0, 0, 4], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[3, 3, 5]} intensity={1} color="#00C896" />
        <pointLight position={[-3, -2, 3]} intensity={0.5} color="#F5A623" />
        <pointLight position={[0, 0, 4]} intensity={0.3} color="#ffffff" />

        <CenterSphere />

        {spheres.map((sphere, i) => (
          <CategorySphere
            key={sphere.name}
            color={sphere.color}
            position={sphere.position}
            size={sphere.size}
            onHover={() => setHovered(i)}
            onUnhover={() => setHovered(null)}
          />
        ))}
      </Canvas>

      {/* Center label overlay */}
      {centerLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
          <span className="text-lg font-heading font-bold text-foreground">{centerValue}</span>
        </div>
      )}

      {/* Hover tooltip */}
      {hovered !== null && spheres[hovered] && (
        <div className="absolute top-3 right-3 rounded-lg border border-border/60 px-3 py-2 shadow-lg pointer-events-none"
          style={{ backgroundColor: 'hsl(228 18% 14%)' }}
        >
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: hslToHex(spheres[hovered].color) }} />
            <span className="text-xs text-foreground font-medium">{spheres[hovered].name}</span>
          </div>
          <p className="text-sm font-semibold text-foreground mt-1 pl-5">
            {formatCurrency(spheres[hovered].value)}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-wrap justify-center gap-x-3 gap-y-1 px-2">
        {data.map((item, i) => (
          <div key={item.name} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hslToHex(item.color) }} />
            <span className="text-[10px] text-muted-foreground">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonutChart;
