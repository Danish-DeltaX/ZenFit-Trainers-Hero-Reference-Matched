import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        programs: resolve(__dirname, "programs.html"),
        programDetail: resolve(__dirname, "program-detail.html"),
        wellness: resolve(__dirname, "wellness.html"),
        trainers: resolve(__dirname, "trainers.html"),
        about: resolve(__dirname, "about.html"),
        membership: resolve(__dirname, "membership.html"),
        freeTrial: resolve(__dirname, "free-trial.html"),
        journal: resolve(__dirname, "journal.html"),
        article: resolve(__dirname, "article.html"),
        contact: resolve(__dirname, "contact.html"),
        legal: resolve(__dirname, "legal.html"),
        notFound: resolve(__dirname, "404.html"),
      },
    },
  },
});
