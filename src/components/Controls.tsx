import React from 'react';
import { GeneratorSettings, PaletteName } from '../types';
import { ControlSlider } from './ControlSlider';
import { ColorPalette } from './ColorPalette';
import { PresetButtons } from './PresetButtons';
import { PALETTES } from '../utils/palettes';

interface ControlsProps {
  settings: GeneratorSettings;
  onSettingsChange: (settings: Partial<GeneratorSettings>) => void;
  currentPalette: PaletteName;
  onPaletteChange: (palette: PaletteName) => void;
  onGenerate: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  settings,
  onSettingsChange,
  currentPalette,
  onPaletteChange,
  onGenerate
}) => {
  const handleSettingChange = (key: keyof GeneratorSettings, value: number) => {
    onSettingsChange({ [key]: value });
  };

  return (
    <div className="controls">
      <h1>✨ Rose Quartz</h1>
      
      <ControlSlider
        label="Grid Density"
        value={settings.gridDensity}
        min={4}
        max={10}
        onChange={(value) => handleSettingChange('gridDensity', value)}
      />

      <ControlSlider
        label="Displacement"
        value={settings.displacement}
        min={5}
        max={80}
        onChange={(value) => handleSettingChange('displacement', value)}
      />

      <ControlSlider
        label="Color Variation"
        value={settings.colorVar}
        min={10}
        max={100}
        onChange={(value) => handleSettingChange('colorVar', value)}
        suffix="%"
      />

      <ControlSlider
        label="Edge Softness"
        value={settings.edgeSoft}
        min={0}
        max={10}
        onChange={(value) => handleSettingChange('edgeSoft', value)}
        suffix="px"
      />

      <ControlSlider
        label="Animation Flow"
        value={settings.animSpeed}
        min={0}
        max={100}
        onChange={(value) => handleSettingChange('animSpeed', value)}
        suffix="%"
      />

      <ColorPalette palette={PALETTES[currentPalette]} />

      <PresetButtons onPresetSelect={onPaletteChange} />

      <div className="generate-section">
        <button className="generate-btn" onClick={onGenerate}>
          🎨 Generate Pattern
        </button>
        <p className="generate-hint">
          Adjust settings above, then click to generate your pattern
        </p>
      </div>
    </div>
  );
}; 