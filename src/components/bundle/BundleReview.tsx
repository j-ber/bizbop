"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Art } from "@/components/shared/illustrations";
import type { ReviewView } from "@/components/view";

type BundleReviewProps = {
  view: ReviewView;
  // Shown under the heading and tied to it. Used for the preview warning.
  notice: string | null;
  // When set, requesting and budget edits are off and this sentence says why.
  locked: string | null;
  budgetError: string | null;
  onEdit: () => void;
  onRequest: () => void;
  onBudget: (budget: string) => void;
};

const titles: Record<ReviewView["status"], string> = {
  proposed: "Two local shops, one pickup.",
  pending: "Two local shops, one pickup.",
  ready: "Both shops approved this proposal",
};

export function BundleReview({
  view,
  notice,
  locked,
  budgetError,
  onEdit,
  onRequest,
  onBudget,
}: BundleReviewProps) {
  const { proposal, status } = view;
  const [budget, setBudget] = useState(view.budget);

  // Follow the confirmed budget when a new version arrives.
  useEffect(() => {
    setBudget(view.budget);
  }, [view.budget]);

  // An edited but un-applied budget means the terms on screen are not the confirmed terms.
  const dirty = locked === null && budget.trim() !== view.budget;

  const submitBudget = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onBudget(budget);
  };

  return (
    <section className="review" aria-labelledby="review-title">
      <button type="button" className="back-link" onClick={onEdit}>
        ← Edit details
      </button>

      {/* The heading takes focus on entry. The notice follows it and is tied to it,
          so a warning is read and seen before any total. */}
      <h1
        id="review-title"
        tabIndex={-1}
        className="section-title"
        aria-describedby={notice ? "review-notice" : undefined}
      >
        {dirty ? titles.proposed : titles[status]}
      </h1>

      {notice ? (
        <p className="notice" id="review-notice">
          {notice}
        </p>
      ) : null}

      <p className="change-note" role="status">
        {view.changeNote ?? ""}
      </p>

      <div className="review-layout">
        <div className="review-items">
          <ul className="pair" aria-label="Items in this proposal">
            {proposal.items.map((item) => (
              <li key={item.id} className="pair-item">
                <div className="art-frame">
                  <Art name={item.art} />
                </div>
                <p className="pair-shop">{item.shop}</p>
                <p className="pair-name">{item.name}</p>
                <p className="pair-meta">
                  <span className="pair-price">{item.price}</span>
                  <span className="pair-quantity">{item.quantity}</span>
                </p>
              </li>
            ))}
          </ul>

          {locked ? null : (
            <form className="budget-form" onSubmit={submitBudget}>
              <div className="field">
                <label htmlFor="review-budget">Budget before tax (USD)</label>
                <input
                  id="review-budget"
                  inputMode="decimal"
                  autoComplete="off"
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                />
              </div>
              <button type="submit" className="button button--quiet button--small">
                Update budget
              </button>
              {dirty ? (
                <button
                  type="button"
                  className="button button--quiet button--small"
                  onClick={() => setBudget(view.budget)}
                >
                  Undo
                </button>
              ) : null}
              <p className="form-error" role="alert">
                {budgetError ?? ""}
              </p>
            </form>
          )}
        </div>

        <div className="summary">
          <p className="summary-total" aria-live="polite">
            {proposal.total} · {proposal.budgetNote}
          </p>

          <dl className="summary-facts">
            <div>
              <dt>Pickup</dt>
              <dd>
                {proposal.pickup.day} at {proposal.pickup.time}
              </dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>{proposal.pickup.place}</dd>
            </div>
            <div>
              <dt>Handoff</dt>
              <dd>{proposal.pickup.handoff}</dd>
            </div>
          </dl>

          {dirty ? (
            <p className="summary-state" role="status">
              <strong>Budget edited, not applied.</strong> Update the budget or undo the change. Requests, decisions
              and the pickup summary are hidden until then.
            </p>
          ) : null}

          {!dirty && status !== "proposed" ? (
            <ul className="decisions" aria-label="Shop decisions">
              {view.decisions.map((decision) => (
                <li key={decision.shop} className={decision.approved ? "decision decision--yes" : "decision"}>
                  <span className="decision-shop">{decision.shop}</span>
                  <span className="decision-state">{decision.approved ? "Approved" : "Waiting"}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {!dirty && status === "proposed" ? (
            <>
              <div className="actions">
                <button
                  type="button"
                  className="button"
                  onClick={onRequest}
                  disabled={locked !== null}
                  aria-describedby={locked ? "request-locked" : undefined}
                >
                  Request both items
                </button>
              </div>
              {locked ? (
                <p className="hint" id="request-locked">
                  {locked}
                </p>
              ) : (
                <p className="hint">Both shops must approve this exact version. Nothing is ordered or charged.</p>
              )}
            </>
          ) : null}

          {!dirty && status === "pending" ? (
            <p className="summary-state" role="status">
              Requested. Waiting for both shops to approve this version.
            </p>
          ) : null}

          {!dirty && status === "ready" ? (
            <p className="summary-state" role="status">
              <strong>Approved proposal.</strong> One pickup at the bakery. No payment has been taken and nothing is reserved.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
