/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Empty in development: the Vite proxy forwards /api to the local server. */
  readonly VITE_API_URL?: string;
}
