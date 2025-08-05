import React from 'react';
import { PaletteName } from '../types';

interface PresetButtonsProps {
  onPresetSelect: (preset: PaletteName) => void;
}

export const PresetButtons: React.FC<PresetButtonsProps> = ({ onPresetSelect }) => {
  const presets: Array<{ name: PaletteName; label: string }> = [
    { name: 'rose', label: 'Rose Quartz' },
    { name: 'sage', label: 'Sage Green' },
    { name: 'lavender', label: 'Lavender' },
    { name: 'ocean', label: 'Ocean Blue' }
  ];

  return (
    <div className="preset-buttons">
      {presets.map((preset) => (
        <button
          key={preset.name}
          className="preset-btn"
          onClick={() => onPresetSelect(preset.name)}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}; 