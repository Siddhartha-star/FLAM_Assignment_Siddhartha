interface ProcessingControlsProps {
  mode: 'raw' | 'edges';
  lowThreshold: number;
  highThreshold: number;
  blurEnabled: boolean;
  performanceMode: boolean;
  onToggleMode: () => void;
  onSetLowThreshold: (value: number) => void;
  onSetHighThreshold: (value: number) => void;
  onToggleBlur: () => void;
  onTogglePerformanceMode: () => void;
}

export default function ProcessingControls({
  mode,
  lowThreshold,
  highThreshold,
  blurEnabled,
  performanceMode,
  onToggleMode,
  onSetLowThreshold,
  onSetHighThreshold,
  onToggleBlur,
  onTogglePerformanceMode
}: ProcessingControlsProps) {
  return (
    <section className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <i className="fas fa-sliders-h text-secondary"></i>
        <h2 className="text-sm font-semibold text-foreground">Processing Controls</h2>
      </div>
      
      <div className="p-4 space-y-4">
        
        {/* Mode Toggle */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
          <div className="flex items-center gap-2">
            <i className="fas fa-filter text-primary"></i>
            <span className="text-sm font-medium text-foreground">Edge Detection Mode</span>
          </div>
          <div 
            className={`toggle-switch ${mode === 'edges' ? 'active' : ''}`} 
            onClick={onToggleMode}
            data-testid="edge-detection-toggle"
          >
            <div className="toggle-switch-handle"></div>
          </div>
        </div>
        
        {/* Canny Threshold Sliders */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Low Threshold
              </label>
              <span className="font-mono text-sm text-foreground" data-testid="low-threshold-value">
                {lowThreshold}
              </span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={lowThreshold} 
              className="slider"
              onChange={(e) => onSetLowThreshold(Number(e.target.value))}
              data-testid="low-threshold-slider"
            />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                High Threshold
              </label>
              <span className="font-mono text-sm text-foreground" data-testid="high-threshold-value">
                {highThreshold}
              </span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="255" 
              value={highThreshold} 
              className="slider"
              onChange={(e) => onSetHighThreshold(Number(e.target.value))}
              data-testid="high-threshold-slider"
            />
          </div>
        </div>
        
        {/* Blur Toggle */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
          <div className="flex items-center gap-2">
            <i className="fas fa-adjust text-secondary"></i>
            <span className="text-sm font-medium text-foreground">Gaussian Blur</span>
          </div>
          <div 
            className={`toggle-switch ${blurEnabled ? 'active' : ''}`} 
            onClick={onToggleBlur}
            data-testid="blur-toggle"
          >
            <div className="toggle-switch-handle"></div>
          </div>
        </div>
        
        {/* Performance Mode */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
          <div className="flex items-center gap-2">
            <i className="fas fa-bolt text-warning"></i>
            <span className="text-sm font-medium text-foreground">Performance Mode</span>
          </div>
          <div 
            className={`toggle-switch ${performanceMode ? 'active' : ''}`} 
            onClick={onTogglePerformanceMode}
            data-testid="performance-mode-toggle"
          >
            <div className="toggle-switch-handle"></div>
          </div>
        </div>
        
      </div>
    </section>
  );
}
