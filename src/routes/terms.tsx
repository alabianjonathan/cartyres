import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/terms")({
  head: () => companyHead("Terms of service", "How to use CarTyres.ng listings, vehicle fitment guidance, independent retailer information and order requests.", "/terms"),
  component: TermsPage,
});

function TermsPage() {
  return <CompanyPage title="Terms of service" intro="These terms explain the information and shopping tools on CarTyres.ng. Please review the details of a specific order before paying.">
    <CompanySection title="Using the site">
      <p>CarTyres.ng helps visitors browse and compare tyre listings by size, brand, vehicle and budget. Use the site lawfully and do not attempt to disrupt its services or misuse its content. Listings and guidance may change as availability and information change.</p>
    </CompanySection>
    <CompanySection title="Fitment and safety">
      <p>Vehicle matches are based on recorded data, which may not cover every year, trim, wheel option or market. Check the complete tyre specification, including load and speed ratings, against your vehicle documentation or with a qualified fitter. We do not guarantee fitment solely because a tyre appears in a search result.</p>
    </CompanySection>
    <CompanySection title="Listings, prices and orders">
      <p>A displayed price or availability is information for comparison, not a completed purchase or reservation. Confirm the exact product, condition, quantity, total price, delivery and any fitting arrangements before payment. Orders carry a minimum of 2 tyres. Some products use a universal tyre image where an exact product image is unavailable.</p>
    </CompanySection>
    <CompanySection title="Independent sellers">
      <p>Listings labelled as independent retailer offers are not CarTyres.ng stock. They cannot be bought through our cart. Their prices and availability were observed when checked and may have changed; any separate purchase is governed by that seller’s terms.</p>
    </CompanySection>
    <CompanySection title="Your rights">
      <p>Information on this site does not replace professional tyre advice, and nothing here is intended to exclude rights you have under applicable Nigerian law. For questions about a particular order, use the details supplied with its confirmation.</p>
      <CompanyNext to="/privacy">Read our privacy information</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}