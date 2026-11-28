/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend base URL including `/api`, e.g. `http://localhost:5003/api`. */
  readonly VITE_API_BASE_URL?: string;
  /** WebSocket server URL (direct backend, bypasses Vercel rewrite), e.g. `https://your-app.onrender.com`. */
  readonly VITE_SOCKET_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
