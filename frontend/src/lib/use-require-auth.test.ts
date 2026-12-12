import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useRequireAuth } from "./use-require-auth";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
  },
}));

const getSessionTokenMock = vi.fn();
const clearSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  getSessionToken: () => getSessionTokenMock(),
  clearSessionToken: (...args: unknown[]) => clearSessionTokenMock(...args),
}));

beforeEach(() => {
  navigateMock.mockReset();
  getMock.mockReset();
  getSessionTokenMock.mockReset();
  clearSessionTokenMock.mockReset();
});

describe("useRequireAuth", () => {
  it("[AC-009] redirects to sign-in without calling the API when there is no stored session", async () => {
    getSessionTokenMock.mockReturnValue(null);

    const { result } = renderHook(() => useRequireAuth());

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("sign-in");
    });
    expect(getMock).not.toHaveBeenCalled();
    expect(result.current).toBe("checking");
  });

  it("[AC-009] redirects to sign-in and clears the token when GET /auth/me is rejected", async () => {
    getSessionTokenMock.mockReturnValue("a-stale-token");
    getMock.mockResolvedValue({
      data: undefined,
      error: { code: "unauthenticated", message: "Session has ended." },
      response: { status: 401 },
    });

    const { result } = renderHook(() => useRequireAuth());

    await waitFor(() => {
      expect(clearSessionTokenMock).toHaveBeenCalled();
    });
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
    expect(result.current).toBe("checking");
  });

  it("[AC-009] reports authenticated once GET /auth/me confirms the session, without redirecting", async () => {
    getSessionTokenMock.mockReturnValue("a-valid-token");
    getMock.mockResolvedValue({
      data: { email: "reader@example.com" },
      error: undefined,
      response: { status: 200 },
    });

    const { result } = renderHook(() => useRequireAuth());

    await waitFor(() => {
      expect(result.current).toBe("authenticated");
    });
    expect(navigateMock).not.toHaveBeenCalled();
    expect(clearSessionTokenMock).not.toHaveBeenCalled();
  });
});
