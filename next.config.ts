import type { NextConfig } from "next";
const config:NextConfig={
  ...(process.env.ORBIT_TEST_MODE==="1"?{distDir:".next-e2e-current"}:{}),
  poweredByHeader:false,
};
export default config;
