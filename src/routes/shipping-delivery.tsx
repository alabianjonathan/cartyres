import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/shipping-delivery")({
  head: () => companyHead("Shipping & delivery", "What to confirm about tyre delivery in Nigeria before ordering: availability, address, cost, timing and inspection on arrival.", "/shipping-delivery"),
  component: ShippingPage,
});

function ShippingPage() {
  return <CompanyPage title="Shipping & delivery" intro="Delivery details depend on the exact tyres and destination. Confirm the complete arrangement before making a payment.">
    <CompanySection title="Before placing an order">
      <p>Confirm the exact brand, size, condition, quantity and availability of the tyres you want. Each order carries a minimum of 2 tyres. Share a complete delivery address and ask for the final total, including delivery and any fitting charge. A tyre listed on the site is not a promise that it remains available at the moment you order.</p>
    </CompanySection>
    <CompanySection title="Delivery areas and timing">
      <p>Orders may be requested across Nigeria, but a destination, delivery fee, dispatch date or arrival date is not guaranteed by a listing. Ask for the available delivery option and an estimated timeline for your address before you confirm the order. Delays may occur; keep the agreed details in your order record.</p>
    </CompanySection>
    <CompanySection title="On arrival">
      <p>Check the number of tyres, sidewall size, brand, condition and any visible damage against your order before fitting. If anything is wrong, record it promptly with clear photographs and contact the seller using the details in your order confirmation. Do not fit a tyre whose specification or condition you are unsure about.</p>
      <CompanyNext to="/returns">Read the return guidance</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}