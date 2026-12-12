"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Account, accountIds, accounts, disclosure } from "@/components/accounts";

type Props = { account: Account; attention: number; onReset: () => void; children: ReactNode };

// Product header for one signed-in sample account. Switching accounts and resetting the sample
// data live in the account menu, next to the one disclosure about what these accounts are.
export function AppShell({ account, attention, onReset, children }: Props) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menu.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={`shell shell--${account.id}`}>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label="BizBop, all accounts">
          BizBop
        </Link>
        <p className="topbar-context">
          {account.id === "buyer" ? "Shopping in East Austin" : `${account.business} · ${account.kind}`}
          {attention ? <span className="count count--small">{attention}</span> : null}
        </p>
        <div className="account" ref={menu}>
          <button
            type="button"
            className="account-button"
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`avatar avatar--${account.tone}`} aria-hidden="true">
              {account.initials}
            </span>
            <span className="account-name">{account.person}</span>
            <span aria-hidden="true" className="caret">
              ▾
            </span>
          </button>
          {open ? (
            <div className="account-menu" role="menu">
              <p className="account-menu-label">Signed in as</p>
              <p className="account-menu-who">
                {account.person}
                <span className="hint"> · {account.id === "buyer" ? "Customer" : account.business}</span>
              </p>
              <p className="account-menu-label">Switch account</p>
              <ul className="account-menu-list">
                {accountIds
                  .filter((id) => id !== account.id)
                  .map((id) => (
                    <li key={id}>
                      <Link role="menuitem" href={`/${id}`}>
                        <span className={`avatar avatar--small avatar--${accounts[id].tone}`} aria-hidden="true">
                          {accounts[id].initials}
                        </span>
                        {accounts[id].person}
                        <span className="hint"> · {accounts[id].kind}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
              <p className="account-menu-note">{disclosure}</p>
              <button type="button" role="menuitem" className="button button--text button--small" onClick={onReset}>
                Reset sample data
              </button>
            </div>
          ) : null}
        </div>
      </header>
      {children}
    </div>
  );
}
