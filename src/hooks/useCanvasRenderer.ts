import { useCallback, useRef, useEffect, useMemo } from 'react';
import { Point, Triangle, GeneratorSettings } from '../types';

interface UseCanvasRendererProps {
  width: number;
  height: number;
  settings: GeneratorSettings;
  points: Point[];
  triangles: Triangle[];
  isAnimating: boolean;
  time: number;
}

// Optimize point animation calculations
const animatePoint = (point: Point, time: number, animSpeed: number): Point => {
  const speedFactor = animSpeed / 100;
  return {
    ...point,
    x: point.originalX + Math.sin(time + point.offsetX) * 2 * speedFactor,
    y: point.originalY + Math.cos(time + point.offsetY) * 2 * speedFactor
  };
};

export const useCanvasRenderer = ({
  width,
  height,
  settings,
  points,
  triangles,
  isAnimating,
  time
}: UseCanvasRendererProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const lastFrameTime = useRef<number>(0);
  const frameCount = useRef<number>(0);
  
  // Memoize static values to prevent recreating on every render
  const blurValue = useMemo(() => settings.edgeSoft * 0.5, [settings.edgeSoft]);
  const shouldDrawStrokes = useMemo(() => settings.edgeSoft < 3, [settings.edgeSoft]);
  
  // Pre-calculate animated points only when time changes
  const animatedPoints = useMemo(() => {
    if (!isAnimating) return points;
    return points.map(point => animatePoint(point, time, settings.animSpeed));
  }, [points, time, isAnimating, settings.animSpeed]);
  
  // Use the appropriate points based on animation state
  const currentPoints = isAnimating ? animatedPoints : points;

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Performance: Skip frames if running too slow
    const now = performance.now();
    if (isAnimating && lastFrameTime.current && (now - lastFrameTime.current) < 16) {
      return; // Skip frame if less than 16ms passed
    }
    lastFrameTime.current = now;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply global context settings once
    if (blurValue > 0) {
      ctx.filter = `blur(${blurValue}px)`;
    }

    // Batch similar operations
    ctx.save();
    
    // Group triangles by similar opacity for batch rendering
    const trianglesByOpacity = new Map<number, Array<{triangle: Triangle, opacity: number}>>();
    
    triangles.forEach(triangle => {
      const [p1, p2, p3] = triangle.indices.map(i => currentPoints[i]);
      
      if (!p1 || !p2 || !p3) return;
      
      // Calculate opacity based on triangle area
      const area = Math.abs((p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)) / 2;
      const opacity = Math.round(Math.min(1, Math.max(0.3, area / 2000)) * 10) / 10; // Round to nearest 0.1
      
      if (!trianglesByOpacity.has(opacity)) {
        trianglesByOpacity.set(opacity, []);
      }
      trianglesByOpacity.get(opacity)!.push({ triangle, opacity });
    });
    
    // Render triangles grouped by opacity
    trianglesByOpacity.forEach((triangleGroup, opacity) => {
      ctx.globalAlpha = opacity;
      
      triangleGroup.forEach(({ triangle }) => {
        const [p1, p2, p3] = triangle.indices.map(i => currentPoints[i]);
        
        ctx.fillStyle = triangle.color;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fill();
      });
      
      // Draw strokes for this opacity group if needed
      if (shouldDrawStrokes) {
        ctx.globalAlpha = opacity * 0.3;
        ctx.lineWidth = 0.5;
        
        triangleGroup.forEach(({ triangle }) => {
          const [p1, p2, p3] = triangle.indices.map(i => currentPoints[i]);
          
          ctx.strokeStyle = triangle.color;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();
          ctx.stroke();
        });
      }
    });

    // Restore context
    ctx.restore();
    
    // FPS counter for debugging (remove in production)
    if (isAnimating) {
      frameCount.current++;
      if (frameCount.current % 60 === 0) {
        console.log('FPS:', Math.round(1000 / (now - lastFrameTime.current)));
      }
    }
  }, [currentPoints, triangles, blurValue, shouldDrawStrokes, isAnimating]);

  // Optimized animation loop with frame skipping
  const animate = useCallback(() => {
    if (!isAnimating) return;
    
    renderFrame();
    animationRef.current = requestAnimationFrame(animate);
  }, [renderFrame, isAnimating]);

  // Handle animation start/stop
  useEffect(() => {
    if (isAnimating) {
      lastFrameTime.current = 0;
      frameCount.current = 0;
      animate();
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = undefined;
      }
      renderFrame();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = undefined;
      }
    };
  }, [animate, renderFrame, isAnimating]);

  return canvasRef;
};