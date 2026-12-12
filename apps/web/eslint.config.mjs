import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "next-env.d.ts",
      "src/themes/**/dusk.*",
      "src/astryx-themes.js",
      "src/themes/**/*.doc.mjs",
      "playwright-report/**",
      "test-results/**",
    ],
  },
];
export default config;
