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

describe("Sign up", () => {
  it("[AC-001] creates the account and signs the user in on a valid, unregistered email and password", async () => {
    const user = userEvent.setup();
    const password = validPassword();
    postMock.mockResolvedValue({
      data: { email: "new.reader@example.com", session_token: "a-session-token" },
      error: undefined,
      response: { status: 200 },
    });

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "new.reader@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(screen.getByText("You are signed in.")).toBeInTheDocument();
    });
    expect(postMock).toHaveBeenCalledWith("/auth/signup", {
      body: { email: "new.reader@example.com", password },
    });
    expect(setSessionTokenMock).toHaveBeenCalledWith("a-session-token");
  });

  it("[AC-002] tells the visitor the email is already in use and does not sign them in", async () => {
    const user = userEvent.setup();
    const password = validPassword();
    postMock.mockResolvedValue({
      data: undefined,
      error: { code: "email_already_registered", message: "This email is already registered." },
      response: { status: 409 },
    });

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "taken@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(
        screen.getByText(
          "That email is already registered. Sign in with it, or sign up with another address. Your password was not saved.",
        ),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText("You are signed in.")).not.toBeInTheDocument();
    expect(setSessionTokenMock).not.toHaveBeenCalled();
  });

  it("[AC-003] tells the visitor to correct a missing email without calling the API", async () => {
    const user = userEvent.setup();
    const password = validPassword();

    render(<Page />);

    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Enter the email you want to sign in with."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-003] tells the visitor to correct a malformed email without calling the API", async () => {
    const user = userEvent.setup();
    const password = validPassword();

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("That address is missing an @ or a domain. Check it and try again."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-003] tells the visitor to correct a missing password without calling the API", async () => {
    const user = userEvent.setup();

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "new.reader@example.com");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Choose a password to keep your shelves private."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-004] shows the signed-in state immediately, with no confirmation step", async () => {
    const user = userEvent.setup();
    const password = validPassword();
    postMock.mockResolvedValue({
      data: { email: "new.reader@example.com", session_token: "a-session-token" },
      error: undefined,
      response: { status: 200 },
    });

    render(<Page />);

    await user.type(screen.getByLabelText("Email"), "new.reader@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(screen.getByText("Account created")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Go to my shelves" })).toBeInTheDocument();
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
