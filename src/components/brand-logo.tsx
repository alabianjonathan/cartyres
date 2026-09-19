import bridgestoneLogo from "@/assets/brand-logos/bridgestone.svg.asset.json";
import austoneLogo from "@/assets/brand-logos/austone.png.asset.json";
import continentalLogo from "@/assets/brand-logos/continental.png.asset.json";
import dunlopLogo from "@/assets/brand-logos/dunlop.svg.asset.json";
import goodyearLogo from "@/assets/brand-logos/goodyear.png.asset.json";
import maxxisLogo from "@/assets/brand-logos/maxxis.png.asset.json";
import michelinLogo from "@/assets/brand-logos/michelin.svg.asset.json";
import roadxLogo from "@/assets/brand-logos/roadx.png.asset.json";
import teraflexLogo from "@/assets/brand-logos/teraflex.png.asset.json";
import yokohamaLogo from "@/assets/brand-logos/yokohama.svg.asset.json";

const logoAssets: Record<string, { url: string }> = {
  austone: austoneLogo,
  bridgestone: bridgestoneLogo,
  continental: continentalLogo,
  dunlop: dunlopLogo,
  goodyear: goodyearLogo,
  maxxis: maxxisLogo,
  michelin: michelinLogo,
  roadx: roadxLogo,
  teraflex: teraflexLogo,
  yokohama: yokohamaLogo,
};

type BrandLogoProps = {
  name: string;
  slug: string;
  className?: string;
};

export function BrandLogo({ name, slug, className = "h-9 w-full" }: BrandLogoProps) {
  const asset = logoAssets[slug];

  if (asset) {
    return (
      <img
        src={asset.url}
        alt={`${name} logo`}
        className={`${className} object-contain`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${name} brand`}
      className={`${className} flex items-center justify-center font-display text-base font-extrabold uppercase text-foreground`}
    >
      {name}
    </div>
  );
}