/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "fmtcpallimukku.ac.in",
                pathname: "/uploads/**",
            },
        ],
    },
};

export default nextConfig;