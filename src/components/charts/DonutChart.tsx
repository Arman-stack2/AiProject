import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useMemo, useState } from 'react';
import * as THREE from 'three';
import { formatCurrency } from '@/constants/categories';

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  centerLabel?: string;
  centerValue?: string;
}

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

/** A single torus segment representing a category */
const TorusSegment = ({
  startAngle,
  arcLength,
  color,
  onHover,
  onUnhover,
}: {
  startAngle: number;
  arcLength: number;
  color: string;
  onHover: () => void;
  onUnhover: () => void;
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const hex = useMemo(() => hslToHex(color), [color]);

  const geometry = useMemo(() => {
    const R = 1.1; // major radius
    const r = 0.35; // tube radius
    const tubularSegments = Math.max(8, Math.floor(arcLength * 40));
    const radialSegments = 24;

    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    for (let j = 0; j <= tubularSegments; j++) {
      const u = startAngle + (j / tubularSegments) * arcLength;
      for (let i = 0; i <= radialSegments; i++) {
        const v = (i / radialSegments) * Math.PI * 2;
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const y = (R + r * Math.cos(v)) * Math.sin(u);
        const z = r * Math.sin(v);

        positions.push(x, y, z);

        const nx = Math.cos(v) * Math.cos(u);
        const ny = Math.cos(v) * Math.sin(u);
        const nz = Math.sin(v);
        normals.push(nx, ny, nz);
      }
    }

    for (let j = 0; j < tubularSegments; j++) {
      for (let i = 0; i < radialSegments; i++) {
        const a = j * (radialSegments + 1) + i;
        const b = a + radialSegments + 1;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }, [startAngle, arcLength]);

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      onPointerOver={(e) => { e.stopPropagation(); onHover(); }}
      onPointerOut={onUnhover}
    >
      <meshStandardMaterial
        color={hex}
        emissive={hex}
        emissiveIntensity={0.5}
        metalness={0.7}
        roughness={0.2}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
};

/** Glowing nebula-like particles around the torus */
const NebulaParticles = ({ data }: { data: { color: string }[] }) => {
  const ref = useRef<THREE.Points>(null);
  const count = 200;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    let hexColors = data.map(d => new THREE.Color(hslToHex(d.color)));
    
    // Fallback if data is empty
    if (hexColors.length === 0) {
      hexColors = [new THREE.Color('#00C896')];
    }

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const tubeAngle = Math.random() * Math.PI * 2;
      const R = 1.1 + (Math.random() - 0.5) * 0.8;
      const r = 0.35 + (Math.random() - 0.5) * 0.6;

      pos[i * 3] = (R + r * Math.cos(tubeAngle)) * Math.cos(angle);
      pos[i * 3 + 1] = (R + r * Math.cos(tubeAngle)) * Math.sin(angle);
      pos[i * 3 + 2] = r * Math.sin(tubeAngle);

      const c = hexColors[Math.floor(Math.random() * hexColors.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [data]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.025} vertexColors transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

/** Orbital ring decoration */
const OrbitalRing = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.05;
    }
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.7, 0.005, 8, 128]} />
      <meshBasicMaterial color="#00C896" transparent opacity={0.25} />
    </mesh>
  );
};

const RotatingGroup = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.08;
    }
  });
  return <group ref={ref} rotation={[0.5, 0, 0]}>{children}</group>;
};

const DonutChart = ({ data, centerLabel, centerValue }: DonutChartProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);

  const segments = useMemo(() => {
    if (data.length === 0 || total === 0) return [];
    const gap = 0.04;
    const totalGap = gap * data.length;
    const availableArc = Math.PI * 2 - totalGap;
    let currentAngle = 0;

    return data.map((item) => {
      const proportion = item.value / total;
      const arcLength = proportion * availableArc;
      const seg = { ...item, startAngle: currentAngle, arcLength };
      currentAngle += arcLength + gap;
      return seg;
    });
  }, [data, total]);

  return (
    <div className="relative h-[280px]">
      <Canvas
        camera={{ position: [0, 0, 3.5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[3, 3, 5]} intensity={1.2} color="#00C896" />
        <pointLight position={[-3, -2, 3]} intensity={0.6} color="#F5A623" />
        <pointLight position={[0, 0, 5]} intensity={0.4} color="#8B5CF6" />
        <pointLight position={[0, -3, 2]} intensity={0.3} color="#3B82F6" />

        <RotatingGroup>
          {segments.map((seg, i) => (
            <TorusSegment
              key={seg.name}
              startAngle={seg.startAngle}
              arcLength={seg.arcLength}
              color={seg.color}
              onHover={() => setHovered(i)}
              onUnhover={() => setHovered(null)}
            />
          ))}
          <NebulaParticles data={data} />
          <OrbitalRing />
        </RotatingGroup>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>

      {/* Center label overlay */}
      {centerLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{centerLabel}</span>
          <span className="text-xl font-heading font-bold text-foreground">{centerValue}</span>
        </div>
      )}

      {/* Hover tooltip */}
      {hovered !== null && segments[hovered] && (
        <div
          className="absolute top-3 right-3 rounded-lg border border-border/60 px-3 py-2 shadow-lg pointer-events-none"
          style={{ backgroundColor: 'hsl(228 18% 14%)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: hslToHex(segments[hovered].color) }}
            />
            <span className="text-xs text-foreground font-medium">{segments[hovered].name}</span>
          </div>
          <p className="text-sm font-semibold text-foreground mt-1 pl-5">
            {formatCurrency(segments[hovered].value)}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-wrap justify-center gap-x-3 gap-y-1 px-2">
        {data.map((item) => (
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
