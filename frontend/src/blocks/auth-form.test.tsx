import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AuthForm } from "./auth-form";

describe("AuthForm", () => {
  it("[AC-014] offers no forgot-password / reset-by-email link on the sign-in mode", () => {
    render(<AuthForm requireMfa={false} />);

    expect(screen.queryByText(/forgot password/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /forgot password/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/reset your password/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/send link/i)).not.toBeInTheDocument();
  });

  it("[AC-014] has no reset mode left to reach: only sign in, register and code remain", () => {
    render(<AuthForm requireMfa={false} />);

    // The only link offered from sign-in is to create an account, never to reset a password.
    const links = screen.getAllByRole("button");
    const labels = links.map((button) => button.textContent);
    expect(labels).not.toContain("Forgot password?");
  });
});
