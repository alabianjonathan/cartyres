<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

Tyre-size landing pages use `/car-tyres/$size` as canonical URLs; retain permanent redirects from `/tyres/$size` so indexed and shared links continue working.
Use the shared list-pagination control for tyre, brand, and size lists; it keeps page counts and filter resets consistent across directories.

The tyre-size directory uses `/tyre-sizes` as its canonical URL and `/sizes` permanently redirects there, so existing bookmarks and indexed links still work.
Keep independently sourced tyre offers in `external_tyre_offers`, separate from `products`, because retailer stock and pricing must not be presented as CarTyres inventory or become cart/AI recommendations.
Company information pages use the shared `CompanyPage` layout and individual route heads through `companyHead`, which emits page-specific metadata and WebPage/BreadcrumbList JSON-LD; this keeps footer navigation and search data consistent without inventing policy details.

- Sitemap is a categorized index: /sitemap.xml lists /sitemap-{pages,tyre-sizes,brands,products,vehicles}.xml, each built from src/lib/sitemap.server.ts helpers; add new page categories as new sitemap-*.xml routes and register them in the index.
- Vehicle model tyre pages are canonical at /tyres/{make}/{model} with optional /{year}; /car-tyres/{make}/{model}[/{year}] and /{make}-{model}-tyres permanently redirect there to preserve indexed links.
- Vehicle make pages are canonical at /car-tyres/{make}; /vehicles/{make} redirects there. The /car-tyres/{slug} route distinguishes car makes from numeric tyre-size slugs so existing /car-tyres/{size} pages remain available.
- Order car makes through the shared vehicle-order comparator so finders and the directory consistently prioritize Toyota, Lexus, Mercedes-Benz, Honda, Hyundai, and Kia before alphabetical makes.
- Keep Manrope/Sora and 16px body in `src/styles.css`; use semantic contrast tokens and readable line heights. One H1 per content route, H2 sections, H3 subsections; footer labels and alerts are not headings.
- Vehicle body-type pages live at /vehicle-types/{suv,sedan,truck,hatchback,van,coupe}; classification is the curated make+model token list in src/lib/vehicle-types.ts (editorial grouping only — tyre sizes still come solely from recorded fitment).

- Blog tyre guides live in src/data/blog-posts.ts (editorial text + generation sizes) rendered by /blog/$slug; prices and buy links are read live from products so articles never hardcode prices.
- Public prices come only from src/lib/pricing.ts (publicPrice): confirmed price/variants or quote mode; legacy price_min/max are never shown. Competitor audit data lives in admin-only tables and imports never write selling prices.
- CarTyres.ng sells brand-new tyres only: no Tokunbo/used listings, copy or homepage sections.
