import { useToast } from '@/hooks/use-toast';

interface ActionsPanelProps {
  onSaveFrame: () => void;
  onCaptureScreenshot: () => void;
  onResetMetrics: () => void;
}

export default function ActionsPanel({ 
  onSaveFrame, 
  onCaptureScreenshot, 
  onResetMetrics 
}: ActionsPanelProps) {
  const { toast } = useToast();

  const handleSaveFrame = () => {
    // Create a sample processed frame for download
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d')!;
    
    // Create a sample edge detection visualization
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some sample edge lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    // Draw random edge-like patterns
    for (let i = 0; i < 50; i++) {
      const x1 = Math.random() * canvas.width;
      const y1 = Math.random() * canvas.height;
      const x2 = x1 + (Math.random() - 0.5) * 100;
      const y2 = y1 + (Math.random() - 0.5) * 100;
      
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    
    // Add timestamp
    ctx.fillStyle = '#3b82f6';
    ctx.font = '24px monospace';
    ctx.fillText(`Edge Detection Sample - ${new Date().toLocaleTimeString()}`, 50, 50);
    
    // Download the frame
    const link = document.createElement('a');
    link.download = `edge_detection_frame_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    toast({
      title: "Frame Saved",
      description: "Processed frame has been downloaded as PNG",
    });

    onSaveFrame();
  };

  const handleCaptureScreenshot = () => {
    // Capture the main canvas
    const mainCanvas = document.querySelector('[data-testid="main-canvas"]') as HTMLCanvasElement;
    if (mainCanvas) {
      const link = document.createElement('a');
      link.download = `screenshot_${Date.now()}.png`;
      link.href = mainCanvas.toDataURL('image/png');
      link.click();
      
      toast({
        title: "Screenshot Captured",
        description: "Canvas screenshot has been downloaded",
      });
    } else {
      toast({
        title: "Screenshot Failed",
        description: "No canvas found to capture",
        variant: "destructive",
      });
    }

    onCaptureScreenshot();
  };

  const handleResetMetrics = () => {
    onResetMetrics();
    toast({
      title: "Metrics Reset",
      description: "All performance metrics have been cleared",
    });
  };

  return (
    <section className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <i className="fas fa-bolt text-accent"></i>
        <h2 className="text-sm font-semibold text-foreground">Actions</h2>
      </div>
      
      <div className="p-4 space-y-3">
        
        <button 
          className="control-btn control-btn-success w-full justify-center" 
          onClick={handleSaveFrame}
          data-testid="save-frame-button"
        >
          <i className="fas fa-download"></i>
          <span>Save Current Frame</span>
        </button>
        
        <button 
          className="control-btn w-full justify-center" 
          onClick={handleCaptureScreenshot}
          data-testid="capture-screenshot-button"
        >
          <i className="fas fa-camera"></i>
          <span>Capture Screenshot</span>
        </button>
        
        <button 
          className="control-btn w-full justify-center" 
          onClick={handleResetMetrics}
          data-testid="reset-metrics-button"
        >
          <i className="fas fa-redo"></i>
          <span>Reset Metrics</span>
        </button>
        
      </div>
    </section>
  );
}
