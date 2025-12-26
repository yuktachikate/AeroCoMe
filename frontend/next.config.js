/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  webpack: (config) => {
    // Suppress BatchedMesh warnings - it's optional in three-mesh-bvh
    config.ignoreWarnings = [
      { module: /three-mesh-bvh/ },
    ]
    return config
  },
}

module.exports = nextConfig

