import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/privacy")({
  head: () => companyHead("Privacy policy", "Understand the shopping information CarTyres.ng uses, what stays on your device and what to consider before sharing order details.", "/privacy"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <CompanyPage title="Privacy policy" intro="This page explains how information may be used when you browse CarTyres.ng. Only share the details needed to get help or complete an order.">
    <CompanySection title="Information you provide">
      <p>When searching, you may enter a vehicle make, model and year, tyre size, budget or a question for the tyre assistant. If you proceed with an order, you may also share contact and delivery details directly through the ordering channel. Avoid entering payment card numbers, passwords or other sensitive information into the assistant.</p>
    </CompanySection>
    <CompanySection title="Information saved on your device">
      <p>The site stores your selected vehicle and cart in your browser’s local storage so your choices remain available on a return visit. You can remove individual items from your cart or clear this site’s stored data in your browser settings. Clearing it may reset your saved vehicle and cart.</p>
    </CompanySection>
    <CompanySection title="Site operations and external services">
      <p>Normal operation can involve technical information such as requests and error logs used to load pages and diagnose failures. Search or assistant features may process the question you submit to return an answer. The site also loads a web font from Google; your browser may connect to that service when rendering the pages.</p>
      <p>Do not assume a retailer offer shown for comparison is a purchase from CarTyres.ng. If you separately contact an independent seller, check that seller’s own privacy practices.</p>
    </CompanySection>
    <CompanySection title="Questions and requests">
      <p>For a request about information connected to an order, use the contact channel recorded in your order confirmation and include only the details needed to identify the order. We do not publish an unverified data-protection email address or make an unsupported claim about a fixed retention period.</p>
      <CompanyNext to="/contact">Contact guidance</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}