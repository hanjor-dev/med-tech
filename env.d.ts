/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_STATIC_ROUTES?: string
  readonly VITE_APP_TITLE?: string
  [key: string]: string | undefined
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
