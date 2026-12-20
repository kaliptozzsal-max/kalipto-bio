import { profileUrls, siteConfig } from "@/data/site";
import { safeJsonLd } from "@/lib/utils";

/**
 * Person schema. States only verifiable, supplied facts — no invented job
 * titles, employers, credentials or dates.
 *
 * Rendered by the (site) group layout (the bio experience), not the root:
 * after the Jack homepage swap the root layout serves several unrelated
 * surfaces, and a Van Sokunvisal Person graph would be wrong on those.
 */
export function StructuredData({
  description,
  location,
}: {
  description: string;
  location: string;
}) {
  const json = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    description,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: location,
    },
    knowsAbout: [...siteConfig.keywords],
    sameAs: profileUrls,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(json) }}
    />
  );
}
