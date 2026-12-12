export interface SyncService {
  sync(): Promise<void>;
  pushPending(): Promise<void>;
  pullRemote(): Promise<void>;
}

export interface ConnectivityMonitor {
  isConnected(): Promise<boolean>;
}

export interface AuthService {
  isSignedIn(): Promise<boolean>;
}
