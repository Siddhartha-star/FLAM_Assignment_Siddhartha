export interface CameraDevice {
  deviceId: string;
  label: string;
  kind: MediaDeviceKind;
}

export interface Resolution {
  width: number;
  height: number;
  label: string;
}

export interface ProcessingSettings {
  mode: 'raw' | 'edges';
  lowThreshold: number;
  highThreshold: number;
  blurEnabled: boolean;
  performanceMode: boolean;
}

export interface Metrics {
  fps: number;
  avgFps: number;
  processingTime: number;
  avgProcessingTime: number;
  framesProcessed: number;
  cpuUsage: number;
}

export interface WebSocketState {
  isConnected: boolean;
  framesSent: number;
  dataTransferred: number;
  broadcastInterval: number;
  lastUpdate: string;
}

export const AVAILABLE_RESOLUTIONS: Resolution[] = [
  { width: 640, height: 480, label: '640 × 480 (VGA)' },
  { width: 1280, height: 720, label: '1280 × 720 (HD)' },
  { width: 1920, height: 1080, label: '1920 × 1080 (Full HD)' }
];
