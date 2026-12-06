import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const localPolarisUiDir = path.resolve(__dirname, "../packages/polaris-frame-ui");
const useLocalPolarisUi =
  process.env.NODE_ENV === "development" && fs.existsSync(localPolarisUiDir);

const withPWA = withPWAInit({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === "development",
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig: NextConfig = {
  transpilePackages: ["shared", "@polaris-frame/ui"],
  turbopack: useLocalPolarisUi
    ? {
        resolveAlias: {
          "@polaris-frame/ui": "../packages/polaris-frame-ui/src/index.ts",
          "@polaris-frame/ui/commerce": "../packages/polaris-frame-ui/src/commerce/index.ts",
          "@polaris-frame/ui/styles.css": "../packages/polaris-frame-ui/src/styles/admin.css",
        },
      }
    : {},
  ...(useLocalPolarisUi
    ? {
        webpack: (config) => {
          config.resolve.alias = {
            ...config.resolve.alias,
            "@polaris-frame/ui$": path.join(localPolarisUiDir, "src/index.ts"),
            "@polaris-frame/ui/commerce$": path.join(localPolarisUiDir, "src/commerce/index.ts"),
            "@polaris-frame/ui/styles.css$": path.join(localPolarisUiDir, "src/styles/admin.css"),
          };
          return config;
        },
      }
    : {}),
};

export default withPWA(nextConfig);
