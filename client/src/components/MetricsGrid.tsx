interface MetricsGridProps {
  avgFps: number;
  avgProcessingTime: number;
  framesProcessed: number;
  cpuUsage: number;
}

export default function MetricsGrid({ 
  avgFps, 
  avgProcessingTime, 
  framesProcessed, 
  cpuUsage 
}: MetricsGridProps) {
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
      
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <i className="fas fa-chart-line text-primary"></i>
          <span className="status-indicator pulse-glow status-processing"></span>
        </div>
        <div className="metric-value text-primary" data-testid="avg-fps-metric">
          {avgFps.toFixed(1)}
        </div>
        <div className="metric-label">Avg FPS</div>
      </div>
      
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <i className="fas fa-stopwatch text-secondary"></i>
        </div>
        <div className="metric-value text-secondary" data-testid="avg-processing-time-metric">
          {avgProcessingTime.toFixed(1)}
        </div>
        <div className="metric-label">Avg Time (ms)</div>
      </div>
      
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <i className="fas fa-layer-group text-accent"></i>
        </div>
        <div className="metric-value text-accent" data-testid="frames-processed-metric">
          {framesProcessed.toLocaleString()}
        </div>
        <div className="metric-label">Frames Proc.</div>
      </div>
      
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <i className="fas fa-microchip text-warning"></i>
        </div>
        <div className="metric-value text-warning" data-testid="cpu-usage-metric">
          {cpuUsage}%
        </div>
        <div className="metric-label">CPU Load</div>
      </div>
      
    </section>
  );
}
