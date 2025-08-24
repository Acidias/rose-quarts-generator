import { createCanvas, Canvas, CanvasRenderingContext2D } from 'canvas';
import { Point, Triangle, GeneratorSettings } from '../types';
import { generateTriangulatedMesh, updateTriangleColors } from './meshGenerator';
import { PALETTES } from './palettes';
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

export interface AnimationConfig {
  settings: GeneratorSettings;
  palette: string;
  duration: number; // seconds
  fps: number;
  width: number;
  height: number;
}

export interface AnimationFrame {
  points: Point[];
  triangles: Triangle[];
  time: number;
}

// Generate animation frames programmatically
export const generateAnimationFrames = (
  config: AnimationConfig
): AnimationFrame[] => {
  const { settings, palette, duration, fps, width, height } = config;
  const totalFrames = Math.floor(duration * fps);
  const frames: AnimationFrame[] = [];
  
  // Generate base mesh
  const paletteColors = PALETTES[palette as keyof typeof PALETTES]?.colors || PALETTES.rose.colors;
  const meshData = generateTriangulatedMesh(width, height, settings, paletteColors);
  
  // Generate frames
  for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
    const time = (frameIndex / fps) * 2 * Math.PI; // Complete cycle over duration
    
    // Animate points
    const animatedPoints = meshData.points.map(point => ({
      ...point,
      x: point.originalX + Math.sin(time + point.offsetX) * 2 * (settings.animSpeed / 100),
      y: point.originalY + Math.cos(time + point.offsetY) * 2 * (settings.animSpeed / 100)
    }));
    
    frames.push({
      points: animatedPoints,
      triangles: meshData.triangles,
      time
    });
  }
  
  return frames;
};

// Render a single frame to canvas
export const renderFrame = (
  canvas: Canvas,
  ctx: CanvasRenderingContext2D,
  frame: AnimationFrame,
  settings: GeneratorSettings
): void => {
  const { width, height } = canvas;
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Apply blur filter
  if (settings.edgeSoft > 0) {
    // Note: Node canvas doesn't support CSS filters, so we'll simulate blur
    // by drawing with slight transparency and offset
  }
  
  // Group triangles by opacity for batch rendering
  const trianglesByOpacity = new Map<number, Array<{triangle: Triangle, opacity: number}>>();
  
  frame.triangles.forEach(triangle => {
    const [p1, p2, p3] = triangle.indices.map(i => frame.points[i]);
    
    if (!p1 || !p2 || !p3) return;
    
    // Calculate opacity based on triangle area
    const area = Math.abs((p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)) / 2;
    const opacity = Math.round(Math.min(1, Math.max(0.3, area / 2000)) * 10) / 10;
    
    if (!trianglesByOpacity.has(opacity)) {
      trianglesByOpacity.set(opacity, []);
    }
    trianglesByOpacity.get(opacity)!.push({ triangle, opacity });
  });
  
  // Render triangles grouped by opacity
  trianglesByOpacity.forEach((triangleGroup, opacity) => {
    ctx.globalAlpha = opacity;
    
    triangleGroup.forEach(({ triangle }) => {
      const [p1, p2, p3] = triangle.indices.map(i => frame.points[i]);
      
      ctx.fillStyle = triangle.color;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fill();
    });
  });
  
  // Reset context
  ctx.globalAlpha = 1;
};

// Generate video from animation frames
export const generateVideo = async (
  config: AnimationConfig,
  onProgress?: (progress: number) => void
): Promise<string> => {
  const { width, height, fps, duration } = config;
  const totalFrames = Math.floor(duration * fps);
  
  // Generate frames
  const frames = generateAnimationFrames(config);
  
  // Create temporary directory for frames
  const tempDir = tmpdir();
  const frameFiles: string[] = [];
  
  // Create canvas for rendering
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Render each frame
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    renderFrame(canvas, ctx, frame, config.settings);
    
    // Save frame as PNG
    const framePath = join(tempDir, `frame_${i.toString().padStart(6, '0')}.png`);
    const buffer = canvas.toBuffer('image/png');
    writeFileSync(framePath, buffer);
    frameFiles.push(framePath);
    
    // Report progress
    if (onProgress) {
      onProgress((i + 1) / totalFrames);
    }
  }
  
  // Generate video using FFmpeg
  const outputPath = join(tempDir, `animation_${Date.now()}.mp4`);
  
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-framerate', fps.toString(),
      '-i', join(tempDir, 'frame_%06d.png'),
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '23',
      '-y', // Overwrite output file
      outputPath
    ]);
    
    ffmpeg.on('close', (code) => {
      // Clean up frame files
      frameFiles.forEach(file => {
        try {
          unlinkSync(file);
        } catch (error) {
          console.warn('Failed to delete frame file:', file);
        }
      });
      
      if (code === 0) {
        resolve(outputPath);
      } else {
        reject(new Error(`FFmpeg failed with code ${code}`));
      }
    });
    
    ffmpeg.on('error', (error) => {
      reject(error);
    });
  });
};

// Helper function to convert color palette name to key
export const getPaletteKey = (paletteName: string): keyof typeof PALETTES => {
  const validPalettes: (keyof typeof PALETTES)[] = ['rose', 'sage', 'lavender', 'ocean'];
  return validPalettes.includes(paletteName as keyof typeof PALETTES) 
    ? paletteName as keyof typeof PALETTES 
    : 'rose';
}; 