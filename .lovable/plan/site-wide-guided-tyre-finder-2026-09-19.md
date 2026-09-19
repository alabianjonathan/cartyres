# Site-wide guided tyre finder

## What will change
- Add a persistent **Find tyres** control to the shared header so the finder is reachable from every page, including mobile.
- Open a focused guided panel with four ordered choices: **make → model → year → tyre size**.
- Limit models to the selected make and tyre sizes to fitments already recorded for the selected model.
- Save the selected vehicle and year, then take the shopper to the chosen tyre-size catalogue page to see matching in-stock listings.
- Show clear disabled, validation, empty, and reset states so shoppers cannot submit an incomplete or unsupported combination.

## Data safeguards
- Extend the existing public finder data with recorded model year ranges and recorded fitment sizes only.
- Treat the selected year as shopper context; because the current catalogue records fitment at model level rather than year level, the interface will not claim year-specific compatibility.
- Continue reminding shoppers to verify the tyre sidewall or door-frame label before ordering.

## Technical details
- Expand the shared finder types and server response without adding fabricated catalogue records.
- Build a reusable guided finder panel using the existing button, sheet, store, routing, and design tokens.
- Mount it through the shared site header/root layout so all routes receive the same experience.
- Validate selections against returned catalogue data before saving or navigating; no free-form values are sent to catalogue URLs.

## Verification
- Test opening, completing, resetting, and closing the finder on desktop and mobile.
- Confirm dependent choices update correctly and the final action opens the selected size page.
- Confirm the finder is available on several routes and introduces no console or type errors.
