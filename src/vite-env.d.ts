/// <reference types="vite/client" />

declare module '*.png?inline' {
  const dataUrl: string;
  export default dataUrl;
}

declare module '*.mjs?url' {
  const url: string;
  export default url;
}

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_USE_MOCKS?: string;
  readonly VITE_DEV_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
