import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/contact")({
  head: () => companyHead("Contact us", "Find the right CarTyres.ng help for tyre sizes, product questions and orders in Nigeria.", "/contact"),
  component: ContactPage,
});

function ContactPage() {
  return <CompanyPage title="Contact us" intro="Need help choosing a replacement tyre or checking a listing? Start with the information available on the site.">
    <CompanySection title="Choosing a tyre">
      <p>Have your vehicle make, model, year and current tyre size ready. The assistant can help narrow down options from the CarTyres.ng catalogue; its suggestions should still be checked against your vehicle’s approved specification.</p>
      <CompanyNext to="/assistant">Ask the tyre assistant</CompanyNext>
    </CompanySection>
    <CompanySection title="Checking fitment">
      <p>If you already have a tyre in mind, use the fitment checker to compare its recorded size with the sizes we hold for your car. An unknown result is not a confirmation that it fits.</p>
      <CompanyNext to="/fitment">Check tyre fitment</CompanyNext>
    </CompanySection>
    <CompanySection title="Orders, deliveries and returns">
      <p>Before you pay, ask for confirmation of the exact tyre, quantity, total price, delivery destination and any fitting arrangements. For an existing order or a return, use the contact details provided in your order confirmation. No public support phone number, email address or office address has been verified for this page, so we do not display one here.</p>
      <p>If your order confirmation does not contain a working contact method, do not make another payment until you can reach the seller through a verified channel.</p>
      <CompanyNext to="/faq">Read common questions</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}