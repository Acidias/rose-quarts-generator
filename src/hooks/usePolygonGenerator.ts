import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GeneratorSettings, PaletteName } from '../types';
import { generateTriangulatedMesh, updateTriangleColors } from '../utils/meshGenerator';
import { PALETTES } from '../utils/palettes';

const DEFAULT_SETTINGS: GeneratorSettings = {
  gridDensity: 6,
  displacement: 35,
  colorVar: 50,
  edgeSoft: 3,
  animSpeed: 0
};

export const usePolygonGenerator = () => {
  const [settings, setSettings] = useState<GeneratorSettings>(DEFAULT_SETTINGS);
  const [currentPalette, setCurrentPalette] = useState<PaletteName>('rose');
  const [time, setTime] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);
  
  // Separate state for applied settings (what's actually being rendered)
  const [appliedSettings, setAppliedSettings] = useState<GeneratorSettings>(DEFAULT_SETTINGS);
  const [appliedPalette, setAppliedPalette] = useState<PaletteName>('rose');

  // Memoize the applied palette colors
  const appliedPaletteColors = useMemo(() => PALETTES[appliedPalette].colors, [appliedPalette]);

  // Generate mesh data using applied settings (not live settings)
  const meshData = useMemo(() => {
    return generateTriangulatedMesh(
      canvasSize.width,
      canvasSize.height,
      appliedSettings,
      appliedPaletteColors
    );
  }, [canvasSize.width, canvasSize.height, appliedSettings, appliedPaletteColors]);

  // Update triangle colors when color variation changes in applied settings
  const triangles = useMemo(() => {
    if (appliedSettings.colorVar === DEFAULT_SETTINGS.colorVar) {
      return meshData.triangles;
    }
    return updateTriangleColors(meshData.triangles, appliedSettings, appliedPaletteColors);
  }, [meshData.triangles, appliedSettings, appliedPaletteColors]);

  // Handle settings changes (only updates the form, not the rendering)
  const handleSettingsChange = useCallback((newSettings: Partial<GeneratorSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Handle palette changes (only updates the form, not the rendering)
  const handlePaletteChange = useCallback((palette: PaletteName) => {
    setCurrentPalette(palette);
  }, []);

  // Generate button handler - applies all current settings to rendering
  const handleGenerate = useCallback(() => {
    setAppliedSettings(settings);
    setAppliedPalette(currentPalette);
  }, [settings, currentPalette]);

  // Optimized animation loop using requestAnimationFrame
  useEffect(() => {
    if (appliedSettings.animSpeed > 0) {
      setIsAnimating(true);
      
      const animate = (timestamp: number) => {
        // Calculate delta time for smooth animation
        if (!lastTimeRef.current) lastTimeRef.current = timestamp;
        const deltaTime = timestamp - lastTimeRef.current;
        
        // Update time based on animation speed (slower updates for better performance)
        // Scale the speed: 100% = 0.02 radians per frame, 0% = 0
        const speedMultiplier = appliedSettings.animSpeed / 100;
        const increment = 0.02 * speedMultiplier * (deltaTime / 16); // Normalize to 60fps
        
        setTime(prev => prev + increment);
        lastTimeRef.current = timestamp;
        
        animationFrameRef.current = requestAnimationFrame(animate);
      };
      
      animationFrameRef.current = requestAnimationFrame(animate);
      
      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        lastTimeRef.current = 0;
      };
    } else {
      setIsAnimating(false);
      setTime(0); // Reset time when animation stops
    }
  }, [appliedSettings.animSpeed]);

  // Debounced canvas resize handler
  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;
    
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const container = document.querySelector('.canvas-container');
        if (container) {
          const rect = container.getBoundingClientRect();
          setCanvasSize({
            width: rect.width - 40, // Account for padding
            height: rect.height - 40
          });
        }
      }, 250); // Debounce resize events
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Initial generation on mount
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  return {
    settings,
    currentPalette,
    points: meshData.points,
    triangles,
    time,
    isAnimating,
    canvasSize,
    handleSettingsChange,
    handlePaletteChange,
    handleGenerate
  };
};