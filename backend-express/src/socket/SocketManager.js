// src/socket/SocketManager.js
import { initializeSocket, getIO, getAdminNamespace, getPublicNamespace } from './index.js';

class SocketManager {
  constructor(httpServer) {
    this.io = initializeSocket(httpServer);
    return this;
  }

  getIO() {
    return getIO();
  }

  getAdminNamespace() {
    return getAdminNamespace();
  }

  getPublicNamespace() {
    return getPublicNamespace();
  }
}

export default SocketManager;