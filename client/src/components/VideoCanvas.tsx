import { useEffect, useRef, useCallback } from 'react';
import { WebGLRenderer } from '@/lib/renderer';
import { Resolution } from '@/lib/types';

interface VideoCanvasProps {
  isStreaming: boolean;
  mode: 'raw' | 'edges';
  fps: number;
  processingTime: number;
  resolution: Resolution;
  videoElement: HTMLVideoElement | null;
  processFrame: (source: HTMLVideoElement | HTMLCanvasElement) => ImageData | null;
  onUpdateFPS: () => void;
  onUpdateProcessingTime: (time: number) => void;
}

export default function VideoCanvas({ 
  isStreaming, 
  mode, 
  fps, 
  processingTime, 
  resolution,
  videoElement,
  processFrame,
  onUpdateFPS,
  onUpdateProcessingTime
}: VideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize renderer
  useEffect(() => {
    if (canvasRef.current && !rendererRef.current) {
      rendererRef.current = new WebGLRenderer(canvasRef.current);
    }
  }, []);

  // Update canvas size when resolution changes
  useEffect(() => {
    if (canvasRef.current && rendererRef.current) {
      const aspectRatio = resolution.width / resolution.height;
      const containerWidth = canvasRef.current.parentElement?.clientWidth || 1280;
      const width = Math.min(containerWidth, 1280);
      const height = width / aspectRatio;
      
      rendererRef.current.resize(width, height);
    }
  }, [resolution]);

  // Main rendering loop
  useEffect(() => {
    if (!isStreaming || !videoElement || !rendererRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const animate = () => {
      const startTime = performance.now();
      
      // Process frame
      const imageData = processFrame(videoElement);
      
      if (imageData && rendererRef.current) {
        // Render to canvas
        rendererRef.current.render(imageData);
        
        // Update metrics
        const processingTime = performance.now() - startTime;
        onUpdateProcessingTime(processingTime);
        onUpdateFPS();
      }
      
      // Continue animation loop
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isStreaming, videoElement, processFrame, onUpdateFPS, onUpdateProcessingTime]);

  const renderFrame = useCallback((imageData: ImageData) => {
    if (rendererRef.current) {
      rendererRef.current.render(imageData);
    }
  }, []);

  return (
    <section className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <i className="fas fa-camera text-primary"></i>
          <h2 className="text-sm font-semibold text-foreground">Video Stream</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono" data-testid="resolution-display">
            {resolution.width}×{resolution.height}
          </span>
          <div className="w-px h-4 bg-border"></div>
          <span className={`status-indicator ${isStreaming ? 'status-active' : 'status-inactive'}`}></span>
          <span 
            className={`text-xs font-medium ${isStreaming ? 'text-success' : 'text-muted-foreground'}`}
            data-testid="stream-status"
          >
            {isStreaming ? 'Streaming' : 'Idle'}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="canvas-container">
          <canvas 
            ref={canvasRef}
            className="w-full h-full object-cover" 
            width="1280" 
            height="720"
            data-testid="main-canvas"
          />
          
          {/* Overlay for visual effects */}
          <div className="canvas-overlay"></div>
          
          {/* FPS Counter Overlay */}
          <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm rounded-md px-3 py-2 border border-white/10">
            <div className="flex items-center gap-2">
              <i className="fas fa-tachometer-alt text-warning text-sm"></i>
              <span className="font-mono text-2xl font-bold text-white" data-testid="fps-display">
                {fps}
              </span>
              <span className="text-xs text-white/70">FPS</span>
            </div>
          </div>
          
          {/* Processing Time Overlay */}
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm rounded-md px-3 py-2 border border-white/10">
            <div className="flex items-center gap-2">
              <i className="fas fa-clock text-secondary text-sm"></i>
              <span className="font-mono text-lg font-semibold text-white" data-testid="processing-time-display">
                {processingTime}
              </span>
              <span className="text-xs text-white/70">ms</span>
            </div>
          </div>
          
          {/* Mode Indicator */}
          <div className="absolute bottom-4 left-4 bg-primary/90 backdrop-blur-sm rounded-md px-3 py-1.5 border border-white/20">
            <span className="text-xs font-bold text-white uppercase tracking-wide" data-testid="mode-indicator">
              {mode === 'raw' ? 'Raw Camera Feed' : 'Edge Detection'}
            </span>
          </div>
          
          {/* Loading State */}
          {!isStreaming && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm" data-testid="loading-state">
              <div className="text-center">
                <div className="inline-block w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4"></div>
                <p className="text-sm text-muted-foreground">Waiting for camera...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
