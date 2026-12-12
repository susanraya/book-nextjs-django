import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => "/",
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

const clearSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  clearSessionToken: (...args: unknown[]) => clearSessionTokenMock(...args),
  getSessionToken: () => null,
  setSessionToken: () => {},
}));

beforeEach(() => {
  pushMock.mockReset();
  postMock.mockReset();
  clearSessionTokenMock.mockReset();
});

describe("Sign out from My shelves", () => {
  it("[AC-007] calls logout, clears the session and returns to the sign-in page", async () => {
    const user = userEvent.setup();
    postMock.mockResolvedValue({
      data: { success: true },
      error: undefined,
      response: { status: 200 },
    });

    render(<Page />);

    await user.click(screen.getByTestId("sign-out-btn"));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/auth/logout", {});
    });
    expect(clearSessionTokenMock).toHaveBeenCalled();
    expect(pushMock).toHaveBeenCalledWith("/sign-in");
  });

  it("[AC-008] clears the session and navigates to sign-in even when the logout call errors", async () => {
    const user = userEvent.setup();
    postMock.mockResolvedValue({
      data: undefined,
      error: { code: "unauthenticated", message: "Session already ended." },
      response: { status: 401 },
    });

    render(<Page />);

    await user.click(screen.getByTestId("sign-out-btn"));

    await waitFor(() => {
      expect(clearSessionTokenMock).toHaveBeenCalled();
    });
    expect(pushMock).toHaveBeenCalledWith("/sign-in");
  });
});
