import React from 'react';
import { ShapeType } from '../types';

interface OverlayProps {
  currentShape: ShapeType;
  onClick: () => void;
}

export const Overlay: React.FC<OverlayProps> = ({ currentShape, onClick }) => {
  const getLabel = () => {
    switch (currentShape) {
      case ShapeType.TREE: return "Nebula Christmas Tree";
      case ShapeType.EXPLODE_1:
      case ShapeType.EXPLODE_2: return "Dispersing...";
      case ShapeType.HEART: return "Cosmic Love";
      case ShapeType.GALAXY: return "The Galaxy";
      default: return "";
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 drop-shadow-[0_0_15px_rgba(0,255,255,0.5)] tracking-wider">
          {getLabel()}
        </h1>
        <p className="text-blue-200 mt-2 text-sm md:text-base opacity-80 font-light tracking-widest uppercase">
          Interactive Particle Experience
        </p>
      </div>

      <div className="text-center pointer-events-auto cursor-pointer" onClick={onClick}>
        <div className="inline-block px-6 py-3 rounded-full border border-cyan-500/30 bg-black/40 backdrop-blur-md hover:bg-cyan-900/40 transition-all duration-300 group">
          <span className="text-cyan-100 text-sm group-hover:text-white transition-colors">
            Tap to Transform
          </span>
        </div>
      </div>
    </div>
  );
};
