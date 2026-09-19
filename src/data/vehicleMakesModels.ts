/**
 * CarTyres.ng — Make/Model Directory (2026)
 * ------------------------------------------------------------------
 * Purpose: reference data for tyre-fitment lookup UI (make -> models).
 * Scope: passenger cars, SUVs/crossovers, and passenger pickups commonly
 * seen or sold new in Nigeria/West Africa, plus broad Chinese-brand
 * coverage per user request. Commercial-only truck/bus brands are
 * excluded unless they also sell passenger vehicles (e.g. Foton, JAC,
 * Isuzu light trucks are noted but focus stays on passenger lines).
 *
 * NOTE ON ACCURACY: Tyre sizes are NOT included here — this file only
 * lists make/model names, common aliases, and flags for
 * discontinued-but-still-common-in-Nigeria models. Always verify exact
 * tyre size against the vehicle's door-jamb placard or manufacturer
 * spec sheet before fitment.
 *
 * KEY SOURCES (Chinese-brand coverage, accessed 2026):
 * - GAC International official model list (gacjordan.com/en/models) —
 *   GS3, GS8, Empow, Emkoo, Emzoom, M8, Aion Y.
 * - GAC Motor Malaysia (gacmotor.com.my) — GS3 Emzoom, Emkoo, M8 PHEV.
 * - Wikipedia "List of Chery vehicles" (en.wikipedia.org/wiki/List_of_Chery_vehicles)
 *   — Chery/Arrizo/Tiggo/Omoda/Jaecoo/Jetour/Fulwin family tree.
 * - Paultan.org (2025-04-28) "Chery announces new small car line-up" —
 *   Omoda C1/C2/C3, Jaecoo J3/J5/J7/J8, Chery T1/T2/T3, Lepas L1/L2/L3.
 * - Sytner Chery UK range page (sytner.co.uk/chery/range) — Tiggo 4/7/8/9 Pro.
 * - RichingAuto Changan export guide (richingauto.com) — CS55, CS75 Plus,
 *   UNI-K as core Africa/Middle-East export SUVs.
 * - Changan/Jameel Motors South Africa launch releases (Oct 2025,
 *   capetimes.co.za; mid-east.info) — Alsvin, CS75 Pro, Hunter, Hunter K50,
 *   Deepal S05/S07, UNI-S confirmed for MEA/SA rollout.
 * - ChineseCars.ng brand directory (chinesecars.ng/brands) — Nigeria-market
 *   top-model lists for GAC, BYD, Changan, Geely, Chery, Haval, Jetour, MG,
 *   Foton, JAC, Dongfeng, Maxus, JMC, Wuling, Hongqi, ZNA.
 * - WheelZAR "Top 7 Chinese Car Brands in Nigeria (2025)" (wheelzar.com) —
 *   confirms GAC, Changan, BYD, Geely, Haval, GWM, JAC as visible Nigerian brands.
 * - BusinessDay NG (Sept 2025) "Chinese brands overtake others in Nigeria's
 *   new car market" — confirms Changan, Haval, GAC, Geely, Chery, Jetour
 *   growth in Nigerian new-car segment, incl. fleet/bank purchases.
 *
 * For non-Chinese legacy brands (Toyota, Honda, Nissan, Hyundai, Kia,
 * Mercedes-Benz, Ford, etc.) model names reflect long-standing
 * manufacturer global/regional line-ups and well-documented Nigerian
 * used-import ("Tokunbo") market staples; cross-check locally as
 * naming varies by model year/market (US vs. EU vs. GCC specs).
 */

export interface ModelEntry {
  name: string;
  aliases?: string[];
  /** Flag: no longer in production but still very common on Nigerian roads */
  legacyCommonInNG?: boolean;
  note?: string;
}

export interface MakeEntry {
  note?: string;
  make: string;
  aliases?: string[];
  origin: string;
  /** true if brand is Chinese-owned/headquartered (incl. British MG under SAIC) */
  chinese?: boolean;
  models: ModelEntry[];
}

export const VEHICLE_DIRECTORY: MakeEntry[] = [
  // ---------------- JAPANESE ----------------
  { make: "Toyota", origin: "Japan", models: [
    { name: "Corolla" }, { name: "Corolla Cross" }, { name: "Camry" }, { name: "Avalon", legacyCommonInNG: true },
    { name: "Yaris" }, { name: "Yaris Cross" }, { name: "Vios" }, { name: "Prius" }, { name: "Prius Prime" },
    { name: "RAV4" }, { name: "Highlander" }, { name: "4Runner" }, { name: "Sequoia" }, { name: "Land Cruiser" },
    { name: "Land Cruiser Prado" }, { name: "FJ Cruiser", legacyCommonInNG: true }, { name: "Fortuner" },
    { name: "Hilux" }, { name: "Tacoma" }, { name: "Tundra" }, { name: "Sienna" }, { name: "Innova" },
    { name: "Avanza" }, { name: "Rush" }, { name: "C-HR" }, { name: "Venza" }, { name: "Crown" }, { name: "Crown Sport" },
    { name: "Matrix", legacyCommonInNG: true }, { name: "Sienta" }, { name: "Hiace" }, { name: "Coaster" },
    { name: "GR86" }, { name: "GR Supra" }, { name: "Camry Solara", legacyCommonInNG: true },
    { name: "Corolla Altis" }, { name: "Alphard" }, { name: "Voxy", legacyCommonInNG: true },
  ]},
  { make: "Honda", origin: "Japan", models: [
    { name: "Civic" }, { name: "Accord" }, { name: "City" }, { name: "Jazz", aliases: ["Fit"] },
    { name: "CR-V" }, { name: "HR-V", aliases: ["Vezel"] }, { name: "Pilot" }, { name: "Passport" },
    { name: "Ridgeline" }, { name: "Odyssey" }, { name: "BR-V" }, { name: "WR-V" }, { name: "Element", legacyCommonInNG: true },
    { name: "Crosstour", legacyCommonInNG: true }, { name: "Insight" },
  ]},
  { make: "Nissan", origin: "Japan", models: [
    { name: "Sentra" }, { name: "Altima" }, { name: "Maxima" }, { name: "Versa" }, { name: "Sunny" },
    { name: "Micra" }, { name: "Note" }, { name: "Almera" }, { name: "Sylphy" }, { name: "Rogue", aliases: ["X-Trail"] },
    { name: "X-Trail" }, { name: "Murano" }, { name: "Pathfinder" }, { name: "Armada", aliases: ["Patrol"] },
    { name: "Patrol" }, { name: "Kicks" }, { name: "Juke" }, { name: "Qashqai" }, { name: "Navara", aliases: ["Frontier"] },
    { name: "Frontier" }, { name: "Titan" }, { name: "GT-R" }, { name: "370Z" }, { name: "Leaf" }, { name: "NV200" },
    { name: "Terra" }, { name: "Ariya" }, { name: "Xterra", legacyCommonInNG: true }, { name: "Primera", legacyCommonInNG: true },
  ]},
  { make: "Mazda", origin: "Japan", models: [
    { name: "Mazda2" }, { name: "Mazda3" }, { name: "Mazda6" }, { name: "CX-3" }, { name: "CX-30" },
    { name: "CX-5" }, { name: "CX-9" }, { name: "CX-50" }, { name: "CX-60" }, { name: "CX-90" },
    { name: "BT-50" }, { name: "MX-5 Miata" }, { name: "Tribute", legacyCommonInNG: true }, { name: "626", legacyCommonInNG: true },
  ]},
  { make: "Mitsubishi", origin: "Japan", models: [
    { name: "Lancer", legacyCommonInNG: true }, { name: "Mirage" }, { name: "Attrage" }, { name: "ASX" },
    { name: "Eclipse Cross" }, { name: "Outlander" }, { name: "Outlander Sport" }, { name: "Pajero" },
    { name: "Pajero Sport" }, { name: "Montero", aliases: ["Pajero"] }, { name: "L200", aliases: ["Triton", "Strada"] },
    { name: "Xpander" }, { name: "Space Star", aliases: ["Mirage"] }, { name: "Galant", legacyCommonInNG: true },
  ]},
  { make: "Suzuki", origin: "Japan", models: [
    { name: "Swift" }, { name: "Baleno" }, { name: "Dzire" }, { name: "Ciaz" }, { name: "Ertiga" },
    { name: "Vitara" }, { name: "Grand Vitara" }, { name: "S-Presso" }, { name: "Celerio" }, { name: "Jimny" },
    { name: "XL7" }, { name: "Alto" }, { name: "APV" },
  ]},
  { make: "Subaru", origin: "Japan", models: [
    { name: "Impreza" }, { name: "Legacy" }, { name: "Outback" }, { name: "Forester" }, { name: "XV", aliases: ["Crosstrek"] },
    { name: "Crosstrek" }, { name: "Ascent" }, { name: "WRX" }, { name: "BRZ" },
  ]},
  { make: "Lexus", origin: "Japan", models: [
    { name: "ES" }, { name: "IS" }, { name: "LS" }, { name: "RX" }, { name: "NX" }, { name: "GX" },
    { name: "LX" }, { name: "UX" }, { name: "RC" }, { name: "LC" }, { name: "TX" },
  ]},
  { make: "Isuzu", origin: "Japan", models: [
    { name: "D-Max" }, { name: "MU-X" }, { name: "Trooper", legacyCommonInNG: true }, { name: "Rodeo", legacyCommonInNG: true },
  ]},
  { make: "Daihatsu", origin: "Japan", models: [
    { name: "Terios" }, { name: "Sirion" }, { name: "Ayla" }, { name: "Xenia" }, { name: "Gran Max" },
  ]},

  // ---------------- KOREAN ----------------
  { make: "Hyundai", origin: "South Korea", models: [
    { name: "Accent" }, { name: "Elantra" }, { name: "Avante", aliases: ["Elantra"] }, { name: "Sonata" },
    { name: "Azera", legacyCommonInNG: true }, { name: "Verna" }, { name: "i10" }, { name: "i20" }, { name: "i30" },
    { name: "Venue" }, { name: "Creta" }, { name: "Kona" }, { name: "Tucson" }, { name: "Santa Fe" },
    { name: "Palisade" }, { name: "Grand Santa Fe", legacyCommonInNG: true }, { name: "Staria" }, { name: "H-1" },
    { name: "Ioniq 5" }, { name: "Ioniq 6" }, { name: "Veloster", legacyCommonInNG: true }, { name: "Getz", legacyCommonInNG: true },
    { name: "Matrix", legacyCommonInNG: true }, { name: "Terracan", legacyCommonInNG: true },
  ]},
  { make: "Kia", origin: "South Korea", models: [
    { name: "Rio" }, { name: "Cerato", aliases: ["Forte"] }, { name: "Forte" }, { name: "K3" }, { name: "K5", aliases: ["Optima"] },
    { name: "Optima" }, { name: "Cadenza" }, { name: "Picanto" }, { name: "Soul" }, { name: "Seltos" },
    { name: "Sportage" }, { name: "Sorento" }, { name: "Telluride" }, { name: "Carnival", aliases: ["Sedona"] },
    { name: "Sedona" }, { name: "Niro" }, { name: "EV6" }, { name: "EV9" }, { name: "Rondo", legacyCommonInNG: true },
    { name: "Cerato Koup", legacyCommonInNG: true },
  ]},
  { make: "Genesis", origin: "South Korea", models: [
    { name: "G70" }, { name: "G80" }, { name: "G90" }, { name: "GV70" }, { name: "GV80" }, { name: "GV60" },
  ]},
  { make: "SsangYong / KGM", aliases: ["KGM", "SsangYong"], origin: "South Korea", models: [
    { name: "Korando" }, { name: "Tivoli" }, { name: "Rexton" }, { name: "Torres" }, { name: "Musso" },
    { name: "Actyon", legacyCommonInNG: true },
  ]},

  // ---------------- AMERICAN ----------------
  { make: "Ford", origin: "USA", models: [
    { name: "Focus", legacyCommonInNG: true }, { name: "Fusion", legacyCommonInNG: true }, { name: "Fiesta", legacyCommonInNG: true },
    { name: "Mustang" }, { name: "Escape" }, { name: "Edge" }, { name: "Explorer" }, { name: "Expedition" },
    { name: "EcoSport" }, { name: "Ranger" }, { name: "F-150" }, { name: "Everest" }, { name: "Territory" },
    { name: "Bronco" }, { name: "Bronco Sport" }, { name: "Puma" }, { name: "Kuga" }, { name: "Galaxy", legacyCommonInNG: true },
  ]},
  { make: "Chevrolet", origin: "USA", models: [
    { name: "Aveo" }, { name: "Cruze" }, { name: "Malibu" }, { name: "Impala", legacyCommonInNG: true },
    { name: "Camaro" }, { name: "Spark" }, { name: "Sonic" }, { name: "Trax" }, { name: "Equinox" },
    { name: "Blazer" }, { name: "Traverse" }, { name: "Tahoe" }, { name: "Suburban" }, { name: "Silverado" },
    { name: "Colorado" }, { name: "Captiva" }, { name: "Optra", legacyCommonInNG: true },
  ]},
  { make: "Jeep", origin: "USA", models: [
    { name: "Wrangler" }, { name: "Cherokee" }, { name: "Grand Cherokee" }, { name: "Compass" }, { name: "Renegade" },
    { name: "Patriot", legacyCommonInNG: true }, { name: "Gladiator" }, { name: "Liberty", legacyCommonInNG: true },
  ]},
  { make: "Dodge", origin: "USA", models: [
    { name: "Charger" }, { name: "Challenger" }, { name: "Journey", legacyCommonInNG: true }, { name: "Durango" }, { name: "Avenger", legacyCommonInNG: true },
  ]},
  { make: "Chrysler", origin: "USA", models: [
    { name: "300" }, { name: "Pacifica" }, { name: "Town & Country", legacyCommonInNG: true }, { name: "Sebring", legacyCommonInNG: true },
  ]},
  { make: "GMC", origin: "USA", models: [
    { name: "Terrain" }, { name: "Acadia" }, { name: "Yukon" }, { name: "Sierra" },
  ]},
  { make: "Lincoln", origin: "USA", models: [
    { name: "MKZ", legacyCommonInNG: true }, { name: "MKX", legacyCommonInNG: true }, { name: "Nautilus" }, { name: "Aviator" }, { name: "Navigator" }, { name: "Continental", legacyCommonInNG: true },
  ]},
  { make: "Cadillac", origin: "USA", models: [
    { name: "CT4" }, { name: "CT5" }, { name: "XT4" }, { name: "XT5" }, { name: "XT6" }, { name: "Escalade" }, { name: "SRX", legacyCommonInNG: true },
  ]},
  { make: "Tesla", origin: "USA", models: [
    { name: "Model 3" }, { name: "Model Y" }, { name: "Model S" }, { name: "Model X" },
  ]},

  // ---------------- EUROPEAN ----------------
  { make: "Volkswagen", origin: "Germany", models: [
    { name: "Golf" }, { name: "Polo" }, { name: "Jetta" }, { name: "Passat" }, { name: "Tiguan" },
    { name: "Touareg" }, { name: "Teramont", aliases: ["Atlas"] }, { name: "T-Cross" }, { name: "T-Roc" },
    { name: "Amarok" }, { name: "Beetle", legacyCommonInNG: true }, { name: "CC", legacyCommonInNG: true }, { name: "ID.4" }, { name: "Vento", legacyCommonInNG: true },
  ]},
  { make: "Mercedes-Benz", origin: "Germany", models: [
    { name: "A-Class" }, { name: "C-Class" }, { name: "E-Class" }, { name: "S-Class" }, { name: "CLA" },
    { name: "CLS" }, { name: "GLA" }, { name: "GLB" }, { name: "GLC" }, { name: "GLE" }, { name: "GLS" },
    { name: "G-Class" }, { name: "ML", legacyCommonInNG: true, aliases: ["GLE"] }, { name: "Sprinter" }, { name: "V-Class" }, { name: "EQE" }, { name: "EQS" }, { name: "EQB" },
  ]},
  { make: "BMW", origin: "Germany", models: [
    { name: "1 Series" }, { name: "2 Series" }, { name: "3 Series" }, { name: "4 Series" }, { name: "5 Series" },
    { name: "7 Series" }, { name: "X1" }, { name: "X2" }, { name: "X3" }, { name: "X4" }, { name: "X5" },
    { name: "X6" }, { name: "X7" }, { name: "i4" }, { name: "iX" },
  ]},
  { make: "Audi", origin: "Germany", models: [
    { name: "A3" }, { name: "A4" }, { name: "A6" }, { name: "A8" }, { name: "Q3" }, { name: "Q5" },
    { name: "Q7" }, { name: "Q8" }, { name: "e-tron" },
  ]},
  { make: "Peugeot", origin: "France", models: [
    { name: "206", legacyCommonInNG: true }, { name: "301" }, { name: "308" }, { name: "408" }, { name: "508" },
    { name: "2008" }, { name: "3008" }, { name: "5008" }, { name: "Partner" }, { name: "Landtrek" }, { name: "607", legacyCommonInNG: true },
  ]},
  { make: "Renault", origin: "France", models: [
    { name: "Logan" }, { name: "Sandero" }, { name: "Duster" }, { name: "Koleos" }, { name: "Kwid" },
    { name: "Symbol", legacyCommonInNG: true }, { name: "Megane" }, { name: "Captur" }, { name: "Kadjar", legacyCommonInNG: true },
  ]},
  { make: "Citroën", origin: "France", models: [
    { name: "C3" }, { name: "C4" }, { name: "C5 Aircross" }, { name: "Berlingo" },
  ]},
  { make: "Fiat", origin: "Italy", models: [
    { name: "500" }, { name: "Tipo" }, { name: "Panda" }, { name: "Doblo" },
  ]},
  { make: "Land Rover", origin: "UK", models: [
    { name: "Range Rover" }, { name: "Range Rover Sport" }, { name: "Range Rover Evoque" }, { name: "Range Rover Velar" },
    { name: "Discovery" }, { name: "Discovery Sport" }, { name: "Defender" }, { name: "Freelander", legacyCommonInNG: true },
  ]},
  { make: "Jaguar", origin: "UK", models: [
    { name: "XE" }, { name: "XF" }, { name: "XJ", legacyCommonInNG: true }, { name: "F-Pace" }, { name: "E-Pace" }, { name: "I-Pace" },
  ]},
  { make: "Volvo", origin: "Sweden", models: [
    { name: "S60" }, { name: "S90" }, { name: "V60" }, { name: "XC40" }, { name: "XC60" }, { name: "XC90" },
  ]},
  { make: "Škoda", aliases: ["Skoda"], origin: "Czechia", models: [
    { name: "Octavia" }, { name: "Fabia" }, { name: "Superb" }, { name: "Kodiaq" }, { name: "Karoq" },
  ]},
  { make: "SEAT", origin: "Spain", models: [
    { name: "Ibiza" }, { name: "Leon" }, { name: "Ateca" }, { name: "Arona" },
  ]},
  { make: "Opel", origin: "Germany", models: [
    { name: "Astra" }, { name: "Corsa" }, { name: "Insignia" }, { name: "Vectra", legacyCommonInNG: true }, { name: "Zafira", legacyCommonInNG: true },
  ]},
  { make: "MINI", origin: "UK", models: [
    { name: "Cooper" }, { name: "Countryman" }, { name: "Clubman" },
  ]},
  { make: "Porsche", origin: "Germany", models: [
    { name: "911" }, { name: "Cayenne" }, { name: "Macan" }, { name: "Panamera" }, { name: "Taycan" },
  ]},
  { make: "Alfa Romeo", origin: "Italy", models: [
    { name: "Giulia" }, { name: "Stelvio" },
  ]},
  { make: "Dacia", origin: "Romania", models: [
    { name: "Duster" }, { name: "Sandero" }, { name: "Logan" },
  ]},

  // ---------------- CHINESE ----------------
  { make: "GAC Motor", aliases: ["GAC", "Trumpchi"], origin: "China", chinese: true, models: [
    { name: "GS3", aliases: ["Emzoom"] }, { name: "GS4" }, { name: "GS8" }, { name: "GA4" }, { name: "GA6" }, { name: "GA8" },
    { name: "Emkoo" }, { name: "Empow" }, { name: "M8", aliases: ["GN8"] }, { name: "Aion Y" }, { name: "Aion V" }, { name: "Aion S" },
  ]},
  { make: "Changan", origin: "China", chinese: true, models: [
    { name: "Alsvin" }, { name: "Eado" }, { name: "CS35 Plus" }, { name: "CS55 Plus" }, { name: "CS75 Plus" },
    { name: "CS75 Pro" }, { name: "CS85 Coupe" }, { name: "UNI-K" }, { name: "UNI-T" }, { name: "UNI-S" }, { name: "UNI-V" },
    { name: "Hunter" }, { name: "Hunter K50" }, { name: "Deepal S05" }, { name: "Deepal S07" },
  ]},
  { make: "Chery", origin: "China", chinese: true, models: [
    { name: "Arrizo 5" }, { name: "Arrizo 6" }, { name: "Arrizo 8" }, { name: "Tiggo 2" }, { name: "Tiggo 3x" },
    { name: "Tiggo 4 Pro" }, { name: "Tiggo 7 Pro" }, { name: "Tiggo 8 Pro" }, { name: "Tiggo 9" }, { name: "QQ" },
    { name: "Fulwin", note: "PHEV/BEV sub-line" },
  ]},
  { make: "Omoda", aliases: ["Chery Omoda"], origin: "China", chinese: true, models: [
    { name: "Omoda 5" }, { name: "Omoda C5" }, { name: "Omoda 3" }, { name: "Omoda C7" }, { name: "Omoda E5" },
  ]},
  { make: "Jaecoo", aliases: ["Chery Jaecoo"], origin: "China", chinese: true, models: [
    { name: "Jaecoo J5" }, { name: "Jaecoo J7" }, { name: "Jaecoo J8" },
  ]},
  { make: "Jetour", aliases: ["Chery Jetour"], origin: "China", chinese: true, models: [
    { name: "Jetour X70" }, { name: "Jetour X70 Plus" }, { name: "Jetour X90" }, { name: "Jetour Dashing" }, { name: "Jetour T2" }, { name: "Jetour Ice Cream" },
  ]},
  { make: "Haval", aliases: ["GWM Haval"], origin: "China", chinese: true, models: [
    { name: "Jolion" }, { name: "H6" }, { name: "H9" }, { name: "Dargo" }, { name: "M6" }, { name: "H2", legacyCommonInNG: true },
  ]},
  { make: "GWM / Great Wall Motors", aliases: ["GWM", "Great Wall"], origin: "China", chinese: true, models: [
    { name: "Poer" }, { name: "P-Series" }, { name: "Tank 300" }, { name: "Tank 500" }, { name: "Ora 03", aliases: ["Good Cat"] },
    { name: "Wingle 5", legacyCommonInNG: true },
  ]},
  { make: "BYD", origin: "China", chinese: true, models: [
    { name: "Atto 3" }, { name: "Seal" }, { name: "Seal U", aliases: ["Song Plus"] }, { name: "Song Plus" },
    { name: "Dolphin" }, { name: "Seagull" }, { name: "Han" }, { name: "Qin Plus" }, { name: "Yuan Plus", aliases: ["Atto 3"] },
    { name: "Shark 6" }, { name: "Tang" },
  ]},
  { make: "Geely", origin: "China", chinese: true, models: [
    { name: "Coolray" }, { name: "Monjaro" }, { name: "Emgrand" }, { name: "Okavango" }, { name: "Azkarra", aliases: ["Atlas Pro"] },
    { name: "Tugella" }, { name: "GX3 Pro", legacyCommonInNG: true },
  ]},
  { make: "MG", origin: "UK/China (SAIC)", chinese: true, note: "British heritage brand, now owned by China's SAIC Motor", models: [
    { name: "MG3" }, { name: "MG5" }, { name: "MG6" }, { name: "ZS" }, { name: "HS" }, { name: "RX5" }, { name: "RX8" }, { name: "One" }, { name: "MG4 EV" },
  ]},
  { make: "JAC Motors", aliases: ["JAC"], origin: "China", chinese: true, models: [
    { name: "JS4" }, { name: "JS6" }, { name: "JS3" }, { name: "T6" }, { name: "T8", note: "double-cab pickup" }, { name: "Refine S3" },
  ]},
  { make: "Dongfeng", origin: "China", chinese: true, models: [
    { name: "AX7" }, { name: "Rich 6", note: "pickup" }, { name: "Fengon 500" }, { name: "S30" },
  ]},
  { make: "Maxus (SAIC)", aliases: ["Maxus"], origin: "China", chinese: true, models: [
    { name: "T60", note: "pickup" }, { name: "D60" }, { name: "G50" }, { name: "T90" },
  ]},
  { make: "Wuling", origin: "China", chinese: true, models: [
    { name: "Bingo EV" }, { name: "Air EV" }, { name: "Mini EV" }, { name: "Confero" }, { name: "Almaz" },
  ]},
  { make: "Hongqi", origin: "China", chinese: true, models: [
    { name: "H5" }, { name: "H9" }, { name: "E-HS9" }, { name: "HS5" },
  ]},
  { make: "Foton", origin: "China", chinese: true, note: "primarily commercial; Tunland is its passenger pickup", models: [
    { name: "Tunland", note: "passenger/lifestyle pickup" },
  ]},
  { make: "JMC", origin: "China", chinese: true, models: [
    { name: "Vigus", note: "pickup" }, { name: "Yusheng S330" },
  ]},
  { make: "ZNA (Zhengzhou Nissan)", aliases: ["ZNA"], origin: "China", chinese: true, models: [
    { name: "Rich", note: "pickup, Nissan-based JV" },
  ]},
  { make: "Baic", aliases: ["BAIC"], origin: "China", chinese: true, models: [
    { name: "X25" }, { name: "X55" }, { name: "BJ40" },
  ]},
  { make: "Zotye", origin: "China", chinese: true, note: "brand largely wound down globally but units remain common in Nigeria", models: [
    { name: "Z100", legacyCommonInNG: true }, { name: "T600", legacyCommonInNG: true },
  ]},
  { make: "Lifan", origin: "China", chinese: true, note: "brand exited most export markets but vehicles remain common on Nigerian roads", models: [
    { name: "520", legacyCommonInNG: true }, { name: "X60", legacyCommonInNG: true },
  ]},
  { make: "DFSK / Seres", aliases: ["DFSK", "Seres"], origin: "China", chinese: true, models: [
    { name: "Glory 580" }, { name: "580" }, { name: "K01", note: "mini van" },
  ]},
  { make: "FAW", origin: "China", chinese: true, models: [
    { name: "Besturn B30" }, { name: "X40" }, { name: "T77" },
  ]},

  // ---------------- INDIAN ----------------
  { make: "Tata Motors", aliases: ["Tata"], origin: "India", models: [
    { name: "Indica", legacyCommonInNG: true }, { name: "Indigo", legacyCommonInNG: true }, { name: "Nexon" },
    { name: "Tigor" }, { name: "Punch" }, { name: "Safari" }, { name: "Harrier" },
  ]},
  { make: "Mahindra", origin: "India", models: [
    { name: "XUV300" }, { name: "XUV700" }, { name: "Scorpio" }, { name: "Bolero" }, { name: "Thar" },
  ]},

  // ---------------- OTHER ----------------
  { make: "Proton", origin: "Malaysia", models: [
    { name: "Saga" }, { name: "X50" }, { name: "X70" },
  ]},

  { make: "Soueast", origin: "China", chinese: true, models: [
    { name: "DX3" }, { name: "DX7" }, { name: "S07" },
  ]},
  { make: "Kaiyi", origin: "China", chinese: true, models: [
    { name: "X3" }, { name: "X7" }, { name: "Shiyue" },
  ]},
  { make: "Brilliance", origin: "China", chinese: true, note: "brand largely wound down; units still circulate used", models: [
    { name: "V5", legacyCommonInNG: true }, { name: "H230", legacyCommonInNG: true },
  ]},
  { make: "Landwind", origin: "China", chinese: true, models: [
    { name: "X7" }, { name: "X8" },
  ]},
  { make: "Baojun (SGMW)", aliases: ["Baojun"], origin: "China", chinese: true, models: [
    { name: "510" }, { name: "530" }, { name: "730" },
  ]},
  { make: "Skywell", origin: "China", chinese: true, models: [
    { name: "ET5" },
  ]},
  { make: "Aiways", origin: "China", chinese: true, models: [
    { name: "U5" },
  ]},

  // ---------------- ADDITIONAL / OTHER ----------------
  { make: "Daewoo", origin: "South Korea", note: "brand discontinued globally but vehicles remain very common used imports in Nigeria", models: [
    { name: "Lacetti", legacyCommonInNG: true }, { name: "Nubira", legacyCommonInNG: true }, { name: "Matiz", legacyCommonInNG: true },
  ]},
  { make: "Saab", origin: "Sweden", note: "brand discontinued", models: [
    { name: "9-3", legacyCommonInNG: true }, { name: "9-5", legacyCommonInNG: true },
  ]},
  { make: "Infiniti", origin: "Japan", models: [
    { name: "Q50" }, { name: "Q60" }, { name: "QX50" }, { name: "QX60" }, { name: "QX80" }, { name: "FX35", legacyCommonInNG: true },
  ]},
  { make: "Acura", origin: "Japan", models: [
    { name: "TLX" }, { name: "RDX" }, { name: "MDX" }, { name: "ILX" },
  ]},
];

export const MAKE_COUNT = VEHICLE_DIRECTORY.length;
export const MODEL_COUNT = VEHICLE_DIRECTORY.reduce((n, m) => n + m.models.length, 0);
