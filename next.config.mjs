/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // tesseract.js, unpdf, and mammoth contain Node-only/binary assets that
  // must not be bundled by webpack on the server.
  serverExternalPackages: ['tesseract.js', 'unpdf', 'mammoth', 'sharp'],
}

export default nextConfig
