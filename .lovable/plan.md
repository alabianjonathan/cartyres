# Rich tyre brand profiles

## Goal
Expand every brand page into a useful buying guide with a concise brand story, country of origin, core specialties, and well-known tyre model families, while keeping live CarTyres.ng stock separate and fully database-backed.

## What will change
- Add a curated profile for every brand in the directory: origin, founding context where reliably known, positioning, specialties, and popular model families.
- Redesign the top of each brand page to match the supplied reference more closely: stronger identity, brand summary, origin and specialty facts, and clear catalogue availability.
- Add dedicated “Popular tyre models” and “What the brand is known for” sections.
- Label model families as brand information, not available stock; only existing database products receive prices, sizes, stock states, and purchase actions.
- Preserve the current verified-product grid and make empty-brand pages useful without inventing inventory.
- Add related-brand navigation and practical fitment guidance near the bottom.

## Verification
- Check profiles for all directory brands and confirm every brand URL loads.
- Test a stocked brand and a brand without current listings on desktop and mobile.
- Confirm no model-family content is presented as stocked or purchasable unless it exists in the catalogue.
- Run type checks and check the live pages for visible or browser errors.

## Technical details
- Store editorial brand profiles in a typed, maintainable catalogue separate from product inventory.
- Continue loading prices, available sizes, stock, and product cards only from Lovable Cloud.
- Use graceful factual fallbacks for brands with limited public history rather than making unsupported claims.
