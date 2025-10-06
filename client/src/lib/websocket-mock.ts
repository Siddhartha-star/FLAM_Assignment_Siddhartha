import { WebSocketState } from './types';

export class WebSocketMock {
  private state: WebSocketState = {
    isConnected: false,
    framesSent: 0,
    dataTransferred: 0,
    broadcastInterval: 1000,
    lastUpdate: ''
  };
  
  private intervalId: NodeJS.Timeout | null = null;
  private onStateChange: ((state: WebSocketState) => void) | null = null;
  private onFrameReceive: ((frameData: string) => void) | null = null;

  connect(): void {
    if (this.state.isConnected) return;
    
    this.state.isConnected = true;
    this.state.framesSent = 0;
    this.state.dataTransferred = 0;
    
    console.log('WebSocket mock connected');
    this.notifyStateChange();
    
    // Start broadcasting simulation
    this.startBroadcast();
  }

  disconnect(): void {
    if (!this.state.isConnected) return;
    
    this.state.isConnected = false;
    this.stopBroadcast();
    
    console.log('WebSocket mock disconnected');
    this.notifyStateChange();
  }

  sendFrame(frameData: string): void {
    if (!this.state.isConnected) return;
    
    // Simulate sending frame
    const dataSize = new Blob([frameData]).size;
    this.state.framesSent++;
    this.state.dataTransferred += dataSize;
    this.state.lastUpdate = new Date().toLocaleTimeString();
    
    // Simulate receiving the frame (for demo purposes)
    if (this.onFrameReceive) {
      this.onFrameReceive(frameData);
    }
    
    this.notifyStateChange();
  }

  setBroadcastInterval(interval: number): void {
    this.state.broadcastInterval = interval;
    
    if (this.state.isConnected) {
      this.stopBroadcast();
      this.startBroadcast();
    }
  }

  onStateUpdate(callback: (state: WebSocketState) => void): void {
    this.onStateChange = callback;
  }

  onFrameUpdate(callback: (frameData: string) => void): void {
    this.onFrameReceive = callback;
  }

  getState(): WebSocketState {
    return { ...this.state };
  }

  private startBroadcast(): void {
    this.intervalId = setInterval(() => {
      // Simulate broadcasting a sample frame
      const sampleFrame = this.generateSampleFrame();
      this.sendFrame(sampleFrame);
    }, this.state.broadcastInterval);
  }

  private stopBroadcast(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private generateSampleFrame(): string {
    // Generate a simple base64 sample frame (1x1 pixel)
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    
    // Fill with a random color to simulate different frames
    const color = `hsl(${Math.random() * 360}, 50%, 50%)`;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    
    return canvas.toDataURL('image/png');
  }

  private notifyStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }
}
