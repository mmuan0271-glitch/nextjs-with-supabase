import type { Metadata } from "next";

export const siteOrigin = "https://connectphilly.vercel.app";
export const isProductionDeployment = process.env.VERCEL_ENV === "production";

// Application routes inherit noindex. Only the public discovery pages opt in.
export const publicDiscoveryRobots: Metadata["robots"] = {
  index: isProductionDeployment,
  follow: isProductionDeployment,
};
