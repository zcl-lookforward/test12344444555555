import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShapeType } from '../types';

interface NebulaParticlesProps {
  shape: ShapeType;
}

const COUNT = 15000;
const MOVEMENT_SPEED = 0.04;
const HOVER_SPEED = 0.2;

// --- Math Generators ---

// 1. Christmas Tree
const generateTree = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    // Height: 0 to 10 mostly, tapering to top
    const y = (Math.random() * 10) - 5; 
    // Radius decreases as Y increases
    const radiusBase = 3.5 * (1 - (y + 5) / 10);
    const radius = Math.random() * radiusBase;
    const angle = Math.random() * Math.PI * 2;

    positions[i3] = Math.cos(angle) * radius;
    positions[i3 + 1] = y;
    positions[i3 + 2] = Math.sin(angle) * radius;
  }
  return positions;
};

// 2. Explosion / Random Cloud
const generateExplosion = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    // Random sphere distribution
    const r = 15 * Math.cbrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);
  }
  return positions;
};

// 3. Heart
const generateHeart = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    // Parametric heart
    // x = 16sin^3(t)
    // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
    // We create a 3D volume by rotating or adding depth
    const t = Math.random() * Math.PI * 2;
    // Add volume
    const r = Math.random(); 
    const scale = 0.3;

    // Base 2D heart
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    
    // Add depth (z) and scatter slightly inside
    const z = (Math.random() - 0.5) * 6 * r;
    x *= r;
    y *= r;

    positions[i3] = x * scale;
    positions[i3 + 1] = y * scale;
    positions[i3 + 2] = z;
  }
  return positions;
};

// 4. Galaxy (Spiral)
const generateGalaxy = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  const branches = 5;
  const radiusMax = 8;
  const spin = 1;
  const randomness = 0.5;
  const randomnessPower = 3;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * radiusMax;
    const branchAngle = (i % branches) / branches * Math.PI * 2;
    const spinAngle = radius * spin;

    const randomX = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius;
    const randomY = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius;
    const randomZ = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius;

    positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    positions[i3 + 1] = (randomY * 2) * 0.5; // Flatten galaxy slightly
    positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;
  }
  return positions;
};

export const NebulaParticles: React.FC<NebulaParticlesProps> = ({ shape }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Precompute shapes
  const shapes = useMemo(() => {
    return {
      [ShapeType.TREE]: generateTree(COUNT),
      [ShapeType.EXPLODE_1]: generateExplosion(COUNT),
      [ShapeType.HEART]: generateHeart(COUNT),
      [ShapeType.EXPLODE_2]: generateExplosion(COUNT),
      [ShapeType.GALAXY]: generateGalaxy(COUNT),
    };
  }, []);

  // Initialize current positions array
  const currentPositions = useMemo(() => new Float32Array(shapes[ShapeType.TREE]), [shapes]);
  
  // Generate colors (Blue/Cyan gradients)
  const colors = useMemo(() => {
    const array = new Float32Array(COUNT * 3);
    const color1 = new THREE.Color('#00ffff'); // Cyan
    const color2 = new THREE.Color('#0011ff'); // Deep Blue
    const color3 = new THREE.Color('#8a2be2'); // Violet
    
    for (let i = 0; i < COUNT; i++) {
      const mixedColor = color1.clone().lerp(color2, Math.random()).lerp(color3, Math.random() * 0.5);
      array[i * 3] = mixedColor.r;
      array[i * 3 + 1] = mixedColor.g;
      array[i * 3 + 2] = mixedColor.b;
    }
    return array;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const target = shapes[shape];

    // Animation Loop
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      
      // Interpolate position towards target
      // We use a simple lerp. For 15k particles, this is efficient enough.
      positions[i3] += (target[i3] - positions[i3]) * MOVEMENT_SPEED;
      positions[i3 + 1] += (target[i3 + 1] - positions[i3 + 1]) * MOVEMENT_SPEED;
      positions[i3 + 2] += (target[i3 + 2] - positions[i3 + 2]) * MOVEMENT_SPEED;

      // Add a subtle "Nebula" wobble/breathe effect
      const time = state.clock.getElapsedTime();
      const wobble = Math.sin(time * 0.5 + positions[i3]) * 0.005;
      positions[i3] += wobble;
      positions[i3+1] += wobble;
    }

    geometry.attributes.position.needsUpdate = true;
    
    // Rotate the whole system slowly
    pointsRef.current.rotation.y += 0.001;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          array={currentPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.8}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
};
