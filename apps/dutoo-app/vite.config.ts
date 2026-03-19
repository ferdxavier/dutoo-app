import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Carrega as variáveis de ambiente baseadas no 'mode' (ex: development, production)
  // o process.cwd() indica que o .env está na raiz do projeto
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [tailwindcss(), react()],
    optimizeDeps: {
      include: ["react-joyride", "react-floater"],
    },
    server: {
      host: true,
      port: 5173,
      // Aqui você acessa a variável definida no seu .env
      allowedHosts: [env.VITE_ALLOWED_HOST],
      fs: {
        // Permite servir arquivos de fora da raiz do app (necessário para monorepo)
        allow: ["../.."],
      },
    },
    build: {
      // 1. Aumenta o limite de aviso para 1000kb (já que bibliotecas de PDF são grandes por natureza)
      chunkSizeWarningLimit: 1000,

      rollupOptions: {
        output: {
          // 2. Divisão de Código (Manual Chunks)
          // Isso instrui o Vite a criar arquivos .js separados para bibliotecas grandes
          manualChunks: {
            // Cria um arquivo só com as libs de PDF/Canvas (pesadas)
            "vendor-pdf": ["jspdf", "jspdf-autotable", "html2canvas"],

            // Cria um arquivo com as bibliotecas core (React) para cache eficiente
            "vendor-react": ["react", "react-dom", "react-router-dom"],

            // Se o framer-motion estiver pesando, você pode isolá-lo também
            "vendor-animation": ["framer-motion"],
          },
        },
      },
    },
  };
});
