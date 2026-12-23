import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'
// @ts-expect-error - uidPlugin is a custom plugin
import uidPlugin from './vite-plugin-react-uid'

function resolveEnvFile(mode: string) {
  if (mode === 'production') return '.env-prod'
  if (mode === 'homolog') return '.env-homolog'
  return '.env-dev'
}

function loadCustomEnv(fileName: string) {
  const fullPath = path.resolve(__dirname, fileName)
  if (!fs.existsSync(fullPath)) return {}

  return fs
    .readFileSync(fullPath, 'utf8')
    .split('\n')
    .reduce<Record<string, string>>((acc, line) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) return acc
      const separatorIndex = trimmed.indexOf('=')
      if (separatorIndex === -1) return acc
      acc[trimmed.slice(0, separatorIndex)] = trimmed.slice(separatorIndex + 1)
      return acc
    }, {})
}

function readEnv(customEnv: Record<string, string>, key: string, fallback = '') {
  return customEnv[key] || process.env[key] || fallback
}

export default defineConfig(({ mode }) => {
  const customEnv = loadCustomEnv(resolveEnvFile(mode))

  return {
    server: {
      host: '::',
      port: 8080,
    },
    envPrefix: 'VITE_',
    build: {
      outDir: mode === 'development' ? 'dev-dist' : 'dist',
      minify: mode !== 'development',
      cssMinify: 'lightningcss',
      sourcemap: mode === 'development',
      rolldownOptions: {
        onwarn(warning, warn) {
          if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
            return
          }
          warn(warning)
        },
      },
    },
    plugins: [mode === 'development' ? uidPlugin() : undefined, react()].filter(Boolean),
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode ?? process.env.NODE_ENV ?? 'production'),
      'import.meta.env.VITE_APP_ENV': JSON.stringify(
        readEnv(customEnv, 'VITE_APP_ENV', mode === 'production' ? 'prod' : 'dev'),
      ),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(readEnv(customEnv, 'VITE_SUPABASE_URL')),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(readEnv(customEnv, 'VITE_SUPABASE_ANON_KEY')),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(
        readEnv(customEnv, 'VITE_SUPABASE_PUBLISHABLE_KEY') || readEnv(customEnv, 'VITE_SUPABASE_ANON_KEY'),
      ),
    },
    resolve: {
      alias: [
        {
          find: '@',
          replacement: path.resolve(__dirname, './src'),
        },
        {
          find: /zod\/v4\/core/,
          replacement: path.resolve(__dirname, 'node_modules', 'zod', 'v4', 'core'),
        },
      ],
    },
  }
})
