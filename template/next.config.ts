import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // In React >= v18, useEffect and ref function runs twice on purpose in development mode.
  // It's a technique to surface bugs due to missing cleanup functions in effects and refs.
  // Do not disable React Strict Mode just to avoid that behavior!
  reactStrictMode: true,
  // React Compiler automatically memoizes components and hooks, so manual useMemo, useCallback and React.memo are mostly not needed
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
  reactCompiler: true,
  output: "standalone",
  productionBrowserSourceMaps: false,
  experimental: {
    // Use Rust port of React Compiler that runs inside Turbopack, instead of Babel plugin (`babel-plugin-react-compiler` isn't needed)
    // https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackRustReactCompiler
    // Next.js throws an error if this option is enabled without Turbopack. `next dev` and `next build` set `TURBOPACK` env variable,
    // but other tools that load this config (e.g. pathpida in `generate:paths` script) don't, so the option is enabled only when it is set
    turbopackRustReactCompiler: Boolean(process.env.TURBOPACK),
  },
};

export default nextConfig;
