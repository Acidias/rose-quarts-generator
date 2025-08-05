import React from 'react';
import { ColorPalette as ColorPaletteType } from '../types';

interface ColorPaletteProps {
  palette: ColorPaletteType;
  onColorSelect?: (color: string) => void;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({ palette }) => {
  return (
    <div className="control-group">
      <label>Color Palette</label>
      <div className="color-grid">
        {palette.colors.map((color, index) => (
          <div
            key={index}
            className="color-swatch"
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  );
}; 