import { CameraDevice, Resolution } from './types';

export class CameraManager {
  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;
  private devices: CameraDevice[] = [];
  private currentDevice: CameraDevice | null = null;
  private resolution: Resolution = { width: 1280, height: 720, label: '1280 × 720 (HD)' };

  constructor() {
    this.video = document.createElement('video');
    this.video.autoplay = true;
    this.video.playsInline = true;
  }

  async initialize(): Promise<void> {
    try {
      // Request permission first
      await navigator.mediaDevices.getUserMedia({ video: true });
      
      // Get available devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.devices = devices
        .filter(device => device.kind === 'videoinput')
        .map(device => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${device.deviceId.slice(0, 8)}...`,
          kind: device.kind
        }));

      if (this.devices.length > 0) {
        this.currentDevice = this.devices[0];
      }
    } catch (error) {
      console.error('Failed to initialize camera:', error);
      throw error;
    }
  }

  async startStream(deviceId?: string, resolution?: Resolution): Promise<MediaStream> {
    try {
      if (this.stream) {
        this.stopStream();
      }

      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          width: { ideal: resolution?.width || this.resolution.width },
          height: { ideal: resolution?.height || this.resolution.height },
          frameRate: { ideal: 30, min: 15 }
        }
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (this.video) {
        this.video.srcObject = this.stream;
        await this.video.play();
      }

      // Update current device and resolution
      if (deviceId) {
        this.currentDevice = this.devices.find(d => d.deviceId === deviceId) || this.currentDevice;
      }
      if (resolution) {
        this.resolution = resolution;
      }

      return this.stream;
    } catch (error) {
      console.error('Failed to start camera stream:', error);
      throw error;
    }
  }

  stopStream(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  getFrame(): HTMLVideoElement | null {
    return this.video;
  }

  getDevices(): CameraDevice[] {
    return this.devices;
  }

  getCurrentDevice(): CameraDevice | null {
    return this.currentDevice;
  }

  getResolution(): Resolution {
    return this.resolution;
  }

  isStreaming(): boolean {
    return this.stream !== null && this.stream.active;
  }
}
