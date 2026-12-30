import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'
import { auronforgePlugin } from './scripts/vite-plugin-auronforge.ts'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
const docsDir = resolve(rootDir, 'docs')

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  if (isLib) {
    return {
      root: rootDir,
      publicDir: false,
      plugins: [
        react(),
        ...auronforgePlugin({ rootDir, mode }),
        dts({
          include: ['src'],
          exclude: ['src/**/*.stories.ts', 'src/**/*.stories.tsx'],
          entryRoot: 'src',
          outDirs: 'dist',
          tsconfigPath: resolve(rootDir, 'tsconfig.json'),
        }),
      ],
      build: {
        outDir: 'dist',
        emptyOutDir: true,
        copyPublicDir: false,
        lib: {
          entry: {
            react: resolve(rootDir, 'src/react.ts'),
          },
          formats: ['es'],
          fileName: (_format, entryName) => `${entryName}.js`,
        },
        rollupOptions: {
          external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
        },
      },
    }
  }

  return {
    root: docsDir,
    base: '/',
    appType: 'spa',
    publicDir: resolve(docsDir, 'public'),
    plugins: [react(), ...auronforgePlugin({ rootDir, mode })],
    build: {
      outDir: resolve(rootDir, 'site'),
      emptyOutDir: true,
      cssCodeSplit: true,
      cssMinify: false,
      rollupOptions: {
        input: {
          index: resolve(docsDir, 'index.html'),
        },
        output: {
          entryFileNames: 'assets/[name].js',
          chunkFileNames: 'assets/[name].js',
          assetFileNames: '[name][extname]',
        },
      },
    },
  }
})
