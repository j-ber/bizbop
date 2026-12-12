import { Art } from "@/components/shared/illustrations";

type StorefrontProps = {
  shop: string;
  area: string;
  item: string;
  price: string;
  cakeOnly: boolean;
  // A confirmed request already exists, so the main action reopens it.
  resume: boolean;
  onAddFlowers: () => void;
  onKeepCakeOnly: () => void;
};

export function Storefront({
  shop,
  area,
  item,
  price,
  cakeOnly,
  resume,
  onAddFlowers,
  onKeepCakeOnly,
}: StorefrontProps) {
  return (
    <section className="storefront" aria-labelledby="storefront-title">
      <div className="art-frame art-frame--hero">
        <Art name="cake" hero />
      </div>

      <div className="storefront-intro">
        <p className="eyebrow">
          {shop} · {area}
        </p>
        <h1 id="storefront-title" tabIndex={-1}>
          {item}
        </h1>
        <p className="price">
          <span className="price-amount">{price}</span>
          <span className="price-note">before tax</span>
        </p>
        <p className="lede">
          See whether a florist down the street can add flowers to this cake, for one pickup at the bakery.
        </p>

        <div className="actions">
          <button type="button" className="button" onClick={onAddFlowers}>
            {resume ? "View current request" : "Add flowers from a neighbor"}
          </button>
          <button type="button" className="button button--quiet" onClick={onKeepCakeOnly}>
            Keep cake only
          </button>
        </div>

        <p className="status-line" role="status">
          {cakeOnly ? "Cake only. Nothing was ordered or reserved." : ""}
        </p>
      </div>
    </section>
  );
}
