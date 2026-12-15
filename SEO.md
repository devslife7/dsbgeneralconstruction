# Local search for CSB General Construction

## Launch checklist

1. Connect `csbgeneralconstruction.com` to the production site with HTTPS. Redirect the www alias and HTTP requests to the same path on `https://csbgeneralconstruction.com`. Set `SITE_URL=https://csbgeneralconstruction.com` in production if the [Vercel production domain](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url) is unavailable or different. Rebuild after domain or environment changes. Leave `SITE_URL` unset in local previews. Vercel previews and the sample database stay out of the sitemap.
2. Check the business details in [lib/site.ts](lib/site.ts). Public overrides are `PUBLIC_PHONE`, `PUBLIC_EMAIL` and `INSTAGRAM_HANDLE`. The header, contact area and footer use [WhatsApp click to chat](https://faq.whatsapp.com/425247423114725/) for +1 (571) 458-8685. Confirm the number opens the correct account on a phone. The estimate form still delivers to the separately configured `CONTACT_EMAIL`.
3. Check the [production robots file](https://csbgeneralconstruction.com/robots.txt) for an allow rule and [sitemap](https://csbgeneralconstruction.com/sitemap.xml) for the six main pages, four service pages and published projects. The admin sign-in is crawlable so a crawler can [read its noindex rule](https://developers.google.com/search/docs/crawling-indexing/block-indexing). Never publish private material as a way to test this.
4. Verify domain ownership in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters/). For HTML tag verification, set the token values in `GOOGLE_SITE_VERIFICATION` or `BING_SITE_VERIFICATION` and rebuild. Submit the sitemap. Inspect the home page, one service and a real project. Check the rendered canonical, image access and indexing status. Test breadcrumbs with [Rich Results Test](https://search.google.com/test/rich-results) and the full graph with [Schema Markup Validator](https://validator.schema.org/).
5. Verify the real Google Business Profile. Match CSB’s name, phone, website and service areas. Choose the most accurate primary category for the main line of work and add only applicable secondary categories. If customers are served at their homes, keep the private business address hidden. Google explains [service areas](https://support.google.com/business/answer/9157481?hl=en) and how [relevance, distance and prominence](https://support.google.com/business/answer/7091?hl=en) affect local results.

## What the pages target

A review of Northern Virginia search results showed distinct customer needs. These observations guide the content. They do not measure search volume or predict rankings.

| Search need | Destination | What helps the customer |
| --- | --- | --- |
| General contractor or home remodeler in Northern Virginia | Home and About | Scope, coverage, consultation, references and work samples |
| Kitchen renovation in Fairfax | /services/kitchen-remodeling | Compare a finish refresh with moving cabinets, appliances or utilities. [Local example](https://www.esteambuilder.com/kitchen-remodeling-fairfax-va/) |
| Bathroom remodel in Alexandria | /services/bathroom-remodeling | Weigh shower, vanity and tile choices. [Local project example](https://homdesignbuild.net/kingstowne-alexandria-full-bathroom-remodel) |
| Interior renovations or built-ins | /services/interior-remodeling | Plan storage, floor transitions, trim and finishes across rooms |
| Handyman near Annandale or Springfield | /services/handyman | Group small repairs into one useful estimate request. [Local example](https://www.jmasterhandymans.com/handyman-services) |
| Work examples and reviews | /work and /gallery | Show real projects, descriptions and customer feedback |
| Estimate or service area | /contact | Start a WhatsApp conversation, call, email or use the form |

## Building local evidence

- Publish a useful project description with permission. Name the room, town if appropriate, original constraint, work completed and materials used. Include clear before and after photos. Keep street addresses and identifying details private. Google recommends [first-hand experience](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [descriptive image context](https://developers.google.com/search/docs/appearance/google-images). For project photos on a separate CDN, check [image sitemap verification requirements](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps).
- Add location pages only when real local work supports distinct content. Swapping town names across otherwise identical pages can be [doorway abuse](https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse). Keep service details in [service-pages.ts](lib/data/service-pages.ts) and [services.ts](lib/data/services.ts).
- Invite customers to share honest reviews and respond to them. The site omits [self-serving review markup](https://developers.google.com/search/docs/appearance/structured-data/review-snippet). It uses [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) with [Service](https://schema.org/Service) and service areas because no public storefront has been confirmed. Google requires a physical address for [LocalBusiness rich results](https://developers.google.com/search/docs/appearance/structured-data/local-business).
- After launch, compare 28-day periods in Search Console by page and query. Review impressions, clicks, click-through rate and mobile performance. Track qualified inquiries and booked estimates separately by service and channel. A WhatsApp link opening does not confirm a sent message.
