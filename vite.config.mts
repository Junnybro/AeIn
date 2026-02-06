import { defineConfig, UserConfig, ConfigEnv } from "vite";
import path from "path";
import { fileURLToPath } from "url";

// ES 모듈에서 __dirname 구현
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig((env: ConfigEnv): UserConfig => {
  return {
    root: path.resolve(__dirname),
    base: "/",

    server: {
      port: 5000,
    },

    publicDir: path.resolve(__dirname, "public"),

    resolve: {
      alias: {
        "@framework": path.resolve(__dirname, "Framework/src"),
      },
      extensions: [".ts", ".js", ".tsx", ".jsx"],
    },

    build: {
      outDir: path.resolve(__dirname, "dist"),
      assetsDir: "assets",
      target: "esnext",
      emptyOutDir: true,
      sourcemap: env.mode === "development",
      minify: env.mode === "production",
      cssCodeSplit: false, // CSS를 하나의 파일로 통합

      rollupOptions: {
        input: {
          main: path.resolve(__dirname, "index.html"),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            return chunkInfo.name === "main" ? "assets/main-[hash].js" : "assets/[name]-[hash].js";
          },
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name ? assetInfo.name.split(".") : [];
            const ext = info.length > 1 ? info[info.length - 1] : "";
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
              return "assets/images/[name]-[hash][extname]";
            }
            if (/woff2?|eot|ttf|otf/i.test(ext)) {
              return "assets/fonts/[name]-[hash][extname]";
            }
            return "assets/[name]-[hash][extname]";
          },
        },
      },
    },
  };
});
