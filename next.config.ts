import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.wobbio.com",
      },
      {
        protocol: "https",
        hostname: "erisietsmisgegaan.nl",
      },
    ],
  },
  async redirects() {
    return [
      {
        // Het adres heette eerst /eenmalig-online-gesprek. Niemand zoekt op
        // "eenmalig"; op "online relatietherapie" wel.
        source: "/eenmalig-online-gesprek",
        destination: "/online-relatietherapie",
        permanent: true,
      },
      {
        // Het schriftelijke advies is vervangen door het eenmalige online
        // gesprek. Dezelfde doelgroep, een vorm waar mensen wel op zoeken.
        source: "/online-relatieadvies",
        destination: "/online-relatietherapie",
        permanent: true,
      },
      {
        // De Reeshof-pagina ging eerst op in de Tilburg-pagina. Die is op haar
        // beurt opgegaan in de homepage, dus allebei wijzen ze daar nu heen.
        // Een omleiding naar een omleiding kost Google een stap en levert niets.
        source: "/relatietherapie-reeshof",
        destination: "/",
        permanent: true,
      },
      {
        // De homepage en deze pagina streden om dezelfde zoekterm. De inhoud
        // staat nu op de homepage, die het van de twee altijd won.
        source: "/relatietherapie-tilburg",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Service worker van de admin-app altijd vers ophalen.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
