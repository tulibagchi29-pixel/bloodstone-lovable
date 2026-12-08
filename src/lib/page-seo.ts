export const siteOrigin = "https://bloodstone.shamitbagchi.com";
export const siteImageUrl =
  "https://bloodstone.lovable.app/__l5e/assets-v1/03be9944-7cd7-45bd-a46e-e8a14b95f4c9/bloodstone-cover-new.webp";

export function pageSeo(path: string, name: string, description: string) {
  const url = `${siteOrigin}${path}`;
  return {
    meta: [
      { property: "og:url", content: url },
      { property: "og:site_name", content: "Bloodstone" },
      { property: "og:image", content: siteImageUrl },
      { property: "og:image:alt", content: "Bloodstone: A Novel by Shamit Bagchi" },
      { name: "twitter:image", content: siteImageUrl },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${url}#webpage`,
              url,
              name,
              description,
              inLanguage: "en",
              isPartOf: { "@id": `${siteOrigin}/#website` },
              breadcrumb: { "@id": `${url}#breadcrumb` },
              primaryImageOfPage: { "@type": "ImageObject", url: siteImageUrl },
              about: {
                "@type": "Book",
                name: "Bloodstone: A Novel",
                author: { "@type": "Person", name: "Shamit Bagchi" },
              },
            },
            {
              "@type": "BreadcrumbList",
              "@id": `${url}#breadcrumb`,
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Bloodstone",
                  item: `${siteOrigin}/`,
                },
                ...(path === "/"
                  ? []
                  : [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name,
                        item: url,
                      },
                    ]),
              ],
            },
          ],
        }),
      },
    ],
  };
}
