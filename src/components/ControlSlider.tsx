import React from 'react';

interface ControlSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  suffix?: string;
  step?: number;
}

export const ControlSlider: React.FC<ControlSliderProps> = ({
  label,
  value,
  min,
  max,
  onChange,
  suffix = '',
  step = 1
}) => {
  return (
    <div className="control-group">
      <label>{label}</label>
      <div className="slider-container">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          step={step}
          onChange={(e) => onChange(parseInt(e.target.value))}
        />
        <div className="value-display">
          {value}{suffix}
        </div>
      </div>
    </div>
  );
}; 