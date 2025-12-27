
export interface ImageState {
  original: string | null;
  processed: string | null;
  mimeType: string | null;
}

export interface ProcessingStatus {
  isLoading: boolean;
  error: string | null;
  progress: string;
}
