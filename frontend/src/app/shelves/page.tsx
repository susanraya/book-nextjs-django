// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
"use client";
// Generated screens hold state and handle events, which a server component
// cannot do. Next.js renders on the server unless a module says otherwise.

/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";
import { useRequireAuth } from "@/lib/use-require-auth";
import { DataList } from "@/blocks";

const { Button, Input, Label, Empty } = UI;

const { Plus, X, User, Trash, AlertCircle, CheckCircle } = Icons;

const USER_EMAIL = "susan.raya@quorq.ai";
const MAX_BOOKS_PER_SHELF = 50;
const MAX_LEN = 100;

const FG = "#000000";
const MUTED = "#737373";
const HAIR = "rgba(0,0,0,0.12)";
const SURFACE = "#fafafa";

const INITIAL_SHELVES = [
  { id: "sh_41", name: "Winter nonfiction", books: 12, last: "The Wager", created: "2 Dec 2026" },
  { id: "sh_38", name: "Read in 2026", books: 41, last: "Orbital", created: "20 Nov 2026" },
  { id: "sh_36", name: "Borrowed from Dad", books: 0, last: null, created: "14 Nov 2026" },
  { id: "sh_33", name: "Poetry, slowly", books: 7, last: "Rapture", created: "30 Oct 2026" },
  {
    id: "sh_27",
    name: "Night shift paperbacks",
    books: 50,
    last: "The Silver Bone",
    created: "18 Sep 2026",
  },
  {
    id: "sh_19",
    name: "Kitchen and garden",
    books: 23,
    last: "Salt Fat Acid Heat",
    created: "5 Aug 2026",
  },
  { id: "sh_12", name: "Reread someday", books: 5, last: "Piranesi", created: "11 Jul 2026" },
];

export default function Screen() {
  const navigate = useNavigate();
  const authStatus = useRequireAuth();
  const [shelves, setShelves] = React.useState(INITIAL_SHELVES);
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState(null);
  const [panel, setPanel] = React.useState(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [renameError, setRenameError] = React.useState(null);
  const [synced, setSynced] = React.useState("4 minutes ago");
  const [signingOut, setSigningOut] = React.useState(false);

  const timer = React.useRef(null);
  const createRef = React.useRef(null);
  const renameRef = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (panel && panel.type === "rename" && renameRef.current) renameRef.current.focus();
  }, [panel]);

  async function signOut() {
    setSigningOut(true);
    try {
      await api.POST("/auth/logout", {});
    } finally {
      clearSessionToken();
      setSigningOut(false);
      navigate("sign-in");
    }
  }

  const target = panel ? shelves.find((s) => s.id === panel.id) : null;
  const totalBooks = shelves.reduce((n, s) => n + s.books, 0);
  const atCapacity = shelves.filter((s) => s.books >= MAX_BOOKS_PER_SHELF).length;

  function validate(value, exceptId) {
    const trimmed = value.trim();
    if (!trimmed) return "Give the shelf a name. Anything up to 100 characters works.";
    if (trimmed.length > MAX_LEN) {
      return "That name is " + trimmed.length + " characters. Shelf names stop at 100.";
    }
    const clash = shelves.find(
      (s) => s.id !== exceptId && s.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (clash) return "That name is taken. You already keep a shelf called " + clash.name + ".";
    return null;
  }

  function createShelf(e) {
    e.preventDefault();
    const problem = validate(name, null);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    const trimmed = name.trim();
    timer.current = setTimeout(() => {
      setShelves((prev) => [
        {
          id: "sh_" + (50 + prev.length),
          name: trimmed,
          books: 0,
          last: null,
          created: "12 Dec 2026",
        },
        ...prev,
      ]);
      setName("");
      setBusy(false);
      setSynced("just now");
      setNotice("Shelf " + trimmed + " created. Open it to add the first book.");
    }, 450);
  }

  function saveRename(e) {
    e.preventDefault();
    const problem = validate(renameValue, panel.id);
    if (problem) {
      setRenameError(problem);
      return;
    }
    const trimmed = renameValue.trim();
    const was = target.name;
    setShelves((prev) => prev.map((s) => (s.id === panel.id ? { ...s, name: trimmed } : s)));
    setPanel(null);
    setRenameError(null);
    setSynced("just now");
    setNotice(was + " is now called " + trimmed + ".");
  }

  function deleteShelf() {
    const gone = target;
    setShelves((prev) => prev.filter((s) => s.id !== gone.id));
    setPanel(null);
    setSynced("just now");
    setNotice(
      gone.books > 0
        ? gone.name + " deleted, along with the " + gone.books + " books on it."
        : gone.name + " deleted. It held no books.",
    );
  }

  const items = shelves.map((s) => ({
    id: s.id,
    title: s.name,
    subtitle:
      s.books === 0
        ? "No books yet"
        : s.books + " of " + MAX_BOOKS_PER_SHELF + " books. Last added: " + s.last,
    meta: "Created " + s.created,
    badge: s.books >= MAX_BOOKS_PER_SHELF ? "Full" : undefined,
  }));

  if (authStatus !== "authenticated") return null;

  return (
    <div
      className="mx-auto w-full max-w-[1280px] px-4 md:px-8 pb-8"
      style={{ fontFamily: brand.fontBody, backgroundColor: SURFACE, color: FG }}
    >
      <style>{`
        .bk-enter { animation: bkIn 300ms cubic-bezier(0.4,0,0.2,1) both; }
        @keyframes bkIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        .bk-focus:focus-visible { outline: 2px solid ${FG}; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .bk-enter { animation: none; } }
      `}</style>

      <header className="pt-8 pb-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h1 className="text-[40px] md:text-[72px] font-bold tracking-tighter leading-[0.9]">
            Shelves.
          </h1>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="text-[18px] leading-relaxed md:text-right" style={{ color: MUTED }}>
              Only you can see these. Signed in as {USER_EMAIL}.
            </p>
            <button
              type="button"
              data-testid="sign-out-btn"
              onClick={signOut}
              disabled={signingOut}
              className="bk-focus inline-flex min-h-[44px] items-center gap-3 rounded-full px-5 text-[16px] font-medium transition-colors duration-200 hover:bg-black/5"
              style={{ border: "1px solid " + HAIR, color: FG, opacity: signingOut ? 0.6 : 1 }}
            >
              <User size={16} aria-hidden="true" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>

        <p className="mt-5 text-[18px] tabular-nums" style={{ color: MUTED }}>
          <span style={{ color: FG }} className="font-semibold">
            {shelves.length} shelves
          </span>
          {", "}
          {totalBooks} books kept, {atCapacity} shelf at capacity. Last change {synced}.
        </p>
      </header>

      <div style={{ borderTop: "1px solid " + HAIR }} />

      <section aria-labelledby="new-shelf-heading" className="pt-8">
        <h2 id="new-shelf-heading" className="text-[30px] font-bold tracking-tight">
          Start a shelf
        </h2>
        <form onSubmit={createShelf} className="mt-5 max-w-[640px]" noValidate>
          <div className="flex items-baseline justify-between gap-3">
            <Label htmlFor="shelf-name" className="text-[16px] font-medium">
              Shelf name
            </Label>
            <span
              className="text-[16px] tabular-nums"
              style={{ color: name.trim().length > MAX_LEN ? FG : MUTED }}
            >
              {name.trim().length}/100
            </span>
          </div>
          <p className="mt-3 text-[16px] leading-relaxed" style={{ color: MUTED }}>
            Up to 100 characters, and different from your other shelf names.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input
              id="shelf-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Essays for the train"
              aria-invalid={error ? "true" : undefined}
              aria-describedby={error ? "shelf-name-error" : undefined}
              className="bk-focus h-[52px] flex-1 rounded-full px-5 text-[20px]"
              style={{ borderColor: error ? FG : HAIR, borderWidth: 1 }}
            />
            <Button
              type="submit"
              disabled={busy}
              className="bk-focus h-[52px] rounded-full px-8 text-[18px] font-medium transition-opacity duration-200"
              style={{
                backgroundColor: brand.primaryColor,
                color: SURFACE,
                opacity: busy ? 0.6 : 1,
              }}
            >
              {busy ? "Creating..." : "Create shelf"}
            </Button>
          </div>
          {error ? (
            <p
              id="shelf-name-error"
              className="bk-enter mt-3 flex items-start gap-3 text-[16px] font-medium leading-relaxed"
              style={{ color: FG }}
            >
              <AlertCircle size={18} aria-hidden="true" className="mt-1 shrink-0" />
              <span>{error}</span>
            </p>
          ) : null}
        </form>
      </section>

      <section aria-labelledby="all-shelves-heading" className="pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
          <h2 id="all-shelves-heading" className="text-[30px] font-bold tracking-tight">
            All shelves
          </h2>
          <p className="text-[16px] tabular-nums" style={{ color: MUTED }}>
            Newest first
          </p>
        </div>

        {notice ? (
          <div
            role="status"
            className="bk-enter mb-5 flex items-start justify-between gap-3 rounded-[16px] p-4"
            style={{ border: "1px solid " + FG }}
          >
            <p className="flex items-start gap-3 text-[16px] leading-relaxed">
              <CheckCircle size={18} aria-hidden="true" className="mt-1 shrink-0" />
              <span>{notice}</span>
            </p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss this message"
              className="bk-focus -m-2 flex h-[44px] w-[44px] items-center justify-center rounded-full transition-colors duration-200 hover:bg-black/5"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {panel && target ? (
          <div
            className="bk-enter mb-5 rounded-[16px] p-5"
            style={{ border: "1px solid " + HAIR, backgroundColor: "rgba(0,0,0,0.03)" }}
            role={panel.type === "delete" ? "alertdialog" : "group"}
            aria-label={
              panel.type === "delete" ? "Confirm deleting " + target.name : "Rename " + target.name
            }
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setPanel(null);
                setRenameError(null);
              }
            }}
          >
            {panel.type === "rename" ? (
              <form onSubmit={saveRename} noValidate>
                <Label htmlFor="rename-field" className="text-[16px] font-medium">
                  New name for {target.name}
                </Label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="rename-field"
                    ref={renameRef}
                    value={renameValue}
                    onChange={(e) => {
                      setRenameValue(e.target.value);
                      if (renameError) setRenameError(null);
                    }}
                    aria-invalid={renameError ? "true" : undefined}
                    aria-describedby={renameError ? "rename-error" : undefined}
                    className="bk-focus h-[48px] flex-1 rounded-full px-5 text-[18px]"
                    style={{ borderColor: renameError ? FG : HAIR, borderWidth: 1 }}
                  />
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      className="bk-focus h-[48px] rounded-full px-5 text-[16px]"
                      style={{ backgroundColor: brand.primaryColor, color: SURFACE }}
                    >
                      Save name
                    </Button>
                    <button
                      type="button"
                      onClick={() => setPanel(null)}
                      className="bk-focus h-[48px] rounded-full px-5 text-[16px] transition-colors duration-200 hover:bg-black/5"
                      style={{ border: "1px solid " + HAIR }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                {renameError ? (
                  <p
                    id="rename-error"
                    className="bk-enter mt-3 flex items-start gap-3 text-[16px] font-medium leading-relaxed"
                  >
                    <AlertCircle size={18} aria-hidden="true" className="mt-1 shrink-0" />
                    <span>{renameError}</span>
                  </p>
                ) : null}
              </form>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[16px] leading-relaxed">
                  Delete {target.name}?{" "}
                  {target.books > 0
                    ? "The " + target.books + " books on it go too, and this cannot be undone."
                    : "It holds no books. This cannot be undone."}
                </p>
                <div className="flex shrink-0 gap-3">
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    className="bk-focus h-[44px] rounded-full px-5 text-[16px] transition-colors duration-200 hover:bg-black/5"
                    style={{ border: "1px solid " + HAIR }}
                  >
                    Keep shelf
                  </button>
                  <Button
                    onClick={deleteShelf}
                    className="bk-focus h-[44px] rounded-full px-5 text-[16px]"
                    style={{ backgroundColor: brand.primaryColor, color: SURFACE }}
                  >
                    <Trash size={16} aria-hidden="true" /> Delete shelf
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {shelves.length === 0 ? (
          <Empty
            title="No shelves yet"
            description="A shelf is just a name: Bedside, Borrowed, Finished in 2026. Name your first one above and it will show up here."
            action={
              <Button
                onClick={() => createRef.current && createRef.current.focus()}
                className="bk-focus h-[48px] rounded-full px-5 text-[16px]"
                style={{ backgroundColor: brand.primaryColor, color: SURFACE }}
              >
                <Plus size={16} aria-hidden="true" /> Name your first shelf
              </Button>
            }
          />
        ) : (
          <DataList
            items={items}
            searchable
            state="ready"
            emptyText="No shelf matches that name. Try fewer letters, or start a new shelf above."
            actions={[
              { key: "rename", label: "Rename" },
              { key: "delete", label: "Delete" },
            ]}
            onAction={(key, item) => {
              setNotice(null);
              setRenameError(null);
              if (key === "rename") {
                setRenameValue(item.title);
                setPanel({ type: "rename", id: item.id });
              } else {
                setPanel({ type: "delete", id: item.id });
              }
            }}
            onItemClick={(item) => navigate("shelves-shelf-id")}
          />
        )}
      </section>

      <footer className="mt-28 pt-8" style={{ borderTop: "1px solid " + HAIR }}>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <p className="text-[30px] font-bold tracking-tight">book nextjs django</p>
          <p
            className="max-w-[420px] text-[16px] leading-relaxed md:text-right"
            style={{ color: MUTED }}
          >
            Every shelf holds up to {MAX_BOOKS_PER_SHELF} books. Shelves and books are stored
            against your account only, so no one else can open them.
          </p>
        </div>
      </footer>
    </div>
  );
}
