import React, { useEffect, useCallback, useRef, useState } from 'react';
import { useCanvasRenderer } from '../hooks/useCanvasRenderer';
import { Point, Triangle, GeneratorSettings } from '../types';

interface CanvasProps {
  width: number;
  height: number;
  settings: GeneratorSettings;
  points: Point[];
  triangles: Triangle[];
  isAnimating: boolean;
  time: number;
  currentPalette?: string;
}

export const Canvas: React.FC<CanvasProps> = React.memo(({
  width,
  height,
  settings,
  points,
  triangles,
  isAnimating,
  time,
  currentPalette = 'rose'
}) => {
  const canvasRef = useCanvasRenderer({
    width,
    height,
    settings,
    points,
    triangles,
    isAnimating,
    time
  });
  
  const resizeTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastSizeRef = useRef({ width: 0, height: 0 });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  const handleExport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create a temporary canvas at higher resolution for export
    const exportCanvas = document.createElement('canvas');
    const scale = 2; // Export at 2x resolution
    exportCanvas.width = canvas.width * scale;
    exportCanvas.height = canvas.height * scale;
    
    const exportCtx = exportCanvas.getContext('2d');
    if (!exportCtx) return;
    
    // Scale and draw the current canvas to the export canvas
    exportCtx.scale(scale, scale);
    exportCtx.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    link.download = `rose-quartz-pattern-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL('image/png', 1.0);
    link.click();
  }, [canvasRef]);

  const handleGenerateVideo = useCallback(async () => {
    if (isGenerating) return;

    try {
      setIsGenerating(true);
      setGenerationProgress(0);

      // Get the actual canvas dimensions
      const canvas = canvasRef.current;
      if (!canvas) {
        throw new Error('Canvas not found');
      }

      // Get current palette from the app state - we need to pass this from the parent component
      // For now, we'll use the settings to determine which palette to use
      const currentPalette = 'rose'; // TODO: Get this from the actual palette state

      const response = await fetch('http://localhost:3001/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          settings,
          palette: currentPalette,
          duration: 5, // 5 seconds
          fps: 30,
          width: canvas.width,
          height: canvas.height
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '') 
        : `rose-quartz-animation-${Date.now()}.mp4`;

      // Create blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setGenerationProgress(100);
      
      // Reset after a short delay
      setTimeout(() => {
        setIsGenerating(false);
        setGenerationProgress(0);
      }, 2000);

    } catch (error) {
      console.error('Failed to generate video:', error);
      alert('Failed to generate video. Please make sure the server is running.');
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  }, [settings, width, height, isGenerating]);

  // Optimized canvas resize with debouncing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const newWidth = Math.floor(rect.width * window.devicePixelRatio);
      const newHeight = Math.floor(rect.height * window.devicePixelRatio);
      
      // Only resize if dimensions actually changed
      if (lastSizeRef.current.width !== newWidth || lastSizeRef.current.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }
        
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        lastSizeRef.current = { width: newWidth, height: newHeight };
      }
    };

    // Debounced resize handler
    const handleResize = () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      
      resizeTimeoutRef.current = setTimeout(() => {
        resizeCanvas();
      }, 150);
    };

    // Initial resize
    resizeCanvas();
    
    // Use ResizeObserver if available for better performance
    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(canvas);
      
      return () => {
        resizeObserver.disconnect();
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current);
        }
      };
    } else {
      // Fallback to window resize event
      (window as Window).addEventListener('resize', handleResize);
      return () => {
        (window as Window).removeEventListener('resize', handleResize);
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current);
        }
      };
    }
  }, [canvasRef]);

  return (
    <div className="canvas-container">
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '15px',
          background: 'linear-gradient(135deg, #faf8f9, #f0e6ea)',
          imageRendering: 'auto'
        }}
      />
      <div className="export-buttons">
        <button className="export-btn" onClick={handleExport}>
          Export PNG
        </button>
        <button className="export-btn" onClick={handleGenerateVideo} disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate Video'}
        </button>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return (
    prevProps.width === nextProps.width &&
    prevProps.height === nextProps.height &&
    prevProps.settings === nextProps.settings &&
    prevProps.points === nextProps.points &&
    prevProps.triangles === nextProps.triangles &&
    prevProps.isAnimating === nextProps.isAnimating &&
    // Only re-render for time changes if animating
    (!prevProps.isAnimating || prevProps.time === nextProps.time)
  );
});