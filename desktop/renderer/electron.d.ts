export {};

declare global {
  interface Window {
    cyAnnotaDesktop?: {
      browserHost?: boolean;
      readWorkspace?(): Promise<unknown>;
      writeWorkspace?(value: unknown): Promise<void>;
      requestClose?(): Promise<unknown>;
      getUpdaterState(): Promise<CyAnnotaUpdaterState>;
      checkForUpdates(): Promise<CyAnnotaUpdaterState>;
      openUpdater(input?: { locale?: string }): Promise<{ opened: boolean }>;
      rendererReady(): Promise<{ updatedFrom?: string; updater: CyAnnotaUpdaterState }>;
      onUpdaterState(callback: (state: CyAnnotaUpdaterState) => void): () => void;
      onPrepareClose(callback: () => Promise<void>): () => void;
      chooseSaveFile(input: {
        name: string;
      }): Promise<{
        canceled: boolean;
        token?: string;
        fileName?: string;
        renamed?: boolean;
      }>;
      prepareClipboardFile(input: {
        name: string;
      }): Promise<{
        token: string;
        fileName: string;
      }>;
      readClipboardFiles(): Promise<Array<{
        name: string;
        type: string;
        bytes: ArrayBuffer;
      }>>;
      beginSaveFile(input: {
        token: string;
      }): Promise<{ started: boolean }>;
      writeSaveChunk(input: {
        token: string;
        base64: string;
      }): Promise<{ written: number }>;
      finishSaveFile(input: {
        token: string;
        copyToClipboard?: boolean;
      }): Promise<{
        saved: boolean;
        bytesWritten: number;
        copied: boolean;
        copyError?: string;
        fileName?: string;
        renamed?: boolean;
      }>;
      finishClipboardFile(input: {
        token: string;
      }): Promise<{
        copied: boolean;
        bytesWritten: number;
        fileName: string;
      }>;
      abortSaveFile(input: {
        token: string;
      }): Promise<{ aborted: boolean }>;
      showErrorMessage(input: {
        title: string;
        message: string;
        detail: string;
      }): Promise<{ shown: boolean }>;
      onOpenFiles(callback: (items: Array<{
        name: string;
        type: string;
        bytes: ArrayBuffer;
      }>) => void): () => void;
    };
  }
}

declare global {
  type CyAnnotaUpdaterState = {
    mode: 'managed' | 'unmanaged' | 'development' | 'repair-required';
    status: string;
    busy: boolean;
    error?: string;
    currentVersion?: string;
    latestVersion?: string;
    result?: { code: number; status: string; offline?: boolean; cached?: boolean; mandatory?: boolean; severity?: string };
  };
}
