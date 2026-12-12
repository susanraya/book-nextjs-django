import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("session token storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.resetModules();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("[AC-013] has no session token until one is stored, so no bearer is sent by default", async () => {
    const { getSessionToken } = await import("./api");
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-011] stores and returns the session token set after sign-in", async () => {
    const { getSessionToken, setSessionToken } = await import("./api");
    const token = crypto.randomUUID();

    setSessionToken(token);

    expect(getSessionToken()).toBe(token);
    expect(window.localStorage.getItem("session_token")).toBe(token);
  });

  it("[AC-012] no longer returns the token once it has been cleared on sign-out", async () => {
    const { clearSessionToken, getSessionToken, setSessionToken } = await import("./api");
    setSessionToken(crypto.randomUUID());

    clearSessionToken();

    expect(getSessionToken()).toBeNull();
  });

  it("[AC-013] reads and writes the token via storage, never via a cookie", async () => {
    const { setSessionToken } = await import("./api");
    const token = crypto.randomUUID();

    setSessionToken(token);

    expect(document.cookie).toBe("");
    expect(window.localStorage.getItem("session_token")).toBe(token);
  });

  it("does not throw when localStorage access fails", async () => {
    const { clearSessionToken, getSessionToken, setSessionToken } = await import("./api");
    const spy = vi.spyOn(window.localStorage.__proto__, "getItem").mockImplementation(() => {
      throw new Error("unavailable");
    });

    expect(() => getSessionToken()).not.toThrow();
    expect(getSessionToken()).toBeNull();

    spy.mockRestore();
    expect(() => setSessionToken("x")).not.toThrow();
    expect(() => clearSessionToken()).not.toThrow();
  });
});
