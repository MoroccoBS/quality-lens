import tailwindcss from "@tailwindcss/vite"
import path from "path"
import { defineConfig } from "wxt"

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    // Action (Popup)
    action: {
      default_popup: "popup.html",
      default_title: "Quality Lens Settings",
    },

    // Recommended
    description:
      "Your AI-powered guide for media sites. QualityLens analyzes all available options to instantly find and highlight the one with the perfect quality-to-size ratio.",

    // Host Permissions are crucial for cross-origin requests
    host_permissions: [
      // 1. Permissions for content scripts to run on target sites.
      //    (WXT also uses the `matches` property in the content script definition,
      //    but including it here is best practice for clarity and future needs).
      "*://*.uhdmovies.rip/*",
      "*://*.nyaa.si/*",

      // 2. Permission for the background script to make API calls to your backend.
      //    Replace with your actual backend domain.
      "https://quality-lens.vercel.app/*",
    ],
    name: "Quality Lens 🔍",

    // Permissions
    permissions: [
      "storage", // To save user preferences (e.g., 1080p/4K, HDR).
      "tabs", // Required for the background script to send messages back to the correct content script tab.
    ],
    version: "0.1.0",
  },
  modules: ["@wxt-dev/module-react"],
  srcDir: "src",
  vite: () => ({
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  }),
})
