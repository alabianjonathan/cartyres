// Editorial tyre guides. Generation sizes are common factory fitments; they vary
// by trim and market, so every article tells readers to confirm the door placard.
// Prices are NOT stored here — they are read live from the catalogue.

export type Generation = { name: string; years: string; sizes: string[]; note?: string };
export type BlogPost = {
  slug: string;
  make: string; makeSlug: string;
  model: string; modelSlug: string;
  bodyType: "sedan" | "suv";
  image: { url: string; page: string; alt: string };
  intro: string;
  driving: string;
  generations: Generation[];
  faqs: { q: string; a: string }[];
};

export type BrandPick = { slug: string; name: string; lines: string; why: string; bestFor: string; watch: string };

const commons = (file: string) => ({
  url: `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1200`,
  page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
});

export const SEDAN_BRANDS: BrandPick[] = [
  { slug: "michelin", name: "Michelin", lines: "Primacy 4 / Primacy 5, Pilot Sport 4 and 5 on sportier trims",
    why: "Michelin's touring tyres are known for long tread life, low road noise and strong wet braking. Independent European tyre tests regularly place the Primacy range at or near the top for wet grip and wear, which matters on Nigerian roads where rain arrives suddenly and tyres are expected to last several years.",
    bestFor: "Drivers who want the quietest, longest-lasting tyre and plan to keep the car for years.",
    watch: "Highest price of the five. Buy only from a seller who can show a recent DOT date code." },
  { slug: "bridgestone", name: "Bridgestone", lines: "Turanza T005 / T001, Ecopia, Potenza on sport trims",
    why: "Bridgestone supplies original-equipment tyres to Toyota, Lexus and Honda on many models, so the ride feel is close to what the car left the factory with. The Turanza family balances comfort with firm sidewalls that cope well with potholes and speed bumps.",
    bestFor: "Owners who want a factory-like ride and a brand Japanese carmakers already trust.",
    watch: "Some imported stock is older; check the four-digit date code on the sidewall." },
  { slug: "continental", name: "Continental", lines: "UltraContact, PremiumContact 6/7, ComfortContact",
    why: "Continental is a regular winner in wet-braking tests. Its UltraContact and PremiumContact lines give confident grip in heavy rain and good stability at highway speeds on expressways such as Lagos–Ibadan and Abuja–Kaduna.",
    bestFor: "Highway drivers who prioritise wet-road safety.",
    watch: "Softer compounds can wear a little faster in very hot conditions if pressures are run low." },
  { slug: "yokohama", name: "Yokohama", lines: "BluEarth series, Advan on sport trims, Geolandar for SUVs",
    why: "Yokohama offers premium Japanese engineering at a lower price than Michelin or Bridgestone. The BluEarth range has low rolling resistance, which helps fuel economy — useful with today's petrol prices.",
    bestFor: "Value seekers who still want a well-known Japanese brand.",
    watch: "Fewer sizes are usually in stock locally; check availability before you commit." },
  { slug: "dunlop", name: "Dunlop", lines: "SP Sport, Enasave, Grandtrek for SUVs",
    why: "Dunlop has a long history in Nigeria and a reputation for durable, comfortable tyres at a mid-range price. Enasave and SP Sport tyres are common factory fitments on Japanese sedans.",
    bestFor: "Everyday city driving at a sensible mid-range price.",
    watch: "Ride is comfortable but not as quiet as the premium three." },
];

export const SUV_BRANDS: BrandPick[] = [
  { slug: "michelin", name: "Michelin", lines: "Primacy SUV, Latitude Sport 3, Pilot Sport 4 SUV, Defender LTX",
    why: "Michelin's SUV tyres carry heavy vehicles quietly and wear evenly. The Latitude and Primacy SUV lines are popular factory fitments on premium SUVs and hold up well to heat and long distances.",
    bestFor: "Premium SUV owners who want comfort, quietness and long tread life.",
    watch: "The most expensive option; large 20–21 inch sizes cost considerably more." },
  { slug: "bridgestone", name: "Bridgestone", lines: "Dueler H/L, Dueler H/P Sport, Alenza",
    why: "The Dueler range is a long-standing factory choice on Toyota and Lexus SUVs. Strong sidewalls and stable handling make it a good match for mixed city and rough-road use.",
    bestFor: "Toyota and Lexus SUV owners who want a factory-like feel.",
    watch: "Confirm the load index matches your placard — SUVs need the correct load rating." },
  { slug: "continental", name: "Continental", lines: "CrossContact LX, ContiCrossContact, PremiumContact SUV",
    why: "Continental's CrossContact tyres combine excellent wet braking with a comfortable highway ride, and are factory-fitted to several Mercedes-Benz and Hyundai SUVs.",
    bestFor: "Families who do long highway trips and want strong rain performance.",
    watch: "Not designed for heavy off-road use." },
  { slug: "goodyear", name: "Goodyear", lines: "Wrangler, EfficientGrip SUV, Eagle F1 SUV",
    why: "Goodyear offers tough, well-priced SUV tyres. The Wrangler family copes well with unpaved roads and potholes, while EfficientGrip SUV is a quieter road tyre.",
    bestFor: "SUV drivers who regularly leave tarred roads.",
    watch: "All-terrain patterns are noisier on the highway than road-focused tyres." },
  { slug: "yokohama", name: "Yokohama", lines: "Geolandar G055 / H/T, BluEarth XT",
    why: "Yokohama's Geolandar range gives a good mix of comfort, grip and durability at a lower price than the European premium brands.",
    bestFor: "Value-conscious SUV owners.",
    watch: "Check local stock in your exact size first." },
];

export const BLOG_POSTS: BlogPost[] = [
  { slug: "best-tyres-for-toyota-camry", make: "Toyota", makeSlug: "toyota", model: "Camry", modelSlug: "camry", bodyType: "sedan",
    image: { ...commons("2018_Toyota_Camry_(ASV70R)_Ascent_sedan_(2018-08-27)_01.jpg"), alt: "Toyota Camry XV70 sedan" },
    intro: "The Toyota Camry is one of the most common cars on Nigerian roads — from the 'Big Daddy' and 'Muscle' generations to the newer XV70. Because there are so many generations and trims, choosing the right tyre starts with the right size.",
    driving: "Camry owners in Nigeria mostly do a mix of city traffic, expressway runs and poorly maintained roads. A comfortable touring tyre with strong sidewalls suits the car best; very low-profile sport tyres are more likely to suffer pothole damage.",
    generations: [
      { name: "XV30 ('Big Daddy')", years: "2002–2006", sizes: ["205/65 R15", "215/60 R16"] },
      { name: "XV40 ('Muscle')", years: "2007–2011", sizes: ["215/60 R16", "215/55 R17"] },
      { name: "XV50 ('Spider')", years: "2012–2017", sizes: ["205/65 R16", "215/55 R17", "225/45 R18"] },
      { name: "XV70", years: "2018–2024", sizes: ["205/65 R16", "215/55 R17", "235/45 R18", "235/40 R19"], note: "19-inch on XSE/sport trims." },
      { name: "XV80", years: "2025–present", sizes: ["205/65 R16", "235/45 R18", "235/40 R19"] },
    ],
    faqs: [
      { q: "What is the most common tyre size for a Toyota Camry in Nigeria?", a: "215/60 R16 and 215/55 R17 are the most common, covering most XV30, XV40 and XV50 Camrys. Newer XV70 models often use 235/45 R18." },
      { q: "Can I put 17-inch tyres on a 16-inch Camry?", a: "Only with matching 17-inch rims, and only in a size the car's manual approves. Never mix rim sizes on one axle." },
    ] },
  { slug: "best-tyres-for-toyota-corolla", make: "Toyota", makeSlug: "toyota", model: "Corolla", modelSlug: "corolla", bodyType: "sedan",
    image: { ...commons("Toyota_Corolla_Hybrid_(E210)_IMG_4338.jpg"), alt: "Toyota Corolla E210 sedan" },
    intro: "The Toyota Corolla is prized in Nigeria for reliability, fuel economy and cheap parts. Its tyres are smaller and more affordable than most, but choosing the wrong brand still costs you comfort, grip and money over time.",
    driving: "Corollas are often used for daily commuting, ride-hailing and long inter-state trips. Tyres with good tread life and low rolling resistance save the most money over the car's life.",
    generations: [
      { name: "E120/E130", years: "2003–2008", sizes: ["185/65 R14", "195/65 R15"] },
      { name: "E140/E150", years: "2009–2013", sizes: ["195/65 R15", "205/55 R16"] },
      { name: "E170", years: "2014–2019", sizes: ["195/65 R15", "205/55 R16", "215/45 R17"] },
      { name: "E210", years: "2019–present", sizes: ["195/65 R15", "205/55 R16", "225/40 R18"] },
    ],
    faqs: [
      { q: "What size tyre does a 2010 Toyota Corolla use?", a: "Most 2009–2013 Corollas use 195/65 R15; higher trims use 205/55 R16. Check the sticker inside the driver's door." },
      { q: "Are budget tyres OK for a Corolla?", a: "Budget tyres fit and work, but premium tyres usually last longer and brake better in the wet, which often makes them cheaper per kilometre." },
    ] },
  { slug: "best-tyres-for-honda-accord", make: "Honda", makeSlug: "honda", model: "Accord", modelSlug: "accord", bodyType: "sedan",
    image: { ...commons("2023_Honda_Accord_LX,_front_left,_07-13-2023.jpg"), alt: "2023 Honda Accord LX" },
    intro: "From the 'Baby Boy' to the 'Evil Spirit' and the latest generations, the Honda Accord is a favourite in Nigeria for its sharp handling and comfort. Its tyres need to match that balance of sport and comfort.",
    driving: "Accord owners tend to value handling. A touring tyre with responsive steering — rather than the cheapest option — keeps the car feeling the way Honda designed it.",
    generations: [
      { name: "7th gen ('Baby Boy')", years: "2003–2007", sizes: ["205/65 R15", "215/60 R16", "215/50 R17"] },
      { name: "8th gen ('Evil Spirit')", years: "2008–2012", sizes: ["215/60 R16", "225/50 R17", "235/45 R18"] },
      { name: "9th gen", years: "2013–2017", sizes: ["205/65 R16", "215/55 R17", "235/45 R18", "235/40 R19"] },
      { name: "10th gen", years: "2018–2022", sizes: ["225/50 R17", "235/45 R18", "235/40 R19"] },
      { name: "11th gen", years: "2023–present", sizes: ["225/50 R17", "235/40 R19"] },
    ],
    faqs: [
      { q: "What tyre size fits a Honda Accord 2008 (Evil Spirit)?", a: "Most use 215/60 R16 or 225/50 R17; V6 and sport trims may use 235/45 R18." },
      { q: "Which brand does Honda fit from the factory?", a: "Honda has fitted Michelin, Bridgestone, Continental and others depending on year and market — all five brands in this guide are good matches." },
    ] },
  { slug: "best-tyres-for-lexus-es", make: "Lexus", makeSlug: "lexus", model: "ES", modelSlug: "es", bodyType: "sedan",
    image: { ...commons("Lexus_ES_350_(GSZ10)_IMG_4332.jpg"), alt: "Lexus ES 350 sedan" },
    intro: "The Lexus ES (ES 330, ES 350 and ES 300h) is built for quiet luxury. The wrong tyre can undo that in a single drive, so comfort and low noise should come first when choosing replacements.",
    driving: "ES owners usually want a calm, silent cabin. Premium touring tyres with noise-reducing tread patterns make the biggest difference.",
    generations: [
      { name: "XV30 (ES 330)", years: "2002–2006", sizes: ["215/60 R16"] },
      { name: "XV40 (ES 350)", years: "2007–2012", sizes: ["215/55 R17"] },
      { name: "XV60", years: "2013–2018", sizes: ["215/55 R17"] },
      { name: "XV70", years: "2019–2025", sizes: ["215/55 R17", "235/45 R18", "235/40 R19"], note: "19-inch on F Sport." },
    ],
    faqs: [
      { q: "What is the tyre size for a Lexus ES 350?", a: "Most ES 350s from 2007–2018 use 215/55 R17. Newer models can use 235/45 R18 or 235/40 R19." },
      { q: "Which is the quietest tyre for a Lexus ES?", a: "Michelin Primacy and Bridgestone Turanza are generally the quietest touring choices." },
    ] },
  { slug: "best-tyres-for-hyundai-sonata", make: "Hyundai", makeSlug: "hyundai", model: "Sonata", modelSlug: "sonata", bodyType: "sedan",
    image: { ...commons("2024_Hyundai_Sonata_SEL,_front_right.jpg"), alt: "2024 Hyundai Sonata" },
    intro: "The Hyundai Sonata offers a lot of car for the money, and many Nigerian owners want tyres that match that value without sacrificing safety.",
    driving: "Sonatas are popular as family cars and ride-hailing vehicles. Durable, fuel-efficient touring tyres suit them best.",
    generations: [
      { name: "NF", years: "2005–2010", sizes: ["205/60 R16", "215/55 R17"] },
      { name: "YF", years: "2011–2014", sizes: ["205/65 R16", "215/55 R17", "225/45 R18"] },
      { name: "LF", years: "2015–2019", sizes: ["205/65 R16", "215/55 R17", "235/45 R18"] },
      { name: "DN8", years: "2020–present", sizes: ["205/65 R16", "235/45 R18", "245/40 R19"] },
    ],
    faqs: [
      { q: "What tyre size does a 2012 Hyundai Sonata use?", a: "Most 2011–2014 Sonatas use 205/65 R16 or 215/55 R17; some trims use 225/45 R18." },
      { q: "Is Michelin worth it on a Sonata?", a: "If you keep the car for years, yes — longer tread life usually offsets the higher price." },
    ] },
  { slug: "best-tyres-for-lexus-rx-350", make: "Lexus", makeSlug: "lexus", model: "RX 350", modelSlug: "rx", bodyType: "suv",
    image: { ...commons("Lexus_RX_500h_F_SPORT+_(V)_–_f_14072024.jpg"), alt: "Lexus RX fifth generation" },
    intro: "The Lexus RX 350 is one of Nigeria's most popular luxury SUVs. It is heavy, powerful and refined, so it needs tyres with the right load rating that also keep the cabin quiet.",
    driving: "RX owners split time between city traffic and long highway trips. Premium SUV touring tyres give the best mix of comfort, quietness and safety.",
    generations: [
      { name: "XU30", years: "2004–2009", sizes: ["225/65 R17", "235/55 R18"] },
      { name: "AL10", years: "2010–2015", sizes: ["235/60 R18", "235/55 R19"] },
      { name: "AL20", years: "2016–2022", sizes: ["235/65 R18", "235/55 R20"] },
      { name: "ALA10", years: "2023–present", sizes: ["235/60 R21"], note: "Some trims use other 21-inch sizes." },
    ],
    faqs: [
      { q: "What is the tyre size of a 2010 Lexus RX 350?", a: "Most 2010–2015 RX 350s use 235/60 R18; higher trims use 235/55 R19." },
      { q: "Do I need SUV-specific tyres on an RX 350?", a: "Yes. Use tyres with a load index at least equal to the one on your door placard." },
    ] },
  { slug: "best-tyres-for-toyota-highlander", make: "Toyota", makeSlug: "toyota", model: "Highlander", modelSlug: "highlander", bodyType: "suv",
    image: { ...commons("Toyota_Highlander_Hybrid_(XU70)_1X7A6356.jpg"), alt: "Toyota Highlander XU70" },
    intro: "The Toyota Highlander is a seven-seat family SUV that often carries a full load. Its tyres have to handle weight, heat and long distances without wearing out quickly.",
    driving: "A fully loaded Highlander puts real stress on tyres. Load rating, correct pressure and a durable SUV touring tyre matter more than looks.",
    generations: [
      { name: "XU20", years: "2001–2007", sizes: ["225/70 R16", "225/65 R17"] },
      { name: "XU40", years: "2008–2013", sizes: ["245/65 R17", "245/55 R19"] },
      { name: "XU50", years: "2014–2019", sizes: ["245/65 R17", "245/60 R18", "245/55 R19"] },
      { name: "XU70", years: "2020–present", sizes: ["235/65 R18", "235/55 R20"] },
    ],
    faqs: [
      { q: "What tyre size fits a 2010 Toyota Highlander?", a: "Most use 245/65 R17; Limited trims use 245/55 R19." },
      { q: "How often should Highlander tyres be replaced?", a: "Replace at 3 mm tread depth for safety in rain, or after about 5–6 years regardless of tread." },
    ] },
  { slug: "best-tyres-for-toyota-rav4", make: "Toyota", makeSlug: "toyota", model: "RAV4", modelSlug: "rav4", bodyType: "suv",
    image: { ...commons("2024_Toyota_RAV4_Prime_XSE_Premium_in_Silver_Sky_with_Midnight_Black_roof,_front_left.jpg"), alt: "2024 Toyota RAV4" },
    intro: "The Toyota RAV4 is a compact SUV that's easy to drive in the city yet capable on rough roads. Its tyres should be comfortable on tarmac but tough enough for broken roads.",
    driving: "RAV4 owners often deal with potholes, flooded streets and unpaved roads. SUV touring or light all-terrain tyres with strong sidewalls are a smart choice.",
    generations: [
      { name: "XA30", years: "2006–2012", sizes: ["225/65 R17", "235/55 R18"] },
      { name: "XA40", years: "2013–2018", sizes: ["225/65 R17", "235/55 R18"] },
      { name: "XA50", years: "2019–present", sizes: ["225/65 R17", "225/60 R18", "235/55 R19"] },
    ],
    faqs: [
      { q: "What is the most common RAV4 tyre size in Nigeria?", a: "225/65 R17 fits most RAV4s from 2006 to date on base trims." },
      { q: "Should I buy all-terrain tyres for my RAV4?", a: "Only if you drive off tarred roads often; road tyres are quieter and more fuel efficient." },
    ] },
  { slug: "best-tyres-for-mercedes-benz-gle", make: "Mercedes-Benz", makeSlug: "mercedes-benz", model: "GLE", modelSlug: "gle", bodyType: "suv",
    image: { ...commons("Mercedes-Benz_GLE_350_d_4MATIC_AMG_Line_(V_167)_–_f_18042021.jpg"), alt: "Mercedes-Benz GLE V167" },
    intro: "The Mercedes-Benz GLE (formerly the ML) is a heavy, fast luxury SUV with large wheels. It needs high-speed-rated, high-load tyres — this is not a car for budget rubber.",
    driving: "GLEs are powerful and heavy, so speed rating and load index are critical. Many come with run-flat or 'MO' (Mercedes Original) marked tyres; matching them keeps handling as designed.",
    generations: [
      { name: "W166 (ML / GLE)", years: "2012–2019", sizes: ["255/55 R18", "255/50 R19", "275/45 R20"] },
      { name: "V167", years: "2019–present", sizes: ["255/50 R19", "275/50 R20", "275/45 R21"], note: "Some AMG Line models use staggered front/rear sizes." },
    ],
    faqs: [
      { q: "Can I use non-run-flat tyres on a GLE?", a: "Yes, if your car came with standard tyres, or if you carry a spare or repair kit. Ask a fitter before switching." },
      { q: "What does 'MO' mean on a tyre?", a: "It marks a tyre developed with and approved by Mercedes-Benz for its vehicles." },
    ] },
  { slug: "best-tyres-for-hyundai-santa-fe", make: "Hyundai", makeSlug: "hyundai", model: "Santa Fe", modelSlug: "santa-fe", bodyType: "suv",
    image: { ...commons("2024_Hyundai_Santa_Fe_Luxury_AWD_in_Hampton_Grey,_front_left,_2024-06-30.jpg"), alt: "2024 Hyundai Santa Fe" },
    intro: "The Hyundai Santa Fe is a spacious, good-value family SUV. Choosing the right tyre keeps it comfortable and safe while controlling running costs.",
    driving: "Santa Fe owners often carry families on long journeys. A durable SUV touring tyre with good wet grip suits it best.",
    generations: [
      { name: "CM", years: "2007–2012", sizes: ["235/70 R16", "235/60 R18"] },
      { name: "DM", years: "2013–2018", sizes: ["235/65 R17", "235/60 R18", "235/55 R19"] },
      { name: "TM", years: "2019–2023", sizes: ["235/65 R17", "235/60 R18", "235/55 R19"] },
      { name: "MX5", years: "2024–present", sizes: ["245/60 R18", "255/45 R20"] },
    ],
    faqs: [
      { q: "What tyre size fits a 2015 Hyundai Santa Fe?", a: "Most use 235/65 R17 or 235/60 R18; top trims use 235/55 R19." },
      { q: "What is the best budget tyre for a Santa Fe?", a: "If budget is tight, choose a reputable budget brand in the correct load rating, but premium tyres usually last longer." },
    ] },
];

export const getBlogPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
export const brandsFor = (post: BlogPost) => (post.bodyType === "suv" ? SUV_BRANDS : SEDAN_BRANDS);
export const sizeSlug = (display: string) => display.toLowerCase().replace(/\s+/g, "").replace(/\//g, "-").replace(/r(\d+)$/, "-r$1");
