import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

jest.mock("gapi-script", () => ({ gapi: { load: jest.fn() } }));

beforeEach(() => {
  localStorage.clear();
});

test("supports account creation, likes, loading posts, logout, and login", async () => {
  render(<App />);

  await userEvent.click(screen.getByRole("button", { name: /create an account/i }));
  await userEvent.type(screen.getByLabelText("Username:"), "alice");
  await userEvent.type(screen.getByLabelText("Password:"), "password");
  expect(screen.getByLabelText("Password:")).toHaveAttribute("type", "password");
  await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

  expect(screen.getByText("Hi alice!")).toBeInTheDocument();
  expect(screen.getByText("Your feed")).toBeInTheDocument();
  expect(document.querySelectorAll("time[datetime]")).toHaveLength(7);

  const likeButton = screen.getAllByRole("button", { name: /^Like, \d+ likes$/ })[0];
  const initialLikes = Number(likeButton.getAttribute("aria-label")?.match(/\d+/)?.[0]);
  await userEvent.click(likeButton);
  expect(
    JSON.parse(localStorage.getItem("posts") ?? "[]")[0].likeCount
  ).toBe(initialLikes + 1);

  await userEvent.click(screen.getByRole("button", { name: "Load more" }));
  expect(screen.getAllByRole("article")).toHaveLength(10);

  await userEvent.click(screen.getByRole("button", { name: /log out/i }));
  expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
  expect(
    JSON.parse(localStorage.getItem("users") ?? "[]")[0].loggedIn
  ).toBe(false);

  await userEvent.type(screen.getByLabelText("Username:"), "alice");
  await userEvent.type(screen.getByLabelText("Password:"), "password");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(screen.getByText("Hi alice!")).toBeInTheDocument();
});

test("rejects duplicate usernames regardless of letter case", async () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 8, username: "alice", password: "password", loggedIn: false },
    ])
  );
  render(<App />);

  await userEvent.click(screen.getByRole("button", { name: /create an account/i }));
  await userEvent.type(screen.getByLabelText("Username:"), "Alice");
  await userEvent.type(screen.getByLabelText("Password:"), "another-password");
  await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

  expect(screen.getByRole("alert")).toHaveTextContent(
    "That username is already taken!"
  );
  expect(JSON.parse(localStorage.getItem("users") ?? "[]")).toHaveLength(1);
});

test("logout clears stale logged-in flags for every account", async () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 2, username: "alice", password: "password", loggedIn: true },
      { id: 9, username: "bob", password: "password", loggedIn: true },
    ])
  );
  render(<App />);

  expect(screen.getByText("Hi alice!")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /log out/i }));
  expect(
    JSON.parse(localStorage.getItem("users") ?? "[]").every(
      (user: { loggedIn: boolean }) => !user.loggedIn
    )
  ).toBe(true);
});
