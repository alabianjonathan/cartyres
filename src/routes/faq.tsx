import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/faq")({
  head: () => companyHead("Frequently asked questions", "Answers to common questions about tyre sizes, car fitment, brand-new tyres, prices, delivery and independent retailer offers.", "/faq"),
  component: FaqPage,
});

function FaqPage() {
  return <CompanyPage title="Frequently asked questions" intro="Straight answers to the questions drivers ask when comparing tyres in Nigeria.">
    <CompanySection title="How do I know my tyre size?">
      <p>Read the full marking on your current tyre sidewall, for example 205/55 R16. Check the driver-side door placard or vehicle manual too. The numbers describe tyre width, aspect ratio and wheel diameter; load and speed ratings also need to be suitable for your car.</p>
      <CompanyNext to="/tyre-sizes">Find tyres by size</CompanyNext>
    </CompanySection>
    <CompanySection title="Does a car model always use one size?">
      <p>No. Size can change with model year, trim, wheel option and market. A recorded size for a model is a lead to check, not a guarantee for every version. Confirm against your car’s approved specifications before buying.</p>
    </CompanySection>
    <CompanySection title="Do you sell Tokunbo or used tyres?">
      <p>No. CarTyres.ng sells brand-new tyres only. Every listing is a new tyre; confirm the pattern, load and speed rating and manufacture date before you pay.</p>
    </CompanySection>
    <CompanySection title="Is there a minimum order?">
      <p>Yes. Every order carries a minimum of 2 tyres. Tyres are normally replaced in pairs on the same axle, so two keeps your car balanced and gives you the grip the size was chosen for. Your cart will not send an order until it holds at least 2 tyres.</p>
    </CompanySection>
    <CompanySection title="Are the displayed prices final?">
      <p>Some listings show price ranges because the exact pattern or size option can vary. Confirm the final price, quantity and any delivery or fitting charge before paying. Prices seen at other retailers may have changed since they were checked.</p>
    </CompanySection>
    <CompanySection title="Are independent retailer offers available in the CarTyres.ng cart?">
      <p>No. Offers labelled as independent retailer listings are not CarTyres.ng inventory. They are displayed separately for comparison and cannot be ordered through this site’s cart.</p>
    </CompanySection>
    <CompanySection title="What if my size has no listing?">
      <p>Some tyre-size pages have no matching tyre currently listed for purchase here. You may see nearby sizes with listings, but a nearby size is not automatically a safe substitute. Check your vehicle’s manual, door placard or a qualified tyre technician first.</p>
    </CompanySection>
    <CompanySection title="How do delivery and returns work?">
      <p>Availability, delivery destination, charges and any return arrangements should be confirmed for the exact order before payment. Keep your confirmation and inspect the tyres on arrival, especially before fitting.</p>
      <div className="flex flex-wrap gap-x-8 gap-y-2"><CompanyNext to="/shipping-delivery">Shipping & delivery</CompanyNext><CompanyNext to="/returns">Return policy</CompanyNext></div>
    </CompanySection>
  </CompanyPage>;
}