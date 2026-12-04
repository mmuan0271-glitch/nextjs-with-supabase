import type { MetadataRoute } from "next";
import { isProductionDeployment } from "@/lib/site-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isProductionDeployment
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/api/", "/auth/", "/profile", "/planner", "/study-groups", "/moderation", "/protected", "/preview/"],
        }
      : { userAgent: "*", disallow: "/" },
  };
}
