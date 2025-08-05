export interface Point {
  x: number;
  y: number;
  originalX: number;
  originalY: number;
  offsetX: number;
  offsetY: number;
}

export interface Triangle {
  indices: [number, number, number];
  color: string;
}

export interface GeneratorSettings {
  gridDensity: number;
  displacement: number;
  colorVar: number;
  edgeSoft: number;
  animSpeed: number;
}

export interface ColorPalette {
  name: string;
  colors: string[];
}

export type PaletteName = 'rose' | 'sage' | 'lavender' | 'ocean'; 