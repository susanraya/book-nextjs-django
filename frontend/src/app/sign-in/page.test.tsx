import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {} }),
  usePathname: () => "/",
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

const setSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  setSessionToken: (...args: unknown[]) => setSessionTokenMock(...args),
}));

function validPassword() {
  // Random at run time: never a literal credential.
  return `Pw-${crypto.randomUUID()}`;
}

beforeEach(() => {
  postMock.mockReset();
  setSessionTokenMock.mockReset();
});

describe("Sign in", () => {
  it("[AC-005] signs the user in and starts a session on correct email and password", async () => {
    const user = userEvent.setup();
    const password = validPassword();
    postMock.mockResolvedValue({
      data: { email: "reader@example.com", session_token: "a-session-token" },
      error: undefined,
      response: { status: 200 },
    });

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("Signed in")).toBeInTheDocument();
    });
    expect(postMock).toHaveBeenCalledWith("/auth/login", {
      body: { email: "reader@example.com", password },
    });
    expect(setSessionTokenMock).toHaveBeenCalledWith("a-session-token");
  });

  it("[AC-006] shows a generic sign-in failure message that does not reveal whether the email exists", async () => {
    const user = userEvent.setup();
    const password = validPassword();
    postMock.mockResolvedValue({
      data: undefined,
      error: { code: "invalid_credentials", message: "Invalid email or password." },
      response: { status: 401 },
    });

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "nobody@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText(
        "That email and password do not match an account. Both are checked together, so try each again.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Signed in")).not.toBeInTheDocument();
    expect(setSessionTokenMock).not.toHaveBeenCalled();
  });

  it("[AC-014] offers no email verification step and no forgot-password / reset-by-email flow", () => {
    render(<Page />);

    expect(screen.queryByText(/forgot password/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/verify your email/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /forgot password/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /reset.{0,20}password/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /reset.{0,20}password/i })).not.toBeInTheDocument();
  });
});
