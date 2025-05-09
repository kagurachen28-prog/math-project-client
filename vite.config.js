import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr(), // 处理 SVG 文件
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'), // 设置 @ 别名指向 src 目录
    },
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
  },
  esbuild: {
    loader: 'jsx',
    include: /\.jsx$|\.js$/,
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
  // 设置开发服务器代理，对应 CRA 的 proxy 配置
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8888',
        changeOrigin: true,
      },
    },
  },
  // 公共资源目录配置
  publicDir: 'public',
  // 构建配置
  build: {
    outDir: 'build', // 输出目录与 CRA 保持一致
    sourcemap: true,
  },
  // 环境变量前缀，同时支持VITE_APP_和REACT_APP_前缀
  envPrefix: ['VITE_APP_', 'REACT_APP_'],
});
