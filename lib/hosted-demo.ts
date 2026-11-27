export function hostedDemoEnabled() {
  return process.env.NODE_ENV === "production" && process.env.ORBIT_HOSTED_DEMO === "1";
}
