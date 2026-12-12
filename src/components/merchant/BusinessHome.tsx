"use client";

import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import type { BusinessHomeView, StockView } from "@/components/business";
import { Art } from "@/components/shared/illustrations";

export type TermsDraft = { units: string; minimum: string; cost: string; handoff: boolean };

type Props = {
  view: BusinessHomeView;
  person: string;
  problem: string | null;
  deferred: boolean;
  onApprove: () => void;
  onDecline: () => void;
  onDefer: (deferred: boolean) => void;
  onSaveTerms: (offerId: string, draft: TermsDraft) => void;
  // Florist-only agent tools: goal in words, recovery options, partner research.
  goalTool?: ReactNode;
  recovery?: ReactNode;
  research?: ReactNode;
};

function Meter({ value, tone }: { value: number | null; tone: string }) {
  if (value === null) return null;
  return (
    <div className={`meter meter--${tone}`} aria-hidden="true">
      <span style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

function StockRow({
  item,
  editing,
  onEdit,
  onSave,
}: {
  item: StockView;
  editing: boolean;
  onEdit: (open: boolean) => void;
  onSave: (draft: TermsDraft) => void;
}) {
  const initial = { units: item.unitsValue, minimum: item.minimumValue, cost: item.costValue, handoff: item.handoff };
  const [draft, setDraft] = useState<TermsDraft>(initial);
  const key = `${item.unitsValue}|${item.minimumValue}|${item.costValue}|${item.handoff}`;
  useEffect(() => {
    setDraft({ units: item.unitsValue, minimum: item.minimumValue, cost: item.costValue, handoff: item.handoff });
    // Saved terms changed: drop the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(draft);
  };

  return (
    <li className={`stock-row${item.inPlay ? " stock-row--live" : ""}`} id={`stock-${item.id}`}>
      <div className="stock-main">
        <div className="thumb">
          <Art name={item.art} decorative />
        </div>
        <div className="stock-name">
          <p className="stock-title">{item.name}</p>
          <p className="hint">
            {item.price} list · {item.units}
            {item.inPlay ? <span className="chip chip--live">In the open bundle</span> : null}
          </p>
        </div>
        <dl className="stock-facts">
          <div>
            <dt>Minimum</dt>
            <dd>{item.minimum}</dd>
          </div>
          <div>
            <dt>Est. cost</dt>
            <dd>{item.cost}</dd>
          </div>
          <div>
            <dt>You keep</dt>
            <dd>{item.keep ?? "—"}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="button button--quiet button--small"
          aria-expanded={editing}
          aria-controls={`terms-${item.id}`}
          onClick={() => onEdit(!editing)}
        >
          {editing ? "Close" : "Edit"}
        </button>
      </div>
      {editing ? (
        <form className="terms-form" id={`terms-${item.id}`} onSubmit={submit}>
          <div className="field">
            <label htmlFor={`units-${item.id}`}>Available</label>
            <input
              id={`units-${item.id}`}
              inputMode="numeric"
              autoComplete="off"
              value={draft.units}
              onChange={(e) => setDraft({ ...draft, units: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor={`minimum-${item.id}`}>Minimum payout (USD)</label>
            <input
              id={`minimum-${item.id}`}
              inputMode="decimal"
              autoComplete="off"
              value={draft.minimum}
              onChange={(e) => setDraft({ ...draft, minimum: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor={`cost-${item.id}`}>Estimated cost (USD)</label>
            <input
              id={`cost-${item.id}`}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Not set"
              value={draft.cost}
              onChange={(e) => setDraft({ ...draft, cost: e.target.value })}
            />
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={draft.handoff}
              onChange={(e) => setDraft({ ...draft, handoff: e.target.checked })}
            />
            <span>Shared pickup handoff confirmed</span>
          </label>
          <div className="actions">
            <button type="submit" className="button button--small">
              Save terms
            </button>
            <p className="hint">Saving changes clears approvals on the open bundle.</p>
          </div>
        </form>
      ) : null}
    </li>
  );
}

export function BusinessHome(props: Props) {
  const { view, deferred } = props;
  const [editing, setEditing] = useState<string | null>(null);
  const o = view.opportunity;
  const showOpportunity = o && !(deferred && o.stage === "needs_you");

  const editItem = (id: string) => {
    setEditing(id);
    requestAnimationFrame(() =>
      document.getElementById(`stock-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  };

  return (
    <div className="home">
      <header className="home-head">
        <div>
          <p className="eyebrow">{view.shop}</p>
          <h1 id="home-title" tabIndex={-1} className="home-title">
            {view.attention ? "One opportunity needs you" : view.status === "All caught up" ? "You’re all caught up" : view.status}
          </h1>
        </div>
        <ul className="goal-strip" aria-label="Your goals">
          {view.goals.map((goal) => (
            <li key={goal.key} className="goal">
              <p className="goal-title">{goal.title}</p>
              <p className="goal-detail">{goal.detail}</p>
              <Meter value={goal.meter} tone={goal.tone} />
              <p className={`goal-status goal-status--${goal.tone}`}>{goal.status}</p>
            </li>
          ))}
        </ul>
      </header>

      <div className="home-grid">
        <div className="home-main">
          <section className="card card--attention" aria-labelledby="attention-title">
            <div className="card-head">
              <h2 id="attention-title" className="card-title">
                Needs your attention
              </h2>
              {view.attention ? <span className="count">{view.attention}</span> : null}
            </div>

            {showOpportunity && o ? (
              <article className={`opportunity opportunity--${o.stage}`}>
                <div className="opp-top">
                  <span className={`chip chip--${o.stage}`}>{o.stageLabel}</span>
                  <span className="hint">{o.source}</span>
                </div>
                <h3 className="opp-title">{o.title}</h3>
                <p className="opp-when">{o.when}</p>

                <div className="agent-note">
                  <p className="agent-label">
                    <span className="agent-dot" aria-hidden="true" /> Agent · {o.recommendation}
                  </p>
                  <p>{o.explanation}</p>
                </div>

                {o.bundle.length ? (
                  <ul className="bundle-lines" aria-label="Items in this bundle">
                    {o.bundle.map((line) => (
                      <li key={line.name} className={line.yours ? "is-yours" : ""}>
                        <span>
                          {line.name}
                          <span className="hint"> · {line.yours ? "yours" : line.shop}</span>
                        </span>
                        <span>{line.price}</span>
                      </li>
                    ))}
                    {o.total ? (
                      <li className="bundle-total">
                        <span>{o.total}</span>
                      </li>
                    ) : null}
                  </ul>
                ) : null}

                {o.economics.length || o.checks.length ? (
                  <div className="opp-detail">
                    {o.economics.length ? (
                      <dl className="ledger">
                        {o.economics.map((row) => (
                          <div key={row.label} className={row.strong ? "ledger-total" : ""}>
                            <dt>{row.label}</dt>
                            <dd>{row.value}</dd>
                          </div>
                        ))}
                        {o.verdict ? <p className={`verdict verdict--${o.verdict.tone}`}>{o.verdict.text}</p> : null}
                      </dl>
                    ) : null}
                    {o.checks.length ? (
                      <div>
                        <p className="eyebrow">Checked against your terms</p>
                        <ul className="checks-list">
                          {o.checks.map((c) => (
                            <li key={c.label}>
                              <span className="check-mark" aria-hidden="true">
                                ✓
                              </span>
                              <span>
                                <strong>{c.label}</strong> {c.value}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {props.recovery}

                {o.partner ? <p className="opp-partner">{o.partner}</p> : null}
                {o.offerId ? <p className="hint">Your part: {o.handoff}</p> : null}

                {o.canDecide ? (
                  <div className="actions opp-actions">
                    <button type="button" className="button" onClick={props.onApprove}>
                      Approve this version
                    </button>
                    {o.offerId ? (
                      <button type="button" className="button button--quiet" onClick={() => editItem(o.offerId!)}>
                        Edit terms
                      </button>
                    ) : null}
                    <button type="button" className="button button--quiet" onClick={() => props.onDefer(true)}>
                      Defer
                    </button>
                    <button type="button" className="button button--text" onClick={props.onDecline}>
                      Decline
                    </button>
                  </div>
                ) : null}
              </article>
            ) : o && deferred ? (
              <div className="empty">
                <p className="empty-title">Deferred for now</p>
                <p>
                  You set this request aside on your screen. The customer and {view.shop === o.bundle[0]?.shop ? "your partner" : "the bakery"} still
                  see it waiting for your decision.
                </p>
                <button type="button" className="button button--quiet button--small" onClick={() => props.onDefer(false)}>
                  Bring it back
                </button>
              </div>
            ) : (
              <div className="empty">
                <p className="empty-title">{view.empty.title}</p>
                <p>{view.empty.text}</p>
              </div>
            )}
            <p className="form-error" role="alert">
              {props.problem ?? ""}
            </p>
          </section>

          {props.research}

          <section className="card" aria-labelledby="stock-title">
            <div className="card-head">
              <h2 id="stock-title" className="card-title">
                Inventory and terms
              </h2>
              <span className="chip chip--quiet">Private to {view.shop}</span>
            </div>
            <ul className="stock">
              {view.stock.map((item) => (
                <StockRow
                  key={item.id}
                  item={item}
                  editing={editing === item.id}
                  onEdit={(open) => setEditing(open ? item.id : null)}
                  onSave={(draft) => props.onSaveTerms(item.id, draft)}
                />
              ))}
            </ul>
          </section>
        </div>

        <aside className="home-side">
          {props.goalTool ? (
            <section className="card card--sage" aria-labelledby="goal-tool-title">
              <h2 id="goal-tool-title" className="card-title">
                Your goal
              </h2>
              {props.goalTool}
            </section>
          ) : null}

          {view.needed.length ? (
            <section className="card" aria-labelledby="needed-title">
              <h2 id="needed-title" className="card-title">
                Still needed
              </h2>
              <ul className="needed">
                {view.needed.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="card" aria-labelledby="activity-title">
            <h2 id="activity-title" className="card-title">
              Agent activity
            </h2>
            {view.activity.length ? (
              <ol className="activity">
                {view.activity.map((a) => (
                  <li key={a.key} className={`activity-item activity-item--${a.kind}`}>
                    <span className="activity-dot" aria-hidden="true" />
                    <span className="activity-text">{a.text}</span>
                    <span className="activity-time">{a.time}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="hint">Nothing yet. Your agent works when a customer, a partner or you change something.</p>
            )}
            <p className="hint">Runs when someone acts in BizBop. It does not work while every window is closed.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
