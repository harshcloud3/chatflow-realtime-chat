import React from 'react';

const ConnectionStatus = ({ isConnected, isReconnecting }) => {
  if (isReconnecting) {
    return (
      <div className="connection-badge reconnecting">
        <span className="status-dot"></span>
        Reconnecting...
      </div>
    );
  }

  if (isConnected) {
    return (
      <div className="connection-badge connected">
        <span className="status-dot"></span>
        Connected
      </div>
    );
  }

  return (
    <div className="connection-badge disconnected">
      <span className="status-dot"></span>
      Offline
    </div>
  );
};

export default ConnectionStatus;
