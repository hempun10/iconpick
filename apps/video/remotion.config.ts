import path from "node:path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

// The video renders the docs site's real components, so resolve its imports the way the site does.
const site = path.resolve(process.cwd(), "../site");

Config.overrideBundlerConfig((config) =>
  enableTailwind({
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        "@/components/ui/icon-picker": `${site}/registry/icon-picker.tsx`,
        "@": `${site}/src`,
      },
    },
  }),
);
Config.setVideoImageFormat("png");
