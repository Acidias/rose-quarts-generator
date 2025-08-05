import { Point, Triangle, GeneratorSettings } from '../types';
import { getRandomColor } from './palettes';

export interface MeshData {
  points: Point[];
  triangles: Triangle[];
}

// Performance constants
const MAX_GRID_SIZE = 15; // Maximum grid dimension to prevent performance issues
const MIN_SPACING = 50; // Minimum spacing between points

export const generateTriangulatedMesh = (
  width: number,
  height: number,
  settings: GeneratorSettings,
  palette: string[]
): MeshData => {
  const { displacement, gridDensity } = settings;
  
  const points: Point[] = [];
  const triangles: Triangle[] = [];
  
  // Calculate grid dimensions based on density and canvas size
  // Use gridDensity as a scaling factor rather than direct grid size
  const baseSpacing = Math.max(MIN_SPACING, Math.sqrt((width * height) / (gridDensity * gridDensity * 2)));
  
  let cols = Math.floor(width / baseSpacing);
  let rows = Math.floor(height / baseSpacing);
  
  // Enforce maximum grid size for performance
  cols = Math.min(cols, MAX_GRID_SIZE);
  rows = Math.min(rows, MAX_GRID_SIZE);
  
  // Ensure minimum grid size
  cols = Math.max(cols, 3);
  rows = Math.max(rows, 3);
  
  // Pre-calculate all random values for better performance
  const totalPoints = (cols + 1) * (rows + 1);
  const randomData = new Float32Array(totalPoints * 4);
  
  // Generate all random values at once
  for (let i = 0; i < totalPoints * 4; i++) {
    randomData[i] = Math.random();
  }
  
  // Create displaced grid points
  let pointIndex = 0;
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const baseX = (x / cols) * width;
      const baseY = (y / rows) * height;
      
      // Use pre-generated random values
      const randIdx = pointIndex * 4;
      const dispX = (randomData[randIdx] - 0.5) * displacement;
      const dispY = (randomData[randIdx + 1] - 0.5) * displacement;
      const offsetX = randomData[randIdx + 2] * Math.PI * 2;
      const offsetY = randomData[randIdx + 3] * Math.PI * 2;
      
      points.push({
        x: baseX + dispX,
        y: baseY + dispY,
        originalX: baseX + dispX,
        originalY: baseY + dispY,
        offsetX: offsetX,
        offsetY: offsetY
      });
      pointIndex++;
    }
  }
  
  // Pre-generate colors for all triangles
  const triangleCount = rows * cols * 2;
  const precomputedColors: string[] = new Array(triangleCount);
  
  // Batch color generation
  for (let i = 0; i < triangleCount; i++) {
    precomputedColors[i] = getRandomColor(palette, settings.colorVar);
  }
  
  // Generate triangles efficiently
  let triangleIndex = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const topLeft = y * (cols + 1) + x;
      const topRight = topLeft + 1;
      const bottomLeft = (y + 1) * (cols + 1) + x;
      const bottomRight = bottomLeft + 1;
      
      // Create two triangles per grid cell
      triangles.push({
        indices: [topLeft, topRight, bottomLeft],
        color: precomputedColors[triangleIndex++]
      });
      triangles.push({
        indices: [topRight, bottomRight, bottomLeft],
        color: precomputedColors[triangleIndex++]
      });
    }
  }
  
  console.log(`Generated mesh: ${cols}x${rows} grid, ${points.length} points, ${triangles.length} triangles`);
  
  return { points, triangles };
};

// Optimized color update function
export const updateTriangleColors = (
  triangles: Triangle[],
  settings: GeneratorSettings,
  palette: string[]
): Triangle[] => {
  // Pre-generate all colors
  const newColors = new Array(triangles.length);
  for (let i = 0; i < triangles.length; i++) {
    newColors[i] = getRandomColor(palette, settings.colorVar);
  }
  
  // Map with pre-generated colors
  return triangles.map((triangle, index) => ({
    ...triangle,
    color: newColors[index]
  }));
};