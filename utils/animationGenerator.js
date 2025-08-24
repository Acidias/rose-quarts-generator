const { createCanvas } = require('canvas');
const { generateTriangulatedMesh, updateTriangleColors } = require('./meshGenerator.js');
const { PALETTES } = require('./palettes.js');
const { spawn } = require('child_process');
const { writeFileSync, unlinkSync } = require('fs');
const { join } = require('path');
const { tmpdir } = require('os');

// Check if FFmpeg is available
const checkFFmpeg = () => {
  return new Promise((resolve) => {
    const ffmpeg = spawn('ffmpeg', ['-version']);
    ffmpeg.on('close', (code) => {
      resolve(code === 0);
    });
    ffmpeg.on('error', () => {
      resolve(false);
    });
  });
};

// Generate animation frames programmatically
const generateAnimationFrames = (config) => {
  const { settings, palette, duration, fps, width, height } = config;
  const totalFrames = Math.floor(duration * fps);
  const frames = [];
  
  // Generate base mesh
  const paletteColors = PALETTES[palette]?.colors || PALETTES.rose.colors;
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
const renderFrame = (canvas, ctx, frame, settings) => {
  const { width, height } = canvas;
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Apply blur filter if needed (simulate CSS filter)
  if (settings.edgeSoft > 0) {
    // Simple blur simulation by drawing with slight transparency and offset
    // This won't be exactly the same as CSS blur but will add some softness
    ctx.globalAlpha = 0.8;
  }
  
  // Group triangles by opacity for batch rendering
  const trianglesByOpacity = new Map();
  
  frame.triangles.forEach(triangle => {
    const [p1, p2, p3] = triangle.indices.map(i => frame.points[i]);
    
    if (!p1 || !p2 || !p3) return;
    
    // Calculate opacity based on triangle area (same as frontend)
    const area = Math.abs((p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)) / 2;
    const opacity = Math.round(Math.min(1, Math.max(0.3, area / 2000)) * 10) / 10;
    
    if (!trianglesByOpacity.has(opacity)) {
      trianglesByOpacity.set(opacity, []);
    }
    trianglesByOpacity.get(opacity).push({ triangle, opacity });
  });
  
  // Render triangles grouped by opacity (same as frontend)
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
      
      // Apply blur effect by drawing multiple overlapping triangles with slight offsets
      if (settings.edgeSoft > 0) {
        const blurIntensity = settings.edgeSoft / 10; // Scale 0-10 to 0-1
        const blurSteps = Math.floor(blurIntensity * 3) + 1; // 1-4 blur steps
        
        for (let i = 1; i <= blurSteps; i++) {
          const offset = i * 0.5; // Small offset for each blur layer
          const blurAlpha = opacity * (1 - i * 0.3); // Decreasing alpha for blur layers
          
          if (blurAlpha > 0.1) {
            ctx.globalAlpha = blurAlpha;
            ctx.beginPath();
            ctx.moveTo(p1.x + offset, p1.y + offset);
            ctx.lineTo(p2.x + offset, p2.y + offset);
            ctx.lineTo(p3.x + offset, p3.y + offset);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.globalAlpha = opacity; // Reset for next triangle
      }
      
      // Optional stroke for definition (same as frontend)
      if (settings.edgeSoft < 3) {
        ctx.globalAlpha = opacity * 0.3;
        ctx.strokeStyle = triangle.color;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.globalAlpha = opacity; // Reset for next triangle
      }
    });
  });
  
  // Reset context
  ctx.globalAlpha = 1;
};

// Generate video from animation frames
const generateVideo = async (config, onProgress) => {
  let { width, height, fps, duration } = config;
  
  // Ensure dimensions are even for H.264 compatibility
  width = Math.floor(width / 2) * 2;
  height = Math.floor(height / 2) * 2;
  
  const totalFrames = Math.floor(duration * fps);
  
  // Check if FFmpeg is available
  const ffmpegAvailable = await checkFFmpeg();
  if (!ffmpegAvailable) {
    throw new Error('FFmpeg is not installed. Please install FFmpeg to generate videos.');
  }
  
  // Generate frames
  const frames = generateAnimationFrames(config);
  
  // Create temporary directory for frames
  const tempDir = tmpdir();
  const frameFiles = [];
  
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
      '-preset', 'fast',
      '-pix_fmt', 'yuv420p',
      '-crf', '28',
      '-y',
      outputPath
    ], {
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    let stderr = '';
    ffmpeg.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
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
        console.error('FFmpeg stderr:', stderr);
        reject(new Error(`FFmpeg failed with code ${code}. Make sure FFmpeg is installed and accessible.`));
      }
    });
    
    ffmpeg.on('error', (error) => {
      console.error('FFmpeg spawn error:', error);
      reject(new Error(`Failed to start FFmpeg: ${error.message}`));
    });
  });
};

module.exports = {
  generateVideo,
  generateAnimationFrames,
  renderFrame
}; 