import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {} }),
  usePathname: () => "/",
}));

vi.mock("@/lib/use-require-auth", () => ({
  useRequireAuth: () => "authenticated",
}));

const getMock = vi.fn();
const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
    POST: (...args: unknown[]) => postMock(...args),
  },
}));

vi.mock("@/lib/api", () => ({
  getSessionToken: () => "a-valid-token",
  clearSessionToken: () => {},
  setSessionToken: () => {},
}));

beforeEach(() => {
  getMock.mockReset();
  postMock.mockReset();
  getMock.mockResolvedValue({
    data: { shelves: [{ id: 1, name: "Winter nonfiction" }] },
    error: undefined,
    response: { status: 200 },
  });
});

describe("My shelves", () => {
  it("[AC-019] creates a shelf with a valid, unused name and it appears in the list", async () => {
    const user = userEvent.setup();
    postMock.mockResolvedValue({
      data: { id: 2, name: "Essays for the train" },
      error: undefined,
      response: { status: 201 },
    });

    render(<Page />);

    await waitFor(() => {
      expect(screen.getByText("Winter nonfiction")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Shelf name"), "Essays for the train");
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith("/shelves", {
        body: { name: "Essays for the train" },
      });
    });
    await waitFor(() => {
      expect(screen.getByText("Essays for the train")).toBeInTheDocument();
    });
    expect(screen.getByLabelText("Shelf name")).toHaveValue("");
  });

  it("[AC-020] tells the user to provide a valid name for an empty name, without calling the API", async () => {
    const user = userEvent.setup();

    render(<Page />);

    await waitFor(() => {
      expect(screen.getByText("Winter nonfiction")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(
      await screen.findByText("Provide a valid name of at most 100 characters."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-020] tells the user to provide a valid name for a name over 100 characters, without calling the API", async () => {
    const user = userEvent.setup();

    render(<Page />);

    await waitFor(() => {
      expect(screen.getByText("Winter nonfiction")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Shelf name"), "a".repeat(101));
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(
      await screen.findByText("Provide a valid name of at most 100 characters."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-021] shows the taken-name message and does not add the shelf when the API rejects a duplicate name", async () => {
    const user = userEvent.setup();
    postMock.mockResolvedValue({
      data: undefined,
      error: { code: "shelf_name_taken", message: "You already have a shelf with this name." },
      response: { status: 409 },
    });

    render(<Page />);

    await waitFor(() => {
      expect(screen.getByText("Winter nonfiction")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Shelf name"), "Winter nonfiction");
    await user.click(screen.getByRole("button", { name: "Create shelf" }));

    expect(await screen.findByText("You already have a shelf with this name.")).toBeInTheDocument();
    expect(screen.getAllByText("Winter nonfiction")).toHaveLength(1);
  });
});
