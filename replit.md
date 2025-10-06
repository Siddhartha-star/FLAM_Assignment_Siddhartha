# Real-Time Edge Detection Viewer

## Overview

This is a web-based real-time edge detection viewer that demonstrates computer vision and graphics rendering techniques using modern web technologies. The application captures live webcam feeds, processes them using OpenCV.js for edge detection, and renders the results using hardware-accelerated WebGL. It serves as a browser-based implementation analogous to native Android + JNI + OpenCV + OpenGL applications.

The project showcases:
- Real-time video capture and processing pipeline
- Computer vision algorithms (Canny edge detection, grayscale conversion)
- Hardware-accelerated graphics rendering
- Performance monitoring and optimization
- Interactive user controls for processing parameters
- Mock WebSocket implementation for frame broadcasting

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for component-based UI development
- **Vite** as the build tool and development server with HMR support
- **Wouter** for lightweight client-side routing
- **TailwindCSS** with custom design tokens for styling
- **Shadcn/ui** component library built on Radix UI primitives

**Video Processing Pipeline**
- **MediaStream API** captures live webcam input, analogous to Android Camera2 API
- **OpenCV.js** performs image processing (Canny edge detection, grayscale conversion), similar to JNI + native OpenCV integration
- **WebGL renderer** with Canvas2D fallback for hardware-accelerated texture rendering, equivalent to OpenGL ES 2.0 in Android
- Custom hooks (`useCamera`, `useProcessor`, `useMetrics`) manage state and side effects

**Key Design Decisions**
- Modular architecture with separated concerns: camera management, image processing, and rendering logic
- Progressive enhancement: WebGL for modern browsers with graceful Canvas2D fallback
- Custom hooks pattern for reusable stateful logic across components
- Real-time performance monitoring with FPS tracking and processing time metrics

### Backend Architecture

**Server Framework**
- **Express.js** server with TypeScript
- Development mode uses Vite middleware for HMR
- Production mode serves static assets from `dist/public`
- Custom logging middleware for API request tracking

**Data Layer (Prepared but Optional)**
- **Drizzle ORM** configured for PostgreSQL integration
- Schema definition in `shared/schema.ts` with Zod validation
- In-memory storage implementation (`MemStorage`) as default
- Database migrations support via `drizzle-kit`

**Session Management (Configured)**
- `connect-pg-simple` for PostgreSQL session storage
- User authentication schema with username/password fields
- Session handling infrastructure in place but not actively used by edge detection features

### Processing Architecture

**Image Processing Flow**
1. **Capture**: MediaStream API acquires frames from webcam
2. **Process**: OpenCV.js applies algorithms (Canny edge detection with configurable thresholds)
3. **Render**: WebGL shaders display processed frames as textures
4. **Monitor**: Performance metrics tracked for FPS, processing time, CPU usage

**Processing Settings**
- Mode toggle: raw feed vs edge-detected output
- Canny edge detection parameters: low/high thresholds (adjustable 0-255)
- Optional Gaussian blur preprocessing
- Performance mode for reduced processing overhead

**WebGL Rendering Pipeline**
- Vertex shader handles position and texture coordinate mapping
- Fragment shader samples and displays processed image data
- Texture updates synchronized with video frame rate
- Automatic fallback to Canvas2D if WebGL unavailable

### External Dependencies

**Core Libraries**
- **OpenCV.js 4.5.2**: Computer vision algorithms loaded from CDN
- **React Query (@tanstack/react-query)**: Server state management and caching
- **Radix UI**: Headless accessible UI components (accordion, dialog, dropdown, etc.)
- **Tailwind CSS**: Utility-first CSS framework with custom theme

**Development Tools**
- **TypeScript**: Type safety across client and server
- **Vite**: Fast build tool with plugin ecosystem
- **ESBuild**: Server-side bundling for production
- **PostCSS**: CSS processing with Tailwind

**Optional Integrations**
- **Drizzle ORM + @neondatabase/serverless**: PostgreSQL database access
- **Replit plugins**: Development banner, error overlay, cartographer (dev mode only)

**Planned Enhancements**
- PostgreSQL database for persistent storage (Drizzle configured, not yet implemented)
- WebSocket server for real-time frame broadcasting (currently mock implementation)
- Additional OpenCV algorithms beyond Canny edge detection