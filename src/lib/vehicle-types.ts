/**
 * Vehicle body-type directory (SUV, sedan, pickup, …).
 *
 * Classification is a curated, editorial list of widely known models matched
 * against the database directory by make slug + model name. It never creates
 * or implies tyre fitment — size data still comes only from recorded fitment.
 */

export type VehicleType = {
  slug: string;
  name: string;
  /** Short plural label used in cards, e.g. "SUVs". */
  plural: string;
  description: string;
  /** make slug -> distinctive lowercase model-name tokens. */
  models: Record<string, string[]>;
};

export const VEHICLE_TYPES: VehicleType[] = [
  {
    slug: "suv",
    name: "SUV",
    plural: "SUVs",
    description:
      "Sport utility vehicles and crossovers — from compact city SUVs to full-size 4x4s. Find your SUV below to see its recorded tyre sizes and matching tyres.",
    models: {
      toyota: ["rav4", "highlander", "land cruiser", "prado", "4runner", "fortuner", "c-hr", "corolla cross", "venza", "sequoia", "fj cruiser", "rush"],
      lexus: ["rx", "gx", "lx", "nx", "ux"],
      "mercedes-benz": ["glc", "gle", "gls", "gla", "glb", "g-class", "ml", "glk", "gl "],
      honda: ["cr-v", "crv", "pilot", "hr-v", "passport", "element"],
      hyundai: ["tucson", "santa fe", "palisade", "creta", "venue", "kona", "ix35"],
      kia: ["sportage", "sorento", "seltos", "telluride", "soul", "mohave"],
      nissan: ["x-trail", "qashqai", "murano", "pathfinder", "patrol", "juke", "kicks", "terra", "rogue"],
      mitsubishi: ["pajero", "outlander", "asx", "eclipse cross", "montero"],
      ford: ["explorer", "escape", "edge", "ecosport", "expedition", "everest", "kuga", "bronco"],
      jeep: ["wrangler", "grand cherokee", "cherokee", "compass", "renegade"],
      "land-rover": ["range rover", "discovery", "defender", "freelander", "evoque", "velar"],
      bmw: ["x1", "x2", "x3", "x4", "x5", "x6", "x7"],
      audi: ["q2", "q3", "q5", "q7", "q8"],
      volkswagen: ["tiguan", "touareg", "atlas", "t-roc", "taos"],
      peugeot: ["3008", "5008", "2008"],
      volvo: ["xc40", "xc60", "xc90"],
      subaru: ["forester", "outback", "crosstrek", "xv", "ascent"],
      mazda: ["cx-3", "cx-5", "cx-7", "cx-9", "cx-30", "cx-50"],
      chevrolet: ["tahoe", "equinox", "traverse", "suburban", "trailblazer", "captiva"],
      gmc: ["yukon", "acadia", "terrain"],
      acura: ["mdx", "rdx"],
      infiniti: ["qx50", "qx55", "qx60", "qx80", "fx35", "fx37", "fx50", "qx4", "qx56"],
      suzuki: ["vitara", "jimny", "s-cross", "grand vitara", "sx4"],
      chery: ["tiggo"],
      haval: ["h6", "jolion", "h9", "dargo"],
      geely: ["coolray", "atlas", "monjaro", "emgrand x7"],
      mg: ["zs", "hs", "rx5", "rx8", "one"],
      jac: ["s3", "s4", "s7", "js4", "js6"],
      changan: ["cs35", "cs55", "cs75", "cs95", "uni-t", "uni-k"],
      gac: ["gs3", "gs4", "gs8"],
      jetour: ["x70", "x90", "x95", "dashing", "traveller"],
      omoda: ["c5"],
      jaecoo: ["j7", "j8"],
      byd: ["atto 3", "song plus", "tang", "yuan plus"],
      "great-wall": ["hover", "haval", "tank"],
      dongfeng: ["ax7", "580", "ix5", "t5"],
      foton: ["sauvana", "view"],
      exeed: ["tx", "lx", "vx"],
      tank: ["300", "500"],
    },
  },
  {
    slug: "sedan",
    name: "Sedan",
    plural: "Sedans",
    description:
      "Four-door saloon cars — the most common cars on Nigerian roads. Pick your sedan to see its recorded tyre sizes and matching tyres.",
    models: {
      toyota: ["camry", "corolla", "avalon", "yaris sedan", "vitz", "corolla altis", "mark x", "crown", "corolla verso"],
      lexus: ["es", "is", "ls", "gs"],
      "mercedes-benz": ["c-class", "e-class", "s-class", "a-class", "cla", "c180", "c200", "c230", "c240", "c280", "c300", "c320", "c350", "e200", "e230", "e240", "e250", "e280", "e300", "e320", "e350", "e500", "s300", "s320", "s350", "s400", "s430", "s450", "s500", "s550", "s600"],
      honda: ["accord", "civic", "city", "insight", "legend"],
      hyundai: ["sonata", "elantra", "accent", "azera", "genesis", "i40"],
      kia: ["optima", "k5", "forte", "k3", "rio", "cerato", "k7", "k900"],
      nissan: ["altima", "sentra", "maxima", "sunny", "versa", "teana", "bluebird"],
      mazda: ["mazda3", "mazda6", "3 ", "6 "],
      volkswagen: ["passat", "jetta", "cc", "phaeton"],
      bmw: ["3 series", "5 series", "7 series", "320", "323", "325", "328", "330", "335", "520", "523", "525", "528", "530", "535", "540", "545", "550", "730", "735", "740", "745", "750"],
      audi: ["a3", "a4", "a6", "a8"],
      peugeot: ["508", "408", "508", "301", "504", "505"],
      ford: ["focus", "fusion", "mondeo", "taurus", "fiesta sedan"],
      chevrolet: ["malibu", "cruze", "impala", "aveo", "epica"],
      skoda: ["octavia", "superb", "rapid"],
      subaru: ["legacy", "impreza"],
      mitsubishi: ["lancer", "galant"],
      suzuki: ["ciaz", "dzire"],
      chery: ["arrizo", "e5", "cowin"],
      geely: ["emgrand", "preface"],
      mg: ["5", "6", "gt"],
      changan: ["eado", "alsvin", "uni-v"],
      gac: ["ga4", "ga6", "ga8"],
      byd: ["qin", "han", "seal", "f3"],
      "mercedes-amg": [],
    },
  },
  {
    slug: "truck",
    name: "Pickup & Truck",
    plural: "Pickups & Trucks",
    description:
      "Pickups and light trucks built for work and rough roads. Select your truck to see its recorded tyre sizes and matching tyres.",
    models: {
      toyota: ["hilux", "tacoma", "tundra"],
      ford: ["ranger", "f-150", "f150", "f-250", "raptor"],
      nissan: ["navara", "np300", "frontier", "titan", "hardbody"],
      volkswagen: ["amarok"],
      mitsubishi: ["l200", "triton"],
      isuzu: ["d-max", "dmax", "kb"],
      mazda: ["bt-50"],
      chevrolet: ["colorado", "silverado", "s10"],
      gmc: ["sierra", "canyon"],
      ram: ["1500", "2500"],
      jeep: ["gladiator"],
      "great-wall": ["poer", "wingle", "steed"],
      jac: ["t6", "t8", "t9", "frison"],
      foton: ["tunland", "view pickup"],
      changan: ["hunter", "kaicene"],
      maxus: ["t60", "t70", "t90"],
      zxauto: ["grand tiger", "terralord"],
      jmc: ["vigus", "baodian"],
      honda: ["ridgeline"],
      hyundai: ["santa cruz"],
      ssangyong: ["musso", "rexton sports"],
    },
  },
  {
    slug: "hatchback",
    name: "Hatchback",
    plural: "Hatchbacks",
    description:
      "Compact hatchbacks for city driving. Find yours below to see its recorded tyre sizes and matching tyres.",
    models: {
      volkswagen: ["golf", "polo", "up"],
      ford: ["fiesta", "focus hatch"],
      toyota: ["yaris", "corolla hatch", "auris", "aygo", "vitz"],
      honda: ["jazz", "fit", "civic hatch"],
      hyundai: ["i10", "i20", "i30", "getz", "veloster"],
      kia: ["picanto", "rio hatch", "ceed", "morning"],
      nissan: ["micra", "note", "tiida", "pulsar"],
      suzuki: ["swift", "baleno", "celerio", "alto"],
      peugeot: ["208", "308", "206", "207", "307"],
      renault: ["clio", "megane", "twingo"],
      audi: ["a1", "a3 sportback"],
      bmw: ["1 series", "116", "118", "120"],
      "mercedes-benz": ["a-class", "a140", "a150", "a160", "a170", "a180", "a200", "b-class", "b150", "b160", "b170", "b180", "b200"],
      mazda: ["mazda2", "2 "],
      opel: ["corsa", "astra"],
      chevrolet: ["spark", "aveo hatch", "cruze hatch"],
      mini: ["cooper", "one"],
      fiat: ["500", "punto", "tipo"],
      seat: ["ibiza", "leon"],
      skoda: ["fabia"],
      mg: ["3"],
      byd: ["dolphin", "seagull"],
      geely: ["panda"],
      chery: ["qq", "fulwin"],
    },
  },
  {
    slug: "van",
    name: "Van & Minivan",
    plural: "Vans & Minivans",
    description:
      "People carriers, minibuses and cargo vans for families and businesses. Choose your van to see its recorded tyre sizes and matching tyres.",
    models: {
      toyota: ["hiace", "sienna", "alphard", "previa", "noah", "voxy", "proace", "granvia", "liteace"],
      honda: ["odyssey", "stepwgn", "freed"],
      kia: ["carnival", "sedona"],
      hyundai: ["h-1", "starex", "staria", "h100"],
      volkswagen: ["transporter", "caravelle", "multivan", "caddy", "crafter", "sharan", "touran"],
      "mercedes-benz": ["vito", "viano", "v-class", "sprinter"],
      ford: ["transit", "tourneo", "galaxy", "s-max"],
      nissan: ["urvan", "nv200", "nv350", "serena", "elgrand", "quest", "evalia"],
      renault: ["trafic", "kangoo", "master", "espace"],
      peugeot: ["partner", "expert", "boxer", "traveller", "rifter"],
      citroen: ["berlingo", "dispatch", "relay", "spacetourer"],
      fiat: ["ducato", "doblo", "scudo"],
      mazda: ["mpv", "bongo"],
      mitsubishi: ["delica", "l300"],
      suzuki: ["every", "apv", "carry van", "ertiga"],
      maxus: ["g10", "g50", "v80", "v90", "deliver 9"],
      foton: ["view", "toano"],
      jmc: ["carrying", "conquer"],
      gac: ["m8", "m6", "gn8"],
      chrysler: ["pacifica", "voyager", "town & country"],
      dodge: ["caravan", "grand caravan"],
      opel: ["vivaro", "combo", "zafira"],
    },
  },
  {
    slug: "coupe",
    name: "Coupe & Sports",
    plural: "Coupes & Sports Cars",
    description:
      "Two-door coupes, convertibles and sports cars. Select yours to see its recorded tyre sizes and matching tyres.",
    models: {
      ford: ["mustang"],
      chevrolet: ["camaro", "corvette"],
      dodge: ["challenger", "charger"],
      toyota: ["86", "supra", "celica", "mr2"],
      subaru: ["brz", "wrx"],
      nissan: ["370z", "350z", "gt-r", "silvia", "240sx"],
      mazda: ["mx-5", "miata", "rx-7", "rx-8"],
      bmw: ["2 series", "4 series", "6 series", "8 series", "z3", "z4", "m2", "m4"],
      "mercedes-benz": ["c-class coupe", "e-class coupe", "cls", "slk", "slc", "sl", "clk", "amg gt"],
      audi: ["tt", "a5", "a7", "r8", "s5", "rs5"],
      porsche: ["911", "boxster", "cayman", "panamera"],
      hyundai: ["genesis coupe", "tiburon", "coupe"],
      kia: ["stinger", "koup"],
      honda: ["s2000", "prelude", "cr-z", "nsx"],
      lexus: ["rc", "lc", "sc"],
      infiniti: ["g37 coupe", "q60"],
      mini: ["coupe", "roadster"],
      volkswagen: ["scirocco", "beetle", "eos"],
      peugeot: ["rcz"],
      fiat: ["124 spider"],
    },
  },
];

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Returns the body types a model belongs to, matched by curated model-name
 * tokens. A model can appear in more than one type (e.g. hatchback + sedan).
 */
export function matchVehicleTypes(makeSlug: string, modelName: string): VehicleType[] {
  const name = normalize(modelName);
  const padded = ` ${name} `;
  const matches: VehicleType[] = [];
  for (const type of VEHICLE_TYPES) {
    const tokens = type.models[makeSlug];
    if (!tokens) continue;
    for (const token of tokens) {
      const needle = normalize(token);
      if (!needle) continue;
      // Token-boundary match so "rx" doesn't match "crx"-style false positives.
      if (padded.includes(` ${needle} `) || padded.startsWith(`${needle} `) || padded.endsWith(` ${needle}`)) {
        matches.push(type);
        break;
      }
    }
  }
  return matches;
}

export function getVehicleType(slug: string): VehicleType | undefined {
  return VEHICLE_TYPES.find((type) => type.slug === slug);
}
