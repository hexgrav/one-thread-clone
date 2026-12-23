import { defineConfig } from "vite";

// The dev server only needs to watch app sources. Raw verification captures
// (.reanimate), evidence copies (docs) and build output are large or may be
// locked by indexing tools, which makes chokidar crash with EBUSY on Windows.
export default defineConfig({
  base: "./",
  server: {
    watch: {
      ignored: ["**/.reanimate/**", "**/docs/**", "**/dist/**", "**/vendor/**"],
    },
  },
});
