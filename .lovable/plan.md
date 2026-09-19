# Make-first vehicle directory

## What will change
- Replace the current mixed model list on **Shop tyres by car** with one card per car make.
- Put Toyota, Lexus, Mercedes-Benz, Honda, and Hyundai first, followed by the remaining makes.
- Show each make’s model count and verified-size coverage without listing individual models on this page.
- Add a dedicated make page such as **Toyota Tyres**, with breadcrumb, make summary, guided finder, and all Toyota models.
- Keep pagination and search on the main make directory; add model search and pagination within each make page.
- Keep verified tyre sizes visible only where they exist in the database. Models without verified data remain clearly marked for sidewall checking.

## Page flow
```text
Shop tyres by car
  → Toyota Tyres
    → Toyota Camry
      → recorded sizes and matching tyres
```

## Technical details
- Add a `/vehicles/$make` route and a server function that validates and loads a single make with its models.
- Update the main vehicle directory grouping, filters, counts, links, and pagination to operate on makes rather than models.
- Preserve existing model detail URLs and the site-wide guided finder.
- Add unique social and search metadata for the new make pages.
- Validate the full flow at desktop and mobile sizes with no console errors.
