import React from 'react';
import { Controls } from './components/Controls';
import { Canvas } from './components/Canvas';
import { usePolygonGenerator } from './hooks/usePolygonGenerator';
import './App.css';

function App() {
  const {
    settings,
    currentPalette,
    points,
    triangles,
    time,
    isAnimating,
    canvasSize,
    handleSettingsChange,
    handlePaletteChange,
    handleGenerate
  } = usePolygonGenerator();

  return (
    <div className="App">
      <Controls
        settings={settings}
        onSettingsChange={handleSettingsChange}
        currentPalette={currentPalette}
        onPaletteChange={handlePaletteChange}
        onGenerate={handleGenerate}
      />
      <Canvas
        width={canvasSize.width}
        height={canvasSize.height}
        settings={settings}
        points={points}
        triangles={triangles}
        isAnimating={isAnimating}
        time={time}
      />
    </div>
  );
}

export default App;
