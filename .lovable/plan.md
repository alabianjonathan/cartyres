# Expand “Shop tyres by car”

## Goal
Build a much broader car directory for Nigerian shoppers, including major Chinese manufacturers, while keeping tyre-size and compatibility claims strictly limited to verified fitment records.

## What will change
- Add a curated make/model directory covering mainstream Japanese, Korean, European, American, Indian, and Chinese passenger cars, SUVs, MPVs, and pickups.
- Include strong Chinese coverage such as BYD, Changan, Chery, Geely, GAC, Great Wall, Haval, JAC, Jetour, MG, Omoda, Dongfeng, BAIC, FAW, Hongqi, Jaecoo, Maxus, and other relevant brands.
- Upgrade the “Shop tyres by car” directory to search and browse all listed cars, clearly distinguishing:
  - cars with verified tyre sizes and available shopping links;
  - cars listed in the directory but still awaiting verified tyre-size data.
- Keep the homepage popular-car section focused on cars that already have recorded fitment and matching catalogue data.
- Keep the global make/model/year/size finder useful: every listed make and model can be found, but tyre-size selection only appears when verified fitment exists.
- Add safe empty states for car pages without recorded sizes, directing shoppers to check their tyre sidewall or door-frame sticker and shop by size.

## Data safeguards
- Vehicle names may be added as directory records; no tyre size, year range, compatibility, stock, price, or specification will be inferred.
- Existing verified fitment records remain unchanged.
- Database records remain the source of truth for all selectors, directory pages, and car pages.

## Validation
- Confirm database counts and Chinese-brand coverage.
- Test directory search, a verified-fitment car, and a car awaiting fitment on desktop and mobile.
- Confirm the guided finder handles models without recorded sizes without errors.
