import { ResearchPanel } from "@/components/research/ResearchPanel";
import { Art } from "@/components/shared/illustrations";
import type { GapView, ResearchView } from "@/components/view";

type GapPanelProps = {
  view: GapView;
  research: ResearchView;
  onResearch: () => void;
  onEdit: () => void;
};

// Shown when no valid pair exists. It never shows a bundle total or an approval action.
export function GapPanel({ view, research, onResearch, onEdit }: GapPanelProps) {
  return (
    <section className="gap" aria-labelledby="gap-title">
      <button type="button" className="back-link" onClick={onEdit}>
        ← Edit details
      </button>

      <h1 id="gap-title" tabIndex={-1} className="section-title">
        {view.headline}
      </h1>

      {view.reasons.length > 0 ? (
        <ul className="gap-reasons">
          {view.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ) : null}

      <div className="gap-layout">
        {view.kept ? (
          <div className="kept">
            <div className="art-frame art-frame--small">
              <Art name={view.kept.art} />
            </div>
            <div>
              <p className="tag">Still available on its own</p>
              <p className="pair-shop">{view.kept.shop}</p>
              <p className="pair-name">{view.kept.name}</p>
              <p className="pair-meta">
                <span className="pair-price">{view.kept.price}</span>
                <span className="pair-quantity">{view.kept.quantity}</span>
              </p>
            </div>
          </div>
        ) : null}

        <div className="gap-next">
          {view.allowance ? <p className="gap-allowance">{view.allowance}</p> : null}
          <p className="hint">No bundle total is shown because the bundle is incomplete.</p>
          {view.canResearch ? (
            <div className="actions">
              <button type="button" className="button" onClick={onResearch} disabled={research.state === "loading"}>
                Find Austin alternatives
              </button>
            </div>
          ) : (
            <p className="hint">Edit the request to continue.</p>
          )}
        </div>
      </div>

      <ResearchPanel research={research} />
    </section>
  );
}
