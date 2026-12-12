import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveBuildId(): string {
  const gitSha = (
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA ||
    process.env.COMMIT_REF ||
    ''
  )
    .trim()
    .slice(0, 8);
  const deployId = (process.env.VERCEL_DEPLOYMENT_ID || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(-6);
  const stamp = Date.now().toString(36);
  if (gitSha) {
    return deployId ? `${gitSha}-${deployId}` : `${gitSha}-${stamp}`;
  }
  return `build-${stamp}`;
}

function iqroBuildVersionPlugin(buildId: string, outDirRel = 'dist'): Plugin {
  return {
    name: 'iqro-build-version',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(__dirname, outDirRel);
      fs.mkdirSync(outDir, { recursive: true });

      const versionPayload = JSON.stringify(
        {
          buildId,
          builtAt: new Date().toISOString(),
        },
        null,
        2
      );
      fs.writeFileSync(path.join(outDir, 'version.json'), versionPayload, 'utf8');

      const swDistPath = path.join(outDir, 'sw.js');
      if (fs.existsSync(swDistPath)) {
        const swContent = fs.readFileSync(swDistPath, 'utf8');
        const stamped = swContent.replace(/__IQRO_SW_BUILD_ID__/g, buildId);
        fs.writeFileSync(swDistPath, stamped, 'utf8');
      }
    },
  };
}

export default defineConfig(() => {
  const buildId = resolveBuildId();

  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    plugins: [react(), iqroBuildVersionPlugin(buildId, 'dist')],
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    define: {
      global: 'globalThis',
      __APP_BUILD_ID__: JSON.stringify(buildId),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});