export class WebGLRenderer {
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private positionBuffer: WebGLBuffer | null = null;
  private texCoordBuffer: WebGLBuffer | null = null;
  private isInitialized = false;
  private fallbackCanvas: HTMLCanvasElement | null = null;
  private fallbackCtx: CanvasRenderingContext2D | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.initialize();
  }

  private initialize(): void {
    try {
      // Try to get WebGL context
      const context = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
      this.gl = context as WebGLRenderingContext | null;
      
      if (this.gl) {
        this.initWebGL();
      } else {
        console.warn('WebGL not supported, falling back to Canvas2D');
        this.initCanvas2D();
      }
    } catch (error) {
      console.error('Failed to initialize renderer:', error);
      this.initCanvas2D();
    }
  }

  private initWebGL(): void {
    if (!this.gl) return;

    // Vertex shader source
    const vertexShaderSource = `
      attribute vec2 a_position;
      attribute vec2 a_texCoord;
      varying vec2 v_texCoord;
      
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
        v_texCoord = a_texCoord;
      }
    `;

    // Fragment shader source
    const fragmentShaderSource = `
      precision mediump float;
      uniform sampler2D u_texture;
      varying vec2 v_texCoord;
      
      void main() {
        gl_FragColor = texture2D(u_texture, v_texCoord);
      }
    `;

    // Create and compile shaders
    const vertexShader = this.createShader(this.gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fragmentShaderSource);

    if (!vertexShader || !fragmentShader) {
      throw new Error('Failed to create shaders');
    }

    // Create shader program
    this.program = this.gl.createProgram();
    if (!this.program) {
      throw new Error('Failed to create shader program');
    }

    this.gl.attachShader(this.program, vertexShader);
    this.gl.attachShader(this.program, fragmentShader);
    this.gl.linkProgram(this.program);

    if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
      const error = this.gl.getProgramInfoLog(this.program);
      throw new Error('Failed to link shader program: ' + error);
    }

    // Create buffers
    this.positionBuffer = this.gl.createBuffer();
    this.texCoordBuffer = this.gl.createBuffer();
    this.texture = this.gl.createTexture();

    // Setup position buffer (fullscreen quad)
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1
    ]), this.gl.STATIC_DRAW);

    // Setup texture coordinate buffer
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.texCoordBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([
      0, 1,  1, 1,  0, 0,
      0, 0,  1, 1,  1, 0
    ]), this.gl.STATIC_DRAW);

    this.isInitialized = true;
    console.log('WebGL renderer initialized successfully');
  }

  private initCanvas2D(): void {
    this.fallbackCanvas = this.canvas;
    this.fallbackCtx = this.canvas.getContext('2d');
    this.isInitialized = true;
    console.log('Canvas2D fallback renderer initialized');
  }

  private createShader(type: number, source: string): WebGLShader | null {
    if (!this.gl) return null;

    const shader = this.gl.createShader(type);
    if (!shader) return null;

    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const error = this.gl.getShaderInfoLog(shader);
      console.error('Shader compilation error:', error);
      this.gl.deleteShader(shader);
      return null;
    }

    return shader;
  }

  render(imageData: ImageData): void {
    if (!this.isInitialized) return;

    if (this.gl && this.program) {
      this.renderWebGL(imageData);
    } else if (this.fallbackCtx) {
      this.renderCanvas2D(imageData);
    }
  }

  private renderWebGL(imageData: ImageData): void {
    if (!this.gl || !this.program) return;

    const { width, height, data } = imageData;

    // Set viewport
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    // Clear canvas
    this.gl.clearColor(0, 0, 0, 1);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);

    // Use shader program
    this.gl.useProgram(this.program);

    // Update texture
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
    this.gl.texImage2D(
      this.gl.TEXTURE_2D, 
      0, 
      this.gl.RGBA, 
      width, 
      height, 
      0, 
      this.gl.RGBA, 
      this.gl.UNSIGNED_BYTE, 
      data
    );
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);

    // Set up attributes
    const positionAttribute = this.gl.getAttribLocation(this.program, 'a_position');
    const texCoordAttribute = this.gl.getAttribLocation(this.program, 'a_texCoord');

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.enableVertexAttribArray(positionAttribute);
    this.gl.vertexAttribPointer(positionAttribute, 2, this.gl.FLOAT, false, 0, 0);

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.texCoordBuffer);
    this.gl.enableVertexAttribArray(texCoordAttribute);
    this.gl.vertexAttribPointer(texCoordAttribute, 2, this.gl.FLOAT, false, 0, 0);

    // Set texture uniform
    const textureUniform = this.gl.getUniformLocation(this.program, 'u_texture');
    this.gl.uniform1i(textureUniform, 0);

    // Draw
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
  }

  private renderCanvas2D(imageData: ImageData): void {
    if (!this.fallbackCtx) return;

    this.fallbackCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Create temporary canvas for the image data
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = imageData.width;
    tempCanvas.height = imageData.height;
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.putImageData(imageData, 0, 0);
    
    // Draw scaled to main canvas
    this.fallbackCtx.drawImage(tempCanvas, 0, 0, this.canvas.width, this.canvas.height);
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    
    if (this.gl) {
      this.gl.viewport(0, 0, width, height);
    }
  }

  isWebGLEnabled(): boolean {
    return this.gl !== null;
  }
}
