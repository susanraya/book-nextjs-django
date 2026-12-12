// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
"use client";
// Generated screens hold state and handle events, which a server component
// cannot do. Next.js renders on the server unless a module says otherwise.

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

const { Plus, User, AlertCircle, CheckCircle, X } = Icons;

const USER_EMAIL = "susan.raya@quorq.ai";
const MAX_LEN = 100;

const FG = "#000000";
const MUTED = "#737373";
const HAIR = "rgba(0,0,0,0.12)";
const SURFACE = "#fafafa";

export default function Screen() {
  const navigate = useNavigate();
  const authStatus = useRequireAuth();
  const [shelves, setShelves] = React.useState([]);
  const [listState, setListState] = React.useState("loading");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState(null);
  const [signingOut, setSigningOut] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(null);
  const [deletingId, setDeletingId] = React.useState(null);

  const createRef = React.useRef(null);

  const loadShelves = React.useCallback(async () => {
    setListState("loading");
    try {
      const { data } = await api.GET("/shelves");
      if (data) {
        setShelves(data.shelves);
        setListState("ready");
      } else {
        setListState("error");
      }
    } catch {
      setListState("error");
    }
  }, []);

  React.useEffect(() => {
    if (authStatus === "authenticated") {
      void loadShelves();
    }
  }, [authStatus, loadShelves]);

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

  function clientValidate(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Provide a valid name of at most 100 characters.";
    if (trimmed.length > MAX_LEN) return "Provide a valid name of at most 100 characters.";
    return null;
  }

  async function createShelf(e) {
    e.preventDefault();
    const problem = clientValidate(name);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    const trimmed = name.trim();
    try {
      const {
        data,
        error: apiError,
        response,
      } = await api.POST("/shelves", {
        body: { name: trimmed },
      });
      if (data) {
        setShelves((prev) => [data, ...prev]);
        setName("");
        setNotice("Shelf " + data.name + " created.");
        setError(null);
      } else if (response && response.status === 409) {
        setError("You already have a shelf with this name.");
      } else if (response && response.status === 400) {
        setError(
          (apiError && apiError.message) || "Provide a valid name of at most 100 characters.",
        );
      } else {
        setError("Something went wrong creating your shelf. Try again.");
      }
    } catch {
      setError("Something went wrong creating your shelf. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteShelf(shelfId) {
    setDeleteError(null);
    setDeletingId(shelfId);
    try {
      const { data, response } = await api.DELETE("/shelves/{shelf_id}", {
        params: { path: { shelf_id: String(shelfId) } },
      });
      if (data) {
        setShelves((prev) => prev.filter((s) => s.id !== shelfId));
        setNotice(null);
      } else if (response && response.status === 404) {
        setShelves((prev) => prev.filter((s) => s.id !== shelfId));
      } else {
        setDeleteError("Something went wrong deleting your shelf. Try again.");
      }
    } catch {
      setDeleteError("Something went wrong deleting your shelf. Try again.");
    } finally {
      setDeletingId(null);
    }
  }

  const items = shelves.map((s) => ({
    id: s.id,
    title: s.name,
  }));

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
      </header>

      <div style={{ borderTop: "1px solid " + HAIR }} />

      {authStatus === "authenticated" ? (
        <>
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
                  ref={createRef}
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
                  role="alert"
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

            {deleteError ? (
              <p
                role="alert"
                className="bk-enter mb-5 flex items-start gap-3 text-[16px] font-medium leading-relaxed"
                style={{ color: FG }}
              >
                <AlertCircle size={18} aria-hidden="true" className="mt-1 shrink-0" />
                <span>{deleteError}</span>
              </p>
            ) : null}

            {listState === "ready" && shelves.length === 0 ? (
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
                state={listState}
                emptyText="No shelves yet."
                onItemClick={() => navigate("shelves-shelf-id")}
                actions={[{ key: "delete", label: deletingId ? "Deleting..." : "Delete" }]}
                onAction={(key, item) => {
                  if (key === "delete" && !deletingId) void deleteShelf(item.id);
                }}
              />
            )}
          </section>
        </>
      ) : null}

      <footer className="mt-28 pt-8" style={{ borderTop: "1px solid " + HAIR }}>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <p className="text-[30px] font-bold tracking-tight">book nextjs django</p>
          <p
            className="max-w-[420px] text-[16px] leading-relaxed md:text-right"
            style={{ color: MUTED }}
          >
            Shelves are stored against your account only, so no one else can open them.
          </p>
        </div>
      </footer>
    </div>
  );
}
