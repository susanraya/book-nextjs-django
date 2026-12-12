import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-base text-red-600",
    field: "flex flex-col gap-3",
    form: "flex flex-col gap-5",
    input:
      "h-12 w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    label: "text-base font-medium text-[var(--brand-fg)]",
    link: "rounded-full text-base text-[var(--brand-fg-muted)] underline underline-offset-4 transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:text-[var(--brand-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    notice: "text-base text-[var(--brand-fg-muted)] mt-5",
    root: "mx-auto w-full max-w-[480px] bg-[var(--brand-surface)] rounded-[var(--brand-radius)] border border-[var(--brand-border)] p-8 shadow-[rgba(0,0,0,0.12)_0px_5px_10px_0px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-3 pt-5 mt-5 border-t border-[var(--brand-border)]",
    ssoButton:
      "h-12 w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-base font-medium text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    submit:
      "h-12 w-full rounded-full bg-[var(--brand-primary)] px-8 text-base font-semibold text-[var(--brand-bg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none",
    title:
      "text-[40px] leading-tight font-bold tracking-tight text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)] mb-8",
  },
  DataForm: {
    actions: "flex items-center justify-end gap-4 pt-8 border-t border-[var(--brand-border)]",
    checkbox:
      "h-5 w-5 rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] text-[var(--brand-primary)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    error: "text-base text-red-600",
    field: "flex flex-col gap-3",
    input:
      "h-12 w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    label: "text-base font-medium text-[var(--brand-fg)]",
    notice: "text-base text-[var(--brand-fg-muted)]",
    root: "mx-auto w-full max-w-[1280px] bg-[var(--brand-surface)] rounded-[var(--brand-radius)] border border-[var(--brand-border)] p-8 font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)] flex flex-col gap-5",
    select:
      "h-12 w-full rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-base text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    submit:
      "h-12 rounded-full bg-[var(--brand-primary)] px-8 text-base font-semibold text-[var(--brand-bg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none",
    textarea:
      "w-full min-h-32 rounded-[var(--brand-radius)] border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 py-4 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
  },
  DataList: {
    action:
      "h-12 rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-base font-medium text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-primary)] hover:text-[var(--brand-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    badge:
      "inline-flex items-center rounded-full bg-[var(--brand-accent)] px-3 py-1 text-base text-[var(--brand-bg)]",
    empty: "py-32 text-center text-lg text-[var(--brand-fg-muted)]",
    error: "text-base text-red-600",
    image: "h-20 w-20 shrink-0 rounded-full object-cover bg-[var(--brand-hover)]",
    item: "flex items-center gap-5 rounded-[var(--brand-radius)] border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5 transition-colors duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-hover)] hover:shadow-[rgba(0,0,0,0.12)_0px_5px_10px_0px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    itemMeta: "ml-auto text-base text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-base text-[var(--brand-fg-muted)]",
    itemTitle:
      "text-xl font-semibold text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "flex flex-col gap-5",
    root: "mx-auto w-full max-w-[1280px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)] flex flex-col gap-8",
    search:
      "h-12 w-full max-w-[320px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    skeleton:
      "h-20 w-full animate-pulse rounded-[var(--brand-radius)] bg-[var(--brand-hover)] motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-5 py-4 text-base text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)]",
    empty: "px-5 py-32 text-center text-lg text-[var(--brand-fg-muted)]",
    error: "px-5 py-5 text-base text-red-600",
    filter:
      "h-12 rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-base text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    head: "border-b border-[var(--brand-border)]",
    headCell:
      "px-5 py-4 text-left text-base font-semibold text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "h-12 min-w-12 rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 text-base text-[var(--brand-fg)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-primary)] hover:text-[var(--brand-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    pagination: "flex items-center justify-end gap-3 pt-8",
    root: "w-full max-w-[1280px] mx-auto bg-[var(--brand-surface)] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)] rounded-[var(--brand-radius)] border border-[var(--brand-border)] p-8",
    row: "border-b border-[var(--brand-border)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    search:
      "h-12 w-full max-w-[320px] rounded-full border border-[var(--brand-border)] bg-[var(--brand-bg)] px-5 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
    skeleton:
      "h-5 w-full animate-pulse rounded-full bg-[var(--brand-hover)] my-3 motion-reduce:animate-none",
    table: "w-full border-collapse text-base",
    toolbar: "flex flex-wrap items-center justify-between gap-4 mb-5",
  },
};
