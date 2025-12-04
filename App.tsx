import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { NebulaParticles } from './components/NebulaParticles';
import { Overlay } from './components/Overlay';
import { ShapeType } from './types';

const App: React.FC = () => {
  const [shape, setShape] = useState<ShapeType>(ShapeType.TREE);

  const handleNextShape = () => {
    setShape((prev) => {
      const next = (prev + 1) % 5; 
      return next as ShapeType;
    });
  };

  return (
    <div className="relative w-full h-full bg-[#000005]">
      <Overlay currentShape={shape} onClick={handleNextShape} />
      
      {/* Click listener on the full container to easier interaction */}
      <div className="absolute inset-0 z-0" onClick={handleNextShape}>
        <Canvas
          camera={{ position: [0, 0, 12], fov: 60 }}
          dpr={[1, 2]} // Handle high DPI screens
          gl={{ antialias: false, alpha: false }} // Optimization
        >
          <color attach="background" args={['#000005']} />
          
          <Suspense fallback={null}>
            <NebulaParticles shape={shape} />
            
            {/* Background Atmosphere */}
            <Stars 
              radius={100} 
              depth={50} 
              count={5000} 
              factor={4} 
              saturation={0} 
              fade 
              speed={1} 
            />
          </Suspense>

          {/* Post Processing for the "Nebula" Glow */}
          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={0.2} 
              mipmapBlur 
              intensity={1.5} 
              radius={0.6}
            />
          </EffectComposer>

          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            minDistance={4} 
            maxDistance={25}
            rotateSpeed={0.5}
            autoRotate={true}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>
    </div>
  );
};

export default App;