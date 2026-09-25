import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/returns")({
  head: () => companyHead("Return policy", "Guidance on checking tyre orders, reporting incorrect or damaged deliveries, and confirming return terms before payment.", "/returns"),
  component: ReturnsPage,
});

function ReturnsPage() {
  return <CompanyPage title="Return policy" intro="Please confirm the return conditions for your exact order before payment, and inspect tyres before fitting.">
    <CompanySection title="Before you buy">
      <p>Confirm the brand, full size, condition (brand-new or Tokunbo), quantity and final price in writing. Ask the seller to state the return or exchange window, eligibility, who pays for return transport and how a refund would be issued. We do not publish a universal deadline or refund promise that has not been confirmed for all orders.</p>
    </CompanySection>
    <CompanySection title="If the delivery is incorrect or damaged">
      <p>Keep the order confirmation and take photographs of the tyres, sidewall markings, packaging and any visible issue. Report the discrepancy through the contact method on your order confirmation as soon as possible, ideally before fitting or using the tyres. Do not use a damaged tyre.</p>
    </CompanySection>
    <CompanySection title="If you ordered the wrong size">
      <p>A tyre that has been fitted or used may be treated differently from an unused tyre. Ask about the exact exchange conditions before fitting; do not assume a nearby size will fit. Your rights under applicable Nigerian consumer law are not reduced by this guidance.</p>
    </CompanySection>
    <CompanySection title="Independent retailer offers">
      <p>Offers identified as being from other retailers are not CarTyres.ng orders. Any purchase from an independent seller is subject to that seller’s own fulfilment and return arrangements.</p>
      <CompanyNext to="/contact">Find help with an order</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}