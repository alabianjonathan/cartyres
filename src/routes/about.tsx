import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/about")({
  head: () => companyHead("About us", "Learn how CarTyres.ng helps Nigerian drivers compare replacement tyres by car, size and budget, and understand what our listings mean.", "/about"),
  component: AboutPage,
});

function AboutPage() {
  return <CompanyPage title="About us" intro="CarTyres.ng is an online platform in Nigeria designed to help drivers find and compare replacement tyres for their vehicles.">
    <CompanySection title="A simpler way to find the right tyre">
      <p>Start with your car, the size printed on your current tyre, or your budget. Browse brand-new and Tokunbo listings, compare prices in naira and check what is recorded for your vehicle before deciding.</p>
      <p>Tyre fitment depends on more than a car’s name. The model year, version, wheel size, load rating and speed rating can matter. Use the vehicle guide as a starting point, then confirm the specification against your vehicle manual or door-frame placard.</p>
      <CompanyNext to="/find/vehicle">Find tyres for your car</CompanyNext>
    </CompanySection>
    <CompanySection title="What you see on the site">
      <p>Our catalogue shows listed tyres separately from offers observed at independent retailers. An independent retailer offer is not CarTyres.ng stock and is not available through our cart. Where a size has no tyre listed for purchase here, we say so rather than claim availability.</p>
      <p>Prices displayed as ranges are estimates for the listed size and brand. Exact patterns and the final price must be confirmed before payment. A product image may show a universal tyre when an exact product photograph is unavailable.</p>
    </CompanySection>
    <CompanySection title="Make an informed choice">
      <p>Check the complete tyre size on your sidewall, compare your options and confirm compatibility before fitting. If you are considering a different size, do not rely on a nearby-size suggestion alone; check your vehicle documentation or ask a qualified tyre fitter.</p>
      <CompanyNext to="/tyre-sizes">Browse tyre sizes</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}