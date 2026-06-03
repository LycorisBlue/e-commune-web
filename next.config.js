/** @type {import('next').NextConfig} */
const nextConfig = {
  // Génère .next/standalone — image Docker ~70% plus légère
  output: "standalone",
};

module.exports = nextConfig;
