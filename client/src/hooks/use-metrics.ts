import { useState, useCallback, useRef } from 'react';
import { Metrics } from '@/lib/types';

export function useMetrics() {
  const [metrics, setMetrics] = useState<Metrics>({
    fps: 0,
    avgFps: 0,
    processingTime: 0,
    avgProcessingTime: 0,
    framesProcessed: 0,
    cpuUsage: 0
  });

  const frameTimesRef = useRef<number[]>([]);
  const processingTimesRef = useRef<number[]>([]);
  const lastFrameTimeRef = useRef<number>(performance.now());
  const cpuMonitorRef = useRef<number>(0);

  const updateFPS = useCallback(() => {
    const now = performance.now();
    const deltaTime = now - lastFrameTimeRef.current;
    lastFrameTimeRef.current = now;
    
    const currentFps = 1000 / deltaTime;
    frameTimesRef.current.push(currentFps);
    
    // Keep only last 60 frame times for average
    if (frameTimesRef.current.length > 60) {
      frameTimesRef.current.shift();
    }
    
    const avgFps = frameTimesRef.current.reduce((a, b) => a + b, 0) / frameTimesRef.current.length;
    
    setMetrics(prev => ({
      ...prev,
      fps: Math.round(currentFps * 10) / 10,
      avgFps: Math.round(avgFps * 10) / 10
    }));
  }, []);

  const updateProcessingTime = useCallback((time: number) => {
    processingTimesRef.current.push(time);
    
    // Keep only last 30 processing times for average
    if (processingTimesRef.current.length > 30) {
      processingTimesRef.current.shift();
    }
    
    const avgProcessingTime = processingTimesRef.current.reduce((a, b) => a + b, 0) / processingTimesRef.current.length;
    
    setMetrics(prev => ({
      ...prev,
      processingTime: Math.round(time * 10) / 10,
      avgProcessingTime: Math.round(avgProcessingTime * 10) / 10,
      framesProcessed: prev.framesProcessed + 1
    }));
  }, []);

  const updateCPUUsage = useCallback(() => {
    // Simulate CPU usage based on FPS and processing time
    const simulatedUsage = Math.min(100, Math.max(10, 
      (metrics.processingTime * 2) + (60 - metrics.fps) + Math.random() * 10
    ));
    
    setMetrics(prev => ({
      ...prev,
      cpuUsage: Math.round(simulatedUsage)
    }));
  }, [metrics.processingTime, metrics.fps]);

  const resetMetrics = useCallback(() => {
    frameTimesRef.current = [];
    processingTimesRef.current = [];
    lastFrameTimeRef.current = performance.now();
    
    setMetrics({
      fps: 0,
      avgFps: 0,
      processingTime: 0,
      avgProcessingTime: 0,
      framesProcessed: 0,
      cpuUsage: 0
    });
  }, []);

  // Update CPU usage periodically
  const startCPUMonitoring = useCallback(() => {
    cpuMonitorRef.current = window.setInterval(updateCPUUsage, 2000);
  }, [updateCPUUsage]);

  const stopCPUMonitoring = useCallback(() => {
    if (cpuMonitorRef.current) {
      clearInterval(cpuMonitorRef.current);
      cpuMonitorRef.current = 0;
    }
  }, []);

  return {
    ...metrics,
    updateFPS,
    updateProcessingTime,
    resetMetrics,
    startCPUMonitoring,
    stopCPUMonitoring
  };
}
