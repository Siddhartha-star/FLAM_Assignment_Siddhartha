import { useEffect } from "react";
import VideoCanvas from "@/components/VideoCanvas";
import MetricsGrid from "@/components/MetricsGrid";
import CameraSettings from "@/components/CameraSettings";
import ProcessingControls from "@/components/ProcessingControls";
import ActionsPanel from "@/components/ActionsPanel";
import WebSocketPanel from "@/components/WebSocketPanel";
import SystemInfo from "@/components/SystemInfo";
import { useCamera } from "@/hooks/use-camera";
import { useProcessor } from "@/hooks/use-processor";
import { useMetrics } from "@/hooks/use-metrics";

export default function EdgeDetection() {
  const { 
    isStreaming, 
    devices, 
    currentDevice, 
    resolution,
    initializeCamera,
    startCamera,
    stopCamera,
    switchDevice,
    setResolution,
    getVideoElement
  } = useCamera();

  const {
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
  } = useProcessor();

  const { 
    fps, 
    avgFps, 
    processingTime, 
    avgProcessingTime,
    framesProcessed,
    cpuUsage,
    updateFPS,
    updateProcessingTime,
    resetMetrics,
    startCPUMonitoring,
    stopCPUMonitoring
  } = useMetrics();

  useEffect(() => {
    initializeCamera();
  }, [initializeCamera]);

  useEffect(() => {
    if (isStreaming) {
      startCPUMonitoring();
    } else {
      stopCPUMonitoring();
    }
  }, [isStreaming, startCPUMonitoring, stopCPUMonitoring]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-video text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Real-Time Edge Detection Viewer</h1>
                <p className="text-xs text-muted-foreground font-mono">OpenCV.js + WebGL Pipeline</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-md">
                <span className={`status-indicator ${isStreaming ? 'status-active' : 'status-inactive'}`}></span>
                <span className="text-xs font-medium text-muted-foreground">
                  {isStreaming ? 'System Ready' : 'System Idle'}
                </span>
              </div>
              
              <button 
                className="control-btn" 
                data-testid="docs-button"
                onClick={() => window.open('https://github.com/your-repo', '_blank')}
              >
                <i className="fas fa-book"></i>
                <span className="hidden sm:inline">Docs</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Video Canvas + Metrics */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Canvas Section */}
            <VideoCanvas 
              isStreaming={isStreaming}
              mode={mode}
              fps={fps}
              processingTime={processingTime}
              resolution={resolution}
              videoElement={getVideoElement()}
              processFrame={processFrame}
              onUpdateFPS={updateFPS}
              onUpdateProcessingTime={updateProcessingTime}
            />
            
            {/* Real-time Metrics Grid */}
            <MetricsGrid 
              avgFps={avgFps}
              avgProcessingTime={avgProcessingTime}
              framesProcessed={framesProcessed}
              cpuUsage={cpuUsage}
            />
            
            {/* Architecture Info Panel */}
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="fas fa-info-circle text-accent"></i>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-foreground mb-2">Architecture Overview</h3>
                  <div className="text-xs text-muted-foreground space-y-1 font-mono leading-relaxed">
                    <p><span className="text-primary">→</span> MediaStream API captures webcam frames</p>
                    <p><span className="text-secondary">→</span> OpenCV.js processes frames (grayscale + Canny edge detection)</p>
                    <p><span className="text-accent">→</span> WebGL renders processed frames as textures</p>
                    <p><span className="text-warning">→</span> Performance metrics tracked via performance.now()</p>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
          
          {/* Right Column: Controls Panel */}
          <div className="space-y-6">
            
            {/* Camera Settings */}
            <CameraSettings 
              devices={devices}
              currentDevice={currentDevice}
              resolution={resolution}
              isStreaming={isStreaming}
              onStartCamera={startCamera}
              onStopCamera={stopCamera}
              onSwitchDevice={switchDevice}
              onSetResolution={setResolution}
            />
            
            {/* Processing Controls */}
            <ProcessingControls 
              mode={mode}
              lowThreshold={lowThreshold}
              highThreshold={highThreshold}
              blurEnabled={blurEnabled}
              performanceMode={performanceMode}
              onToggleMode={toggleMode}
              onSetLowThreshold={setLowThreshold}
              onSetHighThreshold={setHighThreshold}
              onToggleBlur={toggleBlur}
              onTogglePerformanceMode={togglePerformanceMode}
            />
            
            {/* Actions Panel */}
            <ActionsPanel 
              onSaveFrame={() => {/* Implemented in component */}}
              onCaptureScreenshot={() => {/* Implemented in component */}}
              onResetMetrics={resetMetrics}
            />
            
            {/* WebSocket Mock Panel */}
            <WebSocketPanel />
            
          </div>
          
        </div>
        
        {/* Bottom Info Section */}
        <SystemInfo />
        
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-xs text-muted-foreground">
              <p>© 2024 Real-Time Edge Detection Viewer | R&D Internship Assignment</p>
              <p className="mt-1 font-mono">Built with TypeScript + OpenCV.js + WebGL</p>
            </div>
            
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com/your-repo" 
                className="text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="github-link"
              >
                <i className="fab fa-github mr-1"></i> GitHub
              </a>
              <a 
                href="#" 
                className="text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="docs-link"
              >
                <i className="fas fa-file-alt mr-1"></i> Documentation
              </a>
              <a 
                href="#" 
                className="text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid="help-link"
              >
                <i className="fas fa-question-circle mr-1"></i> Help
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
