"use client";

import { type FormEvent, useState } from "react";
import type { AgentDeskView, GoalPreviewView, PartnerView } from "@/components/view";

// The florist's private agent tools inside the business home: goal in plain words (Claude),
// recovery options from the engine and partner research (Tavily). Display only. Nothing here
// sends a message, reserves stock or changes terms without the owner pressing a labeled button.

type AgentDeskProps = {
  view: AgentDeskView;
  goal: GoalPreviewView;
  partner: PartnerView;
  onAskGoal: (text: string) => void;
  onConfirmGoal: () => void;
  onCancelGoal: () => void;
  onManualGoal: (amount: string) => void;
  onVerifyCost: (offerId: string) => void;
  onFindPartner: () => void;
  onDismissPartner: () => void;
};

function Copy({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="button button--quiet button--small"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      {copied ? "Copied · nothing was sent" : label}
    </button>
  );
}

export function GoalTool({ view, goal, onAskGoal, onConfirmGoal, onCancelGoal, onManualGoal }: Pick<
  AgentDeskProps,
  "view" | "goal" | "onAskGoal" | "onConfirmGoal" | "onCancelGoal" | "onManualGoal"
>) {
  const [ask, setAsk] = useState("");
  const [manual, setManual] = useState(view.goalValue);
  const submitAsk = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ask.trim()) onAskGoal(ask.trim());
  };
  const submitManual = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onManualGoal(manual);
  };

  if (goal.state === "preview") {
    return (
      <div className="goal-preview" role="status">
        <p>
          <strong>Change your goal to {goal.amount}?</strong>
        </p>
        <dl className="compare">
          <div>
            <dt>Now</dt>
            <dd>{goal.before}</dd>
          </div>
          <div>
            <dt>After</dt>
            <dd>{goal.after}</dd>
          </div>
        </dl>
        <div className="actions">
          <button type="button" className="button button--small" onClick={onConfirmGoal}>
            Use {goal.amount}
          </button>
          <button type="button" className="button button--quiet button--small" onClick={onCancelGoal}>
            Keep {view.goal}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="goal-tool">
      <form className="inline-form" onSubmit={submitAsk}>
        <label htmlFor="goal-ask">Tell your agent in your own words</label>
        <div className="inline-row">
          <input
            id="goal-ask"
            autoComplete="off"
            maxLength={500}
            placeholder="I need to keep at least $11 a bouquet after costs"
            value={ask}
            onChange={(event) => setAsk(event.target.value)}
          />
          <button type="submit" className="button button--small" disabled={goal.state === "loading"}>
            {goal.state === "loading" ? "Reading…" : "Ask"}
          </button>
        </div>
      </form>
      {goal.message ? (
        <p className={goal.state === "error" ? "notice" : "hint"} role="status">
          {goal.message}
        </p>
      ) : null}
      <form className="inline-form" onSubmit={submitManual}>
        <label htmlFor="goal-manual">Or set the amount (USD per bouquet)</label>
        <div className="inline-row">
          <input
            id="goal-manual"
            inputMode="decimal"
            autoComplete="off"
            value={manual}
            onChange={(event) => setManual(event.target.value)}
          />
          <button type="submit" className="button button--quiet button--small">
            Preview
          </button>
        </div>
      </form>
    </div>
  );
}

export function RecoveryOptions({ view, onVerifyCost }: Pick<AgentDeskProps, "view" | "onVerifyCost">) {
  if (view.options.length === 0) return null;
  return (
    <div className="options-block">
      <p className="eyebrow">Ways this could still work · nothing changes until you choose</p>
      <ul className="options">
        {view.options.map((option) => (
          <li key={option.key} className="option">
            <p className="option-title">{option.title}</p>
            <p>{option.text}</p>
            {option.draft ? (
              <blockquote className="draft">
                <p>{option.draft}</p>
              </blockquote>
            ) : null}
            <div className="actions">
              {option.draft ? <Copy text={option.draft} label="Copy question for the bakery" /> : null}
              {option.verifyOfferId ? (
                <button
                  type="button"
                  className="button button--quiet button--small"
                  onClick={() => onVerifyCost(option.verifyOfferId!)}
                >
                  {option.verifyLabel}
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PartnerResearch({
  view,
  partner,
  onFindPartner,
  onDismissPartner,
}: Pick<AgentDeskProps, "view" | "partner" | "onFindPartner" | "onDismissPartner">) {
  if (!view.canProspect && partner.state === "idle") return null;
  return (
    <section className="card" aria-labelledby="partner-title">
      <div className="card-head">
        <h2 id="partner-title" className="card-title">
          Partner research
        </h2>
        <span className="chip chip--quiet">Research only</span>
      </div>
      {partner.state === "idle" ? (
        <>
          <p>
            Your agent can look for one Austin business whose customers also need flowers. It searches public pages
            with your category and city only, never your costs or goal.
          </p>
          <button type="button" className="button" onClick={onFindPartner}>
            Find a partner
          </button>
        </>
      ) : null}
      {partner.state === "loading" ? <p role="status">Reading public Austin pages…</p> : null}
      {partner.state === "message" ? (
        <>
          <p role="status">{partner.message}</p>
          {partner.links.length > 0 ? (
            <ul className="source-links">
              {partner.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noreferrer">
                    {link.name}
                  </a>{" "}
                  <span className="hint">· not verified</span>
                </li>
              ))}
            </ul>
          ) : null}
          {view.canProspect ? (
            <button type="button" className="button button--quiet button--small" onClick={onFindPartner}>
              Try again
            </button>
          ) : null}
        </>
      ) : null}
      {partner.state === "lead" ? (
        <div className="lead">
          <p className="chip chip--outline">Potential partner · has not asked for flowers or agreed to anything</p>
          <p className="option-title">{partner.lead.name}</p>
          <blockquote className="draft">
            <p>“{partner.lead.excerpt}”</p>
            <footer>
              <a href={partner.lead.url} target="_blank" rel="noreferrer">
                {partner.lead.host}
              </a>{" "}
              · read {partner.lead.retrieved}
            </footer>
          </blockquote>
          {partner.lead.restriction ? (
            <p>
              <strong>Their stated restriction:</strong> “{partner.lead.restriction}”
            </p>
          ) : (
            <p className="hint">No lead time or pickup rule was published. Ask before quoting.</p>
          )}
          <p>
            <strong>If it works:</strong> {partner.lead.economics}
          </p>
          <p className="hint">{partner.lead.note}</p>
          <p className="eyebrow">Draft introduction for you to review</p>
          <blockquote className="draft">
            <p>{partner.lead.draft}</p>
          </blockquote>
          <div className="actions">
            <Copy text={partner.lead.draft} label="Copy draft" />
            <button type="button" className="button button--quiet button--small" onClick={onDismissPartner}>
              Not a fit · don’t show again
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
