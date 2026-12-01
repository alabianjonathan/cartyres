import { createFileRoute } from "@tanstack/react-router";
import { CompanyNext, CompanyPage, CompanySection, companyHead } from "@/components/company-page";

export const Route = createFileRoute("/about")({
  head: () => companyHead("About us", "CarTyres.ng, a Carfanzy Accessories brand in Ikeja, Lagos, helps Nigerian drivers find brand-new tyres that fit, at fair naira prices, with no guesswork.", "/about"),
  component: AboutPage,
});

function AboutPage() {
  return <CompanyPage title="About CarTyres.ng" intro="The right tyres for your car, at a fair price, with no guesswork.">
    <CompanySection title="Why we started">
      <p>Buying tyres in Nigeria shouldn't feel like a gamble. Too many drivers end up with the wrong size or an inflated price. Some are sold tyres that are older than they look. We started CarTyres.ng to change that.</p>
      <p>CarTyres.ng is an online tyre shop and comparison platform from Carfanzy Accessories, a trusted name in car accessories and seat-cover installation in Lagos. We bring the same care we give every car in our workshop to helping you choose the tyres your car needs.</p>
    </CompanySection>
    <CompanySection title="What we do">
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Find tyres that fit your car.</strong> Search by your car's make and model, your tyre size, the brand you prefer or your budget. Our vehicle guide and fitment checker show you the options that suit your car.</li>
        <li><strong>Compare prices in naira.</strong> See brand-new tyre prices side by side so you know what's fair before you spend.</li>
        <li><strong>Get answers fast.</strong> Not sure what "205/55 R16" means? Ask our tyre assistant or read our simple tyre guides.</li>
        <li><strong>Buy with confidence.</strong> We confirm the final price and tread pattern with you before you pay. No surprises.</li>
      </ul>
      <CompanyNext to="/find/vehicle">Find tyres for your car</CompanyNext>
    </CompanySection>
    <CompanySection title="How we keep it honest">
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Clear listings.</strong> Our own stock is clearly marked. Offers from independent retailers are shown separately so you always know who you're buying from.</li>
        <li><strong>Real prices.</strong> Where we show a price range, it's an estimate. We confirm the exact price with you before payment.</li>
        <li><strong>Safety first.</strong> Always check the tyre size against your owner's manual or the sticker inside the driver's door frame. Have your tyres fitted by a qualified tyre fitter.</li>
      </ul>
    </CompanySection>
    <CompanySection title="Why drivers choose us">
      <p>We're a real business with a real address, not just a website. You can call us, chat with us on WhatsApp or walk into our shop in Ikeja. When you buy from CarTyres.ng, you're buying from people who work on cars every day.</p>
    </CompanySection>
    <CompanySection title="Visit or reach us">
      <p>📍 98 Awolowo Way, Ikeja, Lagos (opposite MAN House, next to SLOT HQ)</p>
      <p>📞 Call / WhatsApp: <a className="font-semibold text-primary underline" href="tel:+2348167386753">0816 738 6753</a></p>
      <p>🕘 Open: Monday to Saturday, 9am to 6pm. Closed Sundays.</p>
      <p className="font-semibold">Safe tyres, fair prices, happy driving.<br />CarTyres.ng, a Carfanzy Accessories brand.</p>
      <CompanyNext to="/contact">Contact us</CompanyNext>
    </CompanySection>
  </CompanyPage>;
}
