import { CameraDevice, Resolution, AVAILABLE_RESOLUTIONS } from '@/lib/types';

interface CameraSettingsProps {
  devices: CameraDevice[];
  currentDevice: CameraDevice | null;
  resolution: Resolution;
  isStreaming: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onSwitchDevice: (deviceId: string) => void;
  onSetResolution: (resolution: Resolution) => void;
}

export default function CameraSettings({
  devices,
  currentDevice,
  resolution,
  isStreaming,
  onStartCamera,
  onStopCamera,
  onSwitchDevice,
  onSetResolution
}: CameraSettingsProps) {
  return (
    <section className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <i className="fas fa-cog text-primary"></i>
        <h2 className="text-sm font-semibold text-foreground">Camera Settings</h2>
      </div>
      
      <div className="p-4 space-y-4">
        
        {/* Device Selection */}
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
            <i className="fas fa-video mr-1"></i> Video Input Device
          </label>
          <select 
            className="custom-select" 
            value={currentDevice?.deviceId || ''}
            onChange={(e) => onSwitchDevice(e.target.value)}
            disabled={isStreaming}
            data-testid="device-select"
          >
            {devices.map(device => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label}
              </option>
            ))}
            {devices.length === 0 && (
              <option value="">No cameras found</option>
            )}
          </select>
        </div>
        
        {/* Resolution Selection */}
        <div>
          <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
            <i className="fas fa-expand mr-1"></i> Resolution
          </label>
          <select 
            className="custom-select"
            value={`${resolution.width}x${resolution.height}`}
            onChange={(e) => {
              const [width, height] = e.target.value.split('x').map(Number);
              const selectedRes = AVAILABLE_RESOLUTIONS.find(r => r.width === width && r.height === height);
              if (selectedRes) onSetResolution(selectedRes);
            }}
            disabled={isStreaming}
            data-testid="resolution-select"
          >
            {AVAILABLE_RESOLUTIONS.map(res => (
              <option key={`${res.width}x${res.height}`} value={`${res.width}x${res.height}`}>
                {res.label}
              </option>
            ))}
          </select>
        </div>
        
        {/* Camera Control Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button 
            className="control-btn control-btn-primary" 
            onClick={onStartCamera}
            disabled={isStreaming || !currentDevice}
            data-testid="start-camera-button"
          >
            <i className="fas fa-play"></i>
            <span>Start</span>
          </button>
          <button 
            className="control-btn" 
            onClick={onStopCamera}
            disabled={!isStreaming}
            data-testid="stop-camera-button"
          >
            <i className="fas fa-stop"></i>
            <span>Stop</span>
          </button>
        </div>
        
      </div>
    </section>
  );
}
