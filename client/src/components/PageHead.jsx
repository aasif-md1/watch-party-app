import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { origin, publicPages, faqs } from "../search";

function structuredData(path, page) {
  const site = { "@id": origin + "/#website" };
  const organization = { "@id": origin + "/#organization" };
  const graph = [
    { ...organization, "@type": "Organization", name: "WatchParty", url: origin + "/", logo: origin + "/pwa-512.png" },
    { ...site, "@type": "WebSite", name: "WatchParty", url: origin + "/", publisher: organization },
    { "@type": page.type || "WebPage", "@id": origin + path + "#page", url: origin + path,
      name: page.title, description: page.description, inLanguage: "en", isPartOf: site,
      ...(page.breadcrumb && { breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "WatchParty", item: origin + "/" },
          { "@type": "ListItem", position: 2, name: page.breadcrumb, item: origin + path },
        ],
      } }) },
  ];
  if (path === "/") {
    graph.push({
      "@type": "WebApplication", "@id": origin + "/#app", name: "WatchParty",
      url: origin + "/", applicationCategory: "MultimediaApplication", operatingSystem: "Web",
      description: page.description, publisher: organization, isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: ["Synchronized YouTube playback", "Browser tab sharing with audio", "Live chat", "Video calls"],
    }, {
      "@type": "FAQPage", "@id": origin + "/#faq", isPartOf: site,
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export default function PageHead() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = publicPages[path];
  if (!page) {
    const title = path.startsWith("/stream/") ? "YouTube Party" :
      path.startsWith("/screen/") ? "Screen Share" : "Create or Join a Room";
    return <Helmet>
      <title>{title + " | WatchParty"}</title>
      <meta name="robots" content="noindex, nofollow, nosnippet" />
    </Helmet>;
  }
  const url = origin + path;
  const image = origin + "/og-image.png";
  return <Helmet>
    <title>{page.title}</title>
    <link rel="canonical" href={url} />
    <meta name="description" content={page.description} />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="WatchParty" />
    <meta property="og:url" content={url} />
    <meta property="og:title" content={page.title} />
    <meta property="og:description" content={page.description} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="WatchParty – Watch movies, shows and YouTube together" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={page.title} />
    <meta name="twitter:description" content={page.description} />
    <meta name="twitter:image" content={image} />
    <script type="application/ld+json">{JSON.stringify(structuredData(path, page)).replace(/</g, "\\u003c")}</script>
  </Helmet>;
}
