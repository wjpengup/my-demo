import { defineConfig, loadEnv, ConfigEnv, UserConfig } from 'vite';
import { resolve } from 'path';
import vue from '@vitejs/plugin-vue';
import VueSetupExtend from 'vite-plugin-vue-setup-extend';
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';
import legacy from '@vitejs/plugin-legacy';
// 导入压缩插件
import compressPlugin from 'vite-plugin-compression';
import { visualizer } from 'rollup-plugin-visualizer';

// 接收mode参数，根据环境动态生成配置
export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd());
  const isBuild = mode === 'production';
  console.log('VITE_APP_BASE', env.VITE_APP_BASE);
  return {
    base: './',
    // base: env.VITE_APP_BASE,
    resolve: {
      alias: {
        '@': resolve(__dirname, './src')
      }
    },
    // 开发服务器配置（仅开发环境生效）
    server: {
      port: Number(env.VITE_PORT) || 3000, // 服务端口号
      host: '0.0.0.0', // 指定服务器IP地址
      open: true, // 启动时自动打开浏览器
      cors: true, // 开启跨域
      hmr: true, // 开启热更新
      // 跨域代理配置
      proxy: {
        // 开发环境接口代理
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://jsonplaceholder.typicode.com',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/api/, '')
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          // vite处理 控制台输出 Deprecation Warning: The legacy JS API is deprecated and will be removed in Dart Sass 2.0.0.
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api'],
          // sass1.80 议席版本使用
          // additionalData: `@import "@/assets/styles/common.scss";`
          // sass 1.80 不再支持 @import 需要使用 `@use’; as * 手动导出全局变量和 mixin
          additionalData: `@use "@/assets/styles/common.scss" as *;`
        }
      }
    },
    // 插件配置
    plugins: [
      vue(),
      VueSetupExtend(), // 组件名称可以写在 script 标签上
      createSvgIconsPlugin({
        iconDirs: [resolve(process.cwd(), 'src/assets/icons')],
        symbolId: 'icon-[dir]-[name]'
      }), // 使用 svg 图标
      isBuild &&
        legacy({
          targets: ['Chrome >= 49', 'Edge >= 12', 'Safari >= 10', 'Firefox >= 18', 'not IE <= 11', 'iOS >= 10', 'Android >= 5']
        }),
      // 生产环境添加压缩插件
      ...(isBuild
        ? [
            compressPlugin({
              // 压缩算法：可选 'gzip' | 'brotliCompress' | 'deflate' | 'deflateRaw'
              algorithm: 'gzip',
              // 匹配需要压缩的文件类型
              ext: '.gz',
              // 仅压缩大于此大小的文件（单位：字节）
              threshold: 10240, // 10KB以上才压缩
              // 是否删除原始文件（建议保留，服务器可根据支持情况选择）
              deleteOriginFile: false,
              // 压缩率（0-9），越高压缩率越好但耗时越长
              compressionOptions: { level: 6 }
            }),
            // 可选：同时启用 Brotli 压缩（比 Gzip 压缩率更高）
            compressPlugin({
              algorithm: 'brotliCompress',
              ext: '.br',
              threshold: 10240,
              deleteOriginFile: false,
              compressionOptions: { level: 6 }
            })
          ]
        : []),
      isBuild &&
        visualizer({
          open: true, // 构建完成后自动打开分析报告
          filename: 'stats.html', // 生成的分析报告文件名
          gzipSize: true, // 收集 gzip 大小并显示
          brotliSize: true // 收集 brotli 大小并显示
        }) // 打包分析
    ],
    // 顶层配置:是 “流程控制器”，负责生产构建的整体规则（输出、优化、分割等），通过配置将处理后的代码打包为可部署的生产产物
    // 构建配置（主要针对生产环境）
    build: {
      outDir: 'dist',
      // sourcemap：是否生成源映射文件（方便调试）
      sourcemap: false,
      // 1.设置构建方式
      minify: 'esbuild', // 使用 esbuild 进行代码压缩
      // esbuild 打包更快，但是不能去除 console.log，terser打包慢，但能去除console.log
      // minify: "terser",
      // terserOptions: {
      // 	compress: {
      // 		drop_console: viteEnv.VITE_DROP_CONSOLE,
      // 		drop_debugger: true
      // 	}
      // },
      target: 'es2015',
      // 2.超大静态资源拆分
      chunkSizeWarningLimit: 1500, // 指定代码块大小警告的限制
      rollupOptions: {
        // Rollup 配置：控制打包细节（代码分割、输出路径等）
        output: {
          // 静态资源按类分包
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
          // 最小化拆分包
          manualChunks(id: string) {
            if (isBuild && id.includes('node_modules')) {
              return id.toString().split('node_modules/')[1].split('/')[0].toString();
            }
            // 可添加其他拆分规则（如按页面拆分）
            if (id.includes('src/pages/')) {
              return `page-${id.split('src/pages/')[1].split('/')[0]}`;
            }
          }
        }
      }
    },
    // esbuild 配置：是 “工具”，负责代码的转译、预处理等具体操作，追求速度,提供高效的代码处理能力
    esbuild: {
      // 转译目标：将高级语法转为指定浏览器支持的语法
      target: ['es2015', 'edge88', 'firefox78', 'chrome87'],
      // 压缩控制：是否压缩标识符（开发环境通常不压缩）
      minifyIdentifiers: false,
      // 全局常量替换：编译时替换代码中的全局变量
      define: {
        __TEST__: JSON.stringify(false)
      },
      drop: isBuild ? ['console', 'debugger'] : [] // 打包去除 console.log 和 debugger
    }
  };
});
