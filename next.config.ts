import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 确保 Prisma 和 bcrypt 在服务端正确运行
  serverExternalPackages: ["bcryptjs", "prisma", "@prisma/client"],

  // 生产环境构建优化
  output: "standalone",

  // 日志配置 - 生产环境减少日志
  ...(process.env.NODE_ENV === "production"
    ? {
        logging: {
          fetches: { fullUrl: false },
        },
      }
    : {}),
};

export default nextConfig;
