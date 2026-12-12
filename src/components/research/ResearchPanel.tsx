import type { ResearchView } from "@/components/view";

// Evidence for possible replacements. Every lead is research only: a public page is someone
// to ask, never a participating shop, stock, a price promise or an order.
export function ResearchPanel({ research }: { research: ResearchView }) {
  if (research.state === "idle") return null;

  const leads = research.state === "results" ? research.leads : [];

  return (
    <section className="research" aria-labelledby="research-title" aria-busy={research.state === "loading"}>
      <div className="research-head">
        <h2 id="research-title" className="subhead">
          Austin alternatives
        </h2>
        <p className="tag tag--outline">Research only · needs shop agreement</p>
      </div>

      <p className="research-status" role="status">
        {research.state === "loading" ? "Searching public Austin shop pages…" : null}
        {research.state === "error" ? research.message : null}
        {research.state === "results" && leads.length === 0
          ? "No public listing matched this pickup. Edit the request or ask a shop directly."
          : null}
        {research.state === "results" && leads.length > 0
          ? `${leads.length} public ${leads.length === 1 ? "listing" : "listings"} to check. None is a participating shop.`
          : null}
        {research.state === "results" && leads.length > 0 && research.note ? ` ${research.note}` : null}
      </p>

      {leads.length > 0 ? (
        <ul className="leads">
          {leads.map((lead) => (
            <li key={lead.url} className="lead">
              <div className="lead-head">
                <p className="lead-name">{lead.name}</p>
                <p className={lead.conflict ? "tag tag--warning" : "tag"}>
                  {lead.conflict ? "Conflict with this pickup" : "Ask the shop"}
                </p>
              </div>

              {lead.excerpt ? (
                <blockquote className="lead-excerpt">“{lead.excerpt}”</blockquote>
              ) : (
                <p className="lead-missing">No supporting sentence was found on the page.</p>
              )}

              <dl className="lead-facts">
                <div>
                  <dt>Observed price</dt>
                  <dd>{lead.price ?? "Not stated"}</dd>
                </div>
                <div>
                  <dt>Evidence</dt>
                  <dd>{lead.basis}</dd>
                </div>
                <div>
                  <dt>Retrieved</dt>
                  <dd>{lead.retrieved}</dd>
                </div>
              </dl>

              <p className="lead-reason">{lead.reason}</p>

              <a className="lead-link" href={lead.url} target="_blank" rel="noopener noreferrer">
                Open the source at {lead.host}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
