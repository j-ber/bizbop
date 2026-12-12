import Link from "next/link";
import { accountIds, accounts, disclosure } from "@/components/accounts";

// Account selection for the seeded sample accounts. Each opens in its own tab or window so a
// presenter can show the customer and both shops side by side. This is not sign-in.
export function AccountPicker() {
  return (
    <div className="picker">
      <header className="picker-head">
        <p className="wordmark">BizBop</p>
        <h1 className="picker-title">An AI business development agent for neighborhood shops</h1>
        <p className="lede">
          Owners set goals, stock and costs. Their agent finds opportunities, checks each one against the
          owner’s terms and brings back what needs a decision.
        </p>
      </header>

      <h2 className="picker-sub">Choose an account</h2>
      <ul className="picker-list">
        {accountIds.map((id) => {
          const a = accounts[id];
          return (
            <li key={id} className={`picker-card picker-card--${a.tone}`}>
              <div className="picker-who">
                <span className={`avatar avatar--large avatar--${a.tone}`} aria-hidden="true">
                  {a.initials}
                </span>
                <div>
                  <p className="picker-name">{a.person}</p>
                  <p className="hint">{id === "buyer" ? "Customer · East Austin" : `${a.business} · ${a.kind}`}</p>
                </div>
              </div>
              <p>{a.pitch}</p>
              <p className="hint">Sees: {a.sees}</p>
              <div className="actions">
                <Link className="button" href={`/${id}`}>
                  Continue as {a.person.split(" ")[0]}
                </Link>
                <a className="button button--quiet" href={`/${id}`} target="_blank" rel="noopener">
                  Open in new tab
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="picker-note">{disclosure}</p>
    </div>
  );
}
