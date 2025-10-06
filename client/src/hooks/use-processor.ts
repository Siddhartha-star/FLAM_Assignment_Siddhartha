import { useState, useCallback, useRef, useEffect } from 'react';
import { ImageProcessor } from '@/lib/processor';
import { ProcessingSettings } from '@/lib/types';

export function useProcessor() {
  const [isReady, setIsReady] = useState(false);
  const [mode, setMode] = useState<'raw' | 'edges'>('edges');
  const [lowThreshold, setLowThreshold] = useState(50);
  const [highThreshold, setHighThreshold] = useState(150);
  const [blurEnabled, setBlurEnabled] = useState(false);
  const [performanceMode, setPerformanceMode] = useState(false);
  
  const processorRef = useRef<ImageProcessor | null>(null);

  useEffect(() => {
    const initProcessor = async () => {
      try {
        const processor = new ImageProcessor();
        await processor.initialize();
        processorRef.current = processor;
        setIsReady(true);
      } catch (error) {
        console.error('Failed to initialize image processor:', error);
      }
    };

    initProcessor();
  }, []);

  const updateProcessorSettings = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.updateSettings({
        mode,
        lowThreshold,
        highThreshold,
        blurEnabled,
        performanceMode
      });
    }
  }, [mode, lowThreshold, highThreshold, blurEnabled, performanceMode]);

  useEffect(() => {
    updateProcessorSettings();
  }, [updateProcessorSettings]);

  const processFrame = useCallback((source: HTMLVideoElement | HTMLCanvasElement): ImageData | null => {
    if (!processorRef.current || !isReady) return null;
    return processorRef.current.processFrame(source);
  }, [isReady]);

  const toggleMode = useCallback(() => {
    setMode(prev => prev === 'raw' ? 'edges' : 'raw');
  }, []);

  const toggleBlur = useCallback(() => {
    setBlurEnabled(prev => !prev);
  }, []);

  const togglePerformanceMode = useCallback(() => {
    setPerformanceMode(prev => !prev);
  }, []);

  return {
    isReady,
    mode,
    lowThreshold,
    highThreshold,
    blurEnabled,
    performanceMode,
    processFrame,
    toggleMode,
    setLowThreshold,
    setHighThreshold,
    toggleBlur,
    togglePerformanceMode
  };
}
