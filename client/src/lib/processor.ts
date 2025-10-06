import { ProcessingSettings } from './types';

declare global {
  interface Window {
    cv: any;
  }
}

export class ImageProcessor {
  private cv: any = null;
  private isInitialized = false;
  private settings: ProcessingSettings = {
    mode: 'edges',
    lowThreshold: 50,
    highThreshold: 150,
    blurEnabled: false,
    performanceMode: false
  };

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if OpenCV.js is already loaded
      if (window.cv && window.cv.Mat) {
        this.cv = window.cv;
        this.isInitialized = true;
        console.log('OpenCV.js already loaded');
        resolve();
        return;
      }

      // If cv exists but not initialized, wait for it
      if (window.cv) {
        window.cv.onRuntimeInitialized = () => {
          this.cv = window.cv;
          this.isInitialized = true;
          console.log('OpenCV.js initialized successfully');
          resolve();
        };
        return;
      }

      // Otherwise, wait for window.cv to become available
      const checkInterval = setInterval(() => {
        if (window.cv) {
          clearInterval(checkInterval);
          if (window.cv.Mat) {
            this.cv = window.cv;
            this.isInitialized = true;
            console.log('OpenCV.js loaded from HTML');
            resolve();
          } else {
            window.cv.onRuntimeInitialized = () => {
              this.cv = window.cv;
              this.isInitialized = true;
              console.log('OpenCV.js initialized successfully');
              resolve();
            };
          }
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        reject(new Error('OpenCV.js failed to load - timeout'));
      }, 10000);
    });
  }

  processFrame(source: HTMLVideoElement | HTMLCanvasElement): ImageData | null {
    if (!this.isInitialized || !this.cv) {
      return null;
    }

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      // Adjust canvas size based on performance mode
      let width = (source instanceof HTMLVideoElement) ? source.videoWidth : source.width;
      let height = (source instanceof HTMLVideoElement) ? source.videoHeight : source.height;
      
      if (this.settings.performanceMode) {
        // Reduce resolution for better performance
        width = Math.floor(width * 0.5);
        height = Math.floor(height * 0.5);
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw source to canvas
      ctx.drawImage(source, 0, 0, width, height);
      
      if (this.settings.mode === 'raw') {
        return ctx.getImageData(0, 0, width, height);
      }

      // Create OpenCV matrices
      const src = this.cv.imread(canvas);
      const dst = new this.cv.Mat();
      let gray = new this.cv.Mat();

      // Convert to grayscale
      this.cv.cvtColor(src, gray, this.cv.COLOR_RGBA2GRAY);

      // Apply Gaussian blur if enabled
      if (this.settings.blurEnabled) {
        const blurred = new this.cv.Mat();
        this.cv.GaussianBlur(gray, blurred, new this.cv.Size(5, 5), 0);
        gray.delete();
        gray = blurred;
      }

      // Apply Canny edge detection
      this.cv.Canny(
        gray, 
        dst, 
        this.settings.lowThreshold, 
        this.settings.highThreshold
      );

      // Convert back to RGBA
      const edges = new this.cv.Mat();
      this.cv.cvtColor(dst, edges, this.cv.COLOR_GRAY2RGBA);

      // Create output canvas and get image data
      const outputCanvas = document.createElement('canvas');
      outputCanvas.width = width;
      outputCanvas.height = height;
      this.cv.imshow(outputCanvas, edges);
      
      const outputCtx = outputCanvas.getContext('2d')!;
      const imageData = outputCtx.getImageData(0, 0, width, height);

      // Clean up OpenCV matrices
      src.delete();
      dst.delete();
      gray.delete();
      edges.delete();

      return imageData;
    } catch (error) {
      console.error('Error processing frame:', error);
      return null;
    }
  }

  updateSettings(newSettings: Partial<ProcessingSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
  }

  getSettings(): ProcessingSettings {
    return { ...this.settings };
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}
