import { useState, useCallback, useRef } from 'react';
import { CameraManager } from '@/lib/camera';
import { CameraDevice, Resolution, AVAILABLE_RESOLUTIONS } from '@/lib/types';

export function useCamera() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [currentDevice, setCurrentDevice] = useState<CameraDevice | null>(null);
  const [resolution, setResolutionState] = useState<Resolution>(AVAILABLE_RESOLUTIONS[1]); // Default to HD
  const [error, setError] = useState<string | null>(null);
  
  const cameraManagerRef = useRef<CameraManager | null>(null);

  const initializeCamera = useCallback(async () => {
    try {
      setError(null);
      const manager = new CameraManager();
      await manager.initialize();
      
      cameraManagerRef.current = manager;
      setDevices(manager.getDevices());
      setCurrentDevice(manager.getCurrentDevice());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize camera';
      setError(errorMessage);
      console.error('Camera initialization error:', err);
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (!cameraManagerRef.current) return;
    
    try {
      setError(null);
      await cameraManagerRef.current.startStream(
        currentDevice?.deviceId,
        resolution
      );
      setIsStreaming(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start camera';
      setError(errorMessage);
      console.error('Camera start error:', err);
    }
  }, [currentDevice, resolution]);

  const stopCamera = useCallback(() => {
    if (!cameraManagerRef.current) return;
    
    cameraManagerRef.current.stopStream();
    setIsStreaming(false);
  }, []);

  const switchDevice = useCallback(async (deviceId: string) => {
    const device = devices.find(d => d.deviceId === deviceId);
    if (!device) return;
    
    setCurrentDevice(device);
    
    if (isStreaming && cameraManagerRef.current) {
      try {
        setError(null);
        await cameraManagerRef.current.startStream(deviceId, resolution);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to switch camera device';
        setError(errorMessage);
        console.error('Device switch error:', err);
      }
    }
  }, [devices, isStreaming, resolution]);

  const setResolution = useCallback(async (newResolution: Resolution) => {
    setResolutionState(newResolution);
    
    if (isStreaming && cameraManagerRef.current && currentDevice) {
      try {
        setError(null);
        await cameraManagerRef.current.startStream(currentDevice.deviceId, newResolution);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to change resolution';
        setError(errorMessage);
        console.error('Resolution change error:', err);
      }
    }
  }, [isStreaming, currentDevice]);

  const getVideoElement = useCallback((): HTMLVideoElement | null => {
    return cameraManagerRef.current?.getFrame() || null;
  }, []);

  return {
    isStreaming,
    devices,
    currentDevice,
    resolution,
    error,
    initializeCamera,
    startCamera,
    stopCamera,
    switchDevice,
    setResolution,
    getVideoElement
  };
}
