import type { NextConfig } from "next";
const config:NextConfig={
  ...(process.env.ORBIT_TEST_MODE==="1"?{distDir:".next-e2e-current"}:{}),
  ...(process.env.ORBIT_HOSTED_DEMO==="1"?{outputFileTracingIncludes:{"/*":["./prisma/hosted-demo.db"]}}:{}),
  poweredByHeader:false,
};
export default config;
