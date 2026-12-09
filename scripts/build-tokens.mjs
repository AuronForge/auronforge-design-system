import { copyFile, mkdir } from 'node:fs/promises';
await mkdir(new URL('../packages/tokens/dist/', import.meta.url), { recursive: true });
await copyFile(new URL('../packages/tokens/src/tokens.css', import.meta.url), new URL('../packages/tokens/dist/tokens.css', import.meta.url));
