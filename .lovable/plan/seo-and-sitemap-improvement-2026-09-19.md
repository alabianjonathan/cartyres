# SEO and sitemap improvement

## What will change
- Upgrade `/sitemap.xml` to fetch every public product, tyre size, brand, car make, and car model instead of relying on single database responses that may stop at 1,000 rows.
- Add the missing car-make pages such as `/vehicles/toyota` while preserving all existing public shopping and catalogue pages.
- Deduplicate and consistently order sitemap URLs, omit non-search pages, and return a clear failure instead of publishing a silently incomplete sitemap when catalogue data cannot be read.
- Keep `lastmod` absent because the catalogue does not currently expose a reliable page-specific update time.
- Recheck the generated XML, crawler rules, key page metadata, and current SEO scanner results.

## Current SEO status
- Passing: homepage title and description, social preview basics, favicon, mobile viewport, language, server-rendering, crawlability, robots.txt, and sitemap XML validity.
- Separate unresolved items: Google ownership verification still needs the existing verification tag published; the cart WhatsApp number remains a placeholder until the real number is supplied.

## Technical details
- Retain the existing TanStack server route and the canonical `https://cartyres.ng` origin.
- Paginate public database reads in bounded batches and validate every query result before producing XML.
- Do not invent dates or catalogue URLs, and do not add cart/API pages to the sitemap.
