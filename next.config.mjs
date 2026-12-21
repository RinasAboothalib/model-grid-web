/** @type {import('next').NextConfig} */
const nextConfig = {
  // The host blocks loopback connections, so run PostCSS in worker threads instead of child processes.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
}

export default nextConfig
