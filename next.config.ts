import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

// DESH_SOLAR_SUNTEC_LEGACY_REDIRECTS_V1_START
// Preserve legacy product-detail URLs after SUNTEC canonical deduplication.
const suntecPriorRedirects = (nextConfig as import("next").NextConfig).redirects;
export default {
  ...nextConfig,
  async redirects() {
    const existing = suntecPriorRedirects ? await suntecPriorRedirects() : [];
    return [
      ...existing,
    { source: "/products/ext-other-suntec-2kva-1600w-12v-off-grid-hybrid-inverter-940ccaa2", destination: "/products/ext-suntec-suntec-newgen-2kva-1600w-12v-off-grid-hybrid-inverter-499cffce", permanent: true },
    { source: "/products/ext-other-suntec-4kva-3200w-24v-off-grid-hybrid-inverter-88ec9480", destination: "/products/ext-suntec-suntec-newgen-4kva-3200w-24v-off-grid-hybrid-inverter-8f38c36a", permanent: true },
    ];
  },
};
// DESH_SOLAR_SUNTEC_LEGACY_REDIRECTS_V1_END
