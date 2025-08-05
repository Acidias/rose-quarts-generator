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
}

export const Canvas: React.FC<CanvasProps> = React.memo(({
  width,
  height,
  settings,
  points,
  triangles,
  isAnimating,
  time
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
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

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

  const handleExportVideo = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    // Check if MediaRecorder is supported
    if (!window.MediaRecorder) {
      alert('Video recording is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Safari.');
      return;
    }

    try {
      setIsRecording(true);
      recordedChunksRef.current = [];

      // Create a stream from the canvas
      const stream = canvas.captureStream(30); // 30 FPS
      
      // Try different MIME types for better browser compatibility
      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        alert('WebM video recording is not supported in this browser.');
        setIsRecording(false);
        return;
      }
      
      // Create MediaRecorder with WebM format
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `rose-quartz-animation-${Date.now()}.webm`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
      };

      // Start recording
      mediaRecorder.start();
      
      // Stop recording after 5 seconds
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 5000);

    } catch (error) {
      console.error('Failed to record video:', error);
      alert('Failed to record video. Please try again.');
      setIsRecording(false);
    }
  }, [canvasRef, isRecording]);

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
        <button className="export-btn" onClick={handleExportVideo} disabled={isRecording}>
          {isRecording ? 'Recording...' : 'Export Video'}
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