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
import { useRequireAuth } from "@/lib/use-require-auth";
import { DataForm } from "@/blocks";

const { Button, Input, Label, Separator, Tabs, Empty } = UI;

const { Search, Check, X, ChevronRight, Trash, Edit, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const MAX_BOOKS_PER_SHELF = 50;

const SHELF = { id: "shf_7", name: "Winter reading 2026", created_at: "3 Nov 2026" };

const INITIAL_BOOKS = [
  {
    id: "bk_41",
    title: "The Bee Sting",
    author: "Paul Murray",
    is_read: false,
    added: "11 Dec 2026",
  },
  { id: "bk_40", title: "Orbital", author: "Samantha Harvey", is_read: true, added: "9 Dec 2026" },
  {
    id: "bk_39",
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    is_read: true,
    added: "7 Dec 2026",
  },
  { id: "bk_38", title: "The Wager", author: "David Grann", is_read: false, added: "5 Dec 2026" },
  { id: "bk_37", title: "Piranesi", author: "Susanna Clarke", is_read: true, added: "28 Nov 2026" },
  { id: "bk_36", title: "Trust", author: "Hernan Diaz", is_read: false, added: "22 Nov 2026" },
  {
    id: "bk_35",
    title: "A Fine Balance",
    author: "Rohinton Mistry",
    is_read: true,
    added: "14 Nov 2026",
  },
  {
    id: "bk_34",
    title: "Tomorrow, and Tomorrow, and Tomorrow",
    author: "Gabrielle Zevin",
    is_read: false,
    added: "6 Nov 2026",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const authStatus = useRequireAuth();
  const fg = brand.primaryColor;
  const accent = brand.accentColor;
  const muted = brand.neutralColor;
  const bg = brand.backgroundColor;
  const hairline = "rgba(23, 23, 23, 0.14)";
  const tint = "rgba(23, 23, 23, 0.06)";
  const lift = "rgba(0, 0, 0, 0.12) 0px 5px 10px 0px";

  const [books, setBooks] = React.useState(INITIAL_BOOKS);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [editingId, setEditingId] = React.useState(null);
  const [confirmId, setConfirmId] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const [formKey, setFormKey] = React.useState(0);
  const [newId, setNewId] = React.useState(null);
  const [listState, setListState] = React.useState("ready");
  const [synced, setSynced] = React.useState("2 minutes ago");
  const timer = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const refresh = () => {
    setListState("loading");
    timer.current = setTimeout(() => {
      setListState("ready");
      setSynced("just now");
    }, 900);
  };

  const readCount = books.filter((b) => b.is_read).length;
  const full = books.length >= MAX_BOOKS_PER_SHELF;

  const q = query.trim().toLowerCase();
  const filtered = books.filter((b) => {
    const byStatus = filter === "all" || (filter === "read" ? b.is_read : !b.is_read);
    const byText = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    return byStatus && byText;
  });

  const addBook = (values) => {
    const title = String(values.title || "").trim();
    const author = String(values.author || "").trim();
    if (!title || !author) return;
    if (full) {
      setNotice({
        kind: "error",
        text:
          'Shelf is full. "' +
          SHELF.name +
          '" already holds ' +
          MAX_BOOKS_PER_SHELF +
          " books, the most a shelf can take. Delete a book to make room.",
      });
      return;
    }
    const book = { id: "bk_" + (42 + formKey), title, author, is_read: false, added: "just now" };
    setBooks([book, ...books]);
    setNewId(book.id);
    setFormKey(formKey + 1);
    setNotice({ kind: "success", text: 'Added "' + title + '" to the top of ' + SHELF.name + "." });
  };

  const toggleRead = (book) => {
    setBooks(books.map((b) => (b.id === book.id ? { ...b, is_read: !b.is_read } : b)));
    setNotice({
      kind: "success",
      text: 'Marked "' + book.title + '" as ' + (book.is_read ? "not read" : "read") + ".",
    });
  };

  const saveEdit = (book, values) => {
    const title = String(values.title || "").trim();
    const author = String(values.author || "").trim();
    if (!title || !author) return;
    setBooks(books.map((b) => (b.id === book.id ? { ...b, title, author } : b)));
    setEditingId(null);
    setNotice({ kind: "success", text: 'Saved changes to "' + title + '".' });
  };

  const removeBook = (book) => {
    setBooks(books.filter((b) => b.id !== book.id));
    setConfirmId(null);
    setNotice({
      kind: "success",
      text:
        'Deleted "' +
        book.title +
        '". There is room for ' +
        (MAX_BOOKS_PER_SHELF - books.length + 1) +
        " more books on this shelf.",
    });
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setEditingId(null);
      setConfirmId(null);
    }
  };

  const bookFields = [
    { key: "title", label: "Title", required: true, placeholder: "Orbital" },
    { key: "author", label: "Author", required: true, placeholder: "Samantha Harvey" },
  ];

  const tabs = [
    { key: "all", label: "All " + books.length },
    { key: "unread", label: "Not read " + (books.length - readCount) },
    { key: "read", label: "Read " + readCount },
  ];

  if (authStatus !== "authenticated") return null;

  return (
    <div
      className="bk-shelf min-h-full"
      style={{ backgroundColor: bg, color: fg, fontFamily: brand.fontBody }}
      onKeyDown={onKeyDown}
    >
      <style>{`
        .bk-shelf :focus-visible { outline: 2px solid ${accent}; outline-offset: 2px; }
        @keyframes bkIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        @keyframes bkFade { from { opacity: 0; } to { opacity: 1; } }
        .bk-enter { animation: bkIn 300ms cubic-bezier(0.4, 0, 0.2, 1); }
        .bk-fade { animation: bkFade 200ms cubic-bezier(0.4, 0, 0.2, 1); }
        .bk-skel { animation: bkFade 300ms cubic-bezier(0.4, 0, 0.2, 1); }
        @media (prefers-reduced-motion: reduce) { .bk-enter, .bk-fade, .bk-skel { animation: none; } }
      `}</style>

      <div className="mx-auto w-full max-w-[1280px] px-5">
        <div className="mx-auto w-full max-w-3xl">
          <header className="pt-8">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-3" style={{ fontSize: 16, color: muted }}>
                <li>
                  <button
                    type="button"
                    className="rounded-full underline underline-offset-4 transition-colors duration-200"
                    style={{ color: muted }}
                    onClick={() => navigate("shelves")}
                  >
                    My shelves
                  </button>
                </li>
                <li aria-hidden="true">
                  <ChevronRight size={14} />
                </li>
                <li aria-current="page" style={{ color: fg }}>
                  {SHELF.name}
                </li>
              </ol>
            </nav>

            <h1
              className="mt-5 font-bold tracking-tight"
              style={{ fontFamily: brand.fontHeading, fontSize: 40, lineHeight: 1.1 }}
            >
              {SHELF.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p style={{ fontSize: 16, color: muted }}>
                Shelf started {SHELF.created_at}. {books.length} of {MAX_BOOKS_PER_SHELF} books,{" "}
                {readCount} read.
              </p>
              <div className="flex items-center gap-3">
                <span style={{ fontSize: 16, color: muted }}>
                  {listState === "loading" ? "Checking for changes" : "Synced " + synced}
                </span>
                <Button
                  variant="ghost"
                  className="h-11 rounded-full px-4"
                  onClick={refresh}
                  disabled={listState === "loading"}
                >
                  Refresh
                </Button>
              </div>
            </div>

            <div className="mt-5 flex h-6 w-full items-end gap-0.5" aria-hidden="true">
              {Array.from({ length: MAX_BOOKS_PER_SHELF }).map((_, i) => {
                const filledSpine = i < books.length;
                return (
                  <span
                    key={i}
                    className="flex-1 rounded-full transition-all duration-300"
                    style={{
                      height: filledSpine ? 55 + ((i * 29) % 45) + "%" : "34%",
                      backgroundColor: filledSpine ? accent : "transparent",
                      border: filledSpine ? "none" : "1px solid " + hairline,
                    }}
                  />
                );
              })}
            </div>
          </header>

          <section
            aria-labelledby="add-heading"
            className="mt-8 rounded-3xl p-8"
            style={{ border: "1px solid " + hairline, boxShadow: lift }}
          >
            <h2
              id="add-heading"
              className="font-semibold"
              style={{ fontFamily: brand.fontHeading, fontSize: 20 }}
            >
              Add a book
            </h2>
            <p className="mt-3" style={{ fontSize: 16, color: muted }}>
              Title and author are both required. A new book starts as not read and goes to the top
              of the shelf.
            </p>
            <div className="mt-5">
              {full ? (
                <div
                  className="rounded-3xl p-5"
                  style={{ border: "1px solid " + accent, backgroundColor: tint }}
                >
                  <p className="flex items-start gap-3" style={{ fontSize: 16 }}>
                    <AlertCircle size={18} aria-hidden="true" />
                    <span>
                      Shelf is full. {SHELF.name} holds {MAX_BOOKS_PER_SHELF} books, the most a
                      shelf can take. Delete a book below to free a slot.
                    </span>
                  </p>
                </div>
              ) : (
                <DataForm
                  key={"add-" + formKey}
                  fields={bookFields}
                  submitLabel="Add to shelf"
                  onSubmit={addBook}
                />
              )}
            </div>
          </section>

          <p className="sr-only" aria-live="polite">
            {notice ? notice.text : ""}
          </p>

          {notice ? (
            <div
              className="bk-fade mt-5 flex items-start justify-between gap-3 rounded-3xl p-5"
              style={{
                border: "1px solid " + (notice.kind === "error" ? accent : hairline),
                backgroundColor: tint,
              }}
            >
              <p className="flex items-start gap-3" style={{ fontSize: 16 }}>
                {notice.kind === "error" ? (
                  <AlertCircle size={18} aria-hidden="true" />
                ) : (
                  <CheckCircle size={18} aria-hidden="true" />
                )}
                <span>{notice.text}</span>
              </p>
              <button
                type="button"
                aria-label="Dismiss this message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                onClick={() => setNotice(null)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <section aria-labelledby="books-heading" className="mt-8">
            <h2
              id="books-heading"
              className="font-semibold"
              style={{ fontFamily: brand.fontHeading, fontSize: 30, lineHeight: 1.2 }}
            >
              Books, newest first
            </h2>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <Label htmlFor="book-search" style={{ fontSize: 16 }}>
                  Search this shelf
                </Label>
                <Input
                  id="book-search"
                  type="search"
                  className="mt-3 h-11 rounded-full"
                  placeholder="Title or author"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Tabs tabs={tabs} active={filter} onChange={setFilter} />
            </div>

            <div className="mt-5">
              {listState === "loading" ? (
                <ul role="list" className="bk-skel">
                  {[0, 1, 2, 3].map((i) => (
                    <li
                      key={i}
                      className="py-5"
                      style={{ borderTop: i === 0 ? "none" : "1px solid " + hairline }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="w-full space-y-3">
                          <div
                            className="h-5 rounded-full"
                            style={{ backgroundColor: tint, width: 60 - i * 7 + "%" }}
                          />
                          <div
                            className="h-4 rounded-full"
                            style={{ backgroundColor: tint, width: 36 - i * 4 + "%" }}
                          />
                        </div>
                        <div
                          className="h-11 w-24 shrink-0 rounded-full"
                          style={{ backgroundColor: tint }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : books.length === 0 ? (
                <Empty
                  title="This shelf has no books yet"
                  description={
                    "Add the first book above with its title and author. " +
                    SHELF.name +
                    " can hold up to " +
                    MAX_BOOKS_PER_SHELF +
                    " books."
                  }
                />
              ) : filtered.length === 0 ? (
                <Empty
                  title="Nothing on this shelf matches"
                  description={
                    (q
                      ? 'No book here matches "' + query.trim() + '"'
                      : "No book here is " + (filter === "read" ? "marked read" : "still unread")) +
                    ". Try another word, or show all " +
                    books.length +
                    " books."
                  }
                  action={
                    <Button
                      className="h-11 rounded-full px-5"
                      style={{ backgroundColor: accent, color: bg }}
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                    >
                      Show all books
                    </Button>
                  }
                />
              ) : (
                <ul role="list">
                  {filtered.map((book, i) => {
                    const editing = editingId === book.id;
                    const confirming = confirmId === book.id;
                    return (
                      <li
                        key={book.id}
                        className={book.id === newId ? "bk-enter" : undefined}
                        style={{ borderTop: i === 0 ? "none" : "1px solid " + hairline }}
                      >
                        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
                          <div className="min-w-0">
                            <h3 className="font-semibold leading-snug" style={{ fontSize: 18 }}>
                              {book.title}
                            </h3>
                            <p className="mt-1" style={{ fontSize: 16 }}>
                              {book.author}
                            </p>
                            <p className="mt-1" style={{ fontSize: 16, color: muted }}>
                              Added {book.added}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              aria-pressed={book.is_read}
                              aria-label={
                                'Mark "' +
                                book.title +
                                '" as ' +
                                (book.is_read ? "not read" : "read")
                              }
                              onClick={() => toggleRead(book)}
                              className="inline-flex h-11 items-center gap-2 rounded-full px-4 transition-colors duration-200"
                              style={
                                book.is_read
                                  ? { backgroundColor: accent, color: bg, fontSize: 16 }
                                  : { border: "1px solid " + hairline, color: fg, fontSize: 16 }
                              }
                            >
                              {book.is_read ? <Check size={16} aria-hidden="true" /> : null}
                              {book.is_read ? "Read" : "Not read"}
                            </button>

                            <button
                              type="button"
                              aria-label={'Edit "' + book.title + '"'}
                              title="Edit title and author"
                              aria-expanded={editing}
                              onClick={() => {
                                setConfirmId(null);
                                setEditingId(editing ? null : book.id);
                              }}
                              className="flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200"
                              style={{ border: "1px solid " + hairline }}
                            >
                              <Edit size={16} aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              aria-label={'Delete "' + book.title + '"'}
                              title="Delete this book"
                              onClick={() => {
                                setEditingId(null);
                                setConfirmId(confirming ? null : book.id);
                              }}
                              className="flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200"
                              style={{ border: "1px solid " + hairline }}
                            >
                              <Trash size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {editing ? (
                          <div
                            className="bk-fade mb-5 rounded-3xl p-5"
                            style={{ border: "1px solid " + hairline, backgroundColor: tint }}
                          >
                            <h4 className="font-semibold" style={{ fontSize: 16 }}>
                              Edit this book
                            </h4>
                            <p className="mt-3" style={{ fontSize: 16, color: muted }}>
                              Both title and author must stay filled in.
                            </p>
                            <div className="mt-5">
                              <DataForm
                                fields={bookFields}
                                defaultValues={{ title: book.title, author: book.author }}
                                submitLabel="Save changes"
                                onSubmit={(values) => saveEdit(book, values)}
                              />
                            </div>
                            <Button
                              variant="ghost"
                              className="mt-3 h-11 rounded-full px-4"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel editing
                            </Button>
                          </div>
                        ) : null}

                        {confirming ? (
                          <div
                            role="alertdialog"
                            aria-label={"Confirm deleting " + book.title}
                            className="bk-fade mb-5 flex flex-col gap-3 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between"
                            style={{ border: "1px solid " + accent, boxShadow: lift }}
                          >
                            <p style={{ fontSize: 16 }}>
                              Delete &ldquo;{book.title}&rdquo; from this shelf? This cannot be
                              undone.
                            </p>
                            <div className="flex shrink-0 gap-2">
                              <Button
                                variant="secondary"
                                className="h-11 rounded-full px-4"
                                onClick={() => setConfirmId(null)}
                              >
                                Keep it
                              </Button>
                              <Button
                                className="h-11 rounded-full px-4"
                                style={{ backgroundColor: accent, color: bg }}
                                onClick={() => removeBook(book)}
                              >
                                Delete book
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {listState === "ready" && filtered.length > 0 ? (
              <p className="mt-5" style={{ fontSize: 16, color: muted }}>
                Showing {filtered.length} of {books.length} books on this shelf.
              </p>
            ) : null}
          </section>

          <footer className="mt-32 pb-32">
            <Separator />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p style={{ fontSize: 16, color: muted }}>
                book nextjs django. Only you can see this shelf, and every shelf holds up to{" "}
                {MAX_BOOKS_PER_SHELF} books.
              </p>
              <Button
                variant="secondary"
                className="h-11 rounded-full px-5"
                onClick={() => navigate("shelves")}
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back to my shelves
              </Button>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
