import { useState, useEffect } from 'react';
import { WebSocketMock } from '@/lib/websocket-mock';
import { WebSocketState } from '@/lib/types';

export default function WebSocketPanel() {
  const [wsState, setWsState] = useState<WebSocketState>({
    isConnected: false,
    framesSent: 0,
    dataTransferred: 0,
    broadcastInterval: 1000,
    lastUpdate: ''
  });
  
  const [receivedFrame, setReceivedFrame] = useState<string | null>(null);
  const [wsInstance] = useState(() => new WebSocketMock());

  useEffect(() => {
    wsInstance.onStateUpdate(setWsState);
    wsInstance.onFrameUpdate(setReceivedFrame);
    
    return () => {
      wsInstance.disconnect();
    };
  }, [wsInstance]);

  const handleToggleConnection = () => {
    if (wsState.isConnected) {
      wsInstance.disconnect();
    } else {
      wsInstance.connect();
    }
  };

  const handleIntervalChange = (interval: number) => {
    wsInstance.setBroadcastInterval(interval);
  };

  const formatDataSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${Math.round(bytes / (1024 * 1024))} MB`;
  };

  return (
    <>
      {/* WebSocket Mock Panel */}
      <section className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <i className="fas fa-broadcast-tower text-warning"></i>
          <h2 className="text-sm font-semibold text-foreground">WebSocket Broadcast</h2>
        </div>
        
        <div className="p-4 space-y-4">
          
          {/* Connection Status */}
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
            <div className="flex items-center gap-2">
              <span className={`status-indicator ${wsState.isConnected ? 'status-active' : 'status-inactive'}`}></span>
              <span className="text-sm font-medium text-foreground">
                {wsState.isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div 
              className={`toggle-switch ${wsState.isConnected ? 'active' : ''}`} 
              onClick={handleToggleConnection}
              data-testid="websocket-toggle"
            >
              <div className="toggle-switch-handle"></div>
            </div>
          </div>
          
          {/* Broadcast Settings */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              <i className="fas fa-clock mr-1"></i> Broadcast Interval
            </label>
            <select 
              className="custom-select"
              value={wsState.broadcastInterval}
              onChange={(e) => handleIntervalChange(Number(e.target.value))}
              data-testid="broadcast-interval-select"
            >
              <option value={500}>500 ms</option>
              <option value={1000}>1000 ms (1 sec)</option>
              <option value={2000}>2000 ms (2 sec)</option>
            </select>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-muted/20 rounded-md p-2 text-center">
              <div className="font-mono text-lg font-semibold text-primary" data-testid="frames-sent-count">
                {wsState.framesSent}
              </div>
              <div className="text-xs text-muted-foreground">Frames Sent</div>
            </div>
            <div className="bg-muted/20 rounded-md p-2 text-center">
              <div className="font-mono text-lg font-semibold text-secondary" data-testid="data-transferred-amount">
                {formatDataSize(wsState.dataTransferred)}
              </div>
              <div className="text-xs text-muted-foreground">Data Sent</div>
            </div>
          </div>
          
        </div>
      </section>

      {/* Viewer Mock Display */}
      <section className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <i className="fas fa-eye text-accent"></i>
          <h2 className="text-sm font-semibold text-foreground">Remote Viewer Mock</h2>
        </div>
        
        <div className="p-4">
          <div className="aspect-video bg-muted/30 rounded-md border border-border flex items-center justify-center overflow-hidden relative">
            {receivedFrame ? (
              <img 
                src={receivedFrame} 
                alt="Received frame" 
                className="w-full h-full object-cover"
                data-testid="received-frame"
              />
            ) : (
              <div className="text-center">
                <i className="fas fa-signal text-muted-foreground text-2xl mb-2"></i>
                <p className="text-xs text-muted-foreground">Waiting for broadcast...</p>
              </div>
            )}
          </div>
          
          <div className="mt-3 p-2 bg-muted/20 rounded-md">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Last Update:</span>
              <span className="font-mono text-foreground" data-testid="last-update-time">
                {wsState.lastUpdate || '--:--:--'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
