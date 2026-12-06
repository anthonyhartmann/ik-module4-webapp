import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

jest.mock("gapi-script", () => ({ gapi: { load: jest.fn() } }));

const webSocketPrototype = window.WebSocket.prototype;
let sockets: WebSocket[];

beforeEach(() => {
  localStorage.clear();
  sockets = [];
  jest.spyOn(window, "WebSocket").mockImplementation(() => {
    const socket: WebSocket = Object.create(webSocketPrototype, {
      onmessage: { value: null, writable: true },
      onerror: { value: null, writable: true },
      close: { value: jest.fn() },
    });
    sockets.push(socket);
    return socket;
  });
});

afterEach(() => {
  document.cookie = "scrollPosition=; Max-Age=0; path=/";
  jest.restoreAllMocks();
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

test("feed settings update and persist the feed name", async () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 1, username: "alice", password: "password", loggedIn: true },
    ])
  );
  const { unmount } = render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Settings" }));
  await userEvent.type(screen.getByLabelText("Give your feed a name!"), "News");
  expect(screen.getByText("News")).toBeInTheDocument();
  expect(localStorage.getItem("feedname")).toBe("News");
  unmount();
  render(<App />);
  expect(screen.getByText("News")).toBeInTheDocument();
});

test("scrolling loads additional posts and saves the position", () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 1, username: "alice", password: "password", loggedIn: true },
    ])
  );
  const { unmount } = render(<App />);
  fireEvent.scroll(window);
  expect(screen.getAllByRole("article")).toHaveLength(10);
  expect(document.cookie).toContain("scrollPosition=0");
  unmount();
  fireEvent.scroll(window);
  expect(JSON.parse(localStorage.getItem("posts") ?? "[]")).toHaveLength(10);
});

test("the saved scroll position is restored when the feed opens", () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 1, username: "alice", password: "password", loggedIn: true },
    ])
  );
  document.cookie = "scrollPosition=120; path=/";
  const scrollTo = jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<App />);
  expect(scrollTo).toHaveBeenCalledWith(0, 120);
});

test("throttles repeated login attempts for the same username", async () => {
  const now = jest.spyOn(Date, "now").mockReturnValue(100000);
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 1, username: "alice", password: "password", loggedIn: false },
    ])
  );
  render(<App />);
  await userEvent.type(screen.getByLabelText("Username:"), "alice");
  await userEvent.type(screen.getByLabelText("Password:"), "wrong");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Password doesn't match!");
  await userEvent.clear(screen.getByLabelText("Password:"));
  await userEvent.type(screen.getByLabelText("Password:"), "password");
  await userEvent.clear(screen.getByLabelText("Username:"));
  await userEvent.type(screen.getByLabelText("Username:"), "ALICE");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(screen.getByRole("alert")).toHaveTextContent(
    "You need to wait longer before trying again!"
  );
  now.mockReturnValue(105000);
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(screen.getByText("Hi alice!")).toBeInTheDocument();
});

test("WebSocket messages update the feed and the connection closes on unmount", () => {
  localStorage.setItem(
    "users",
    JSON.stringify([
      { id: 1, username: "alice", password: "password", loggedIn: true },
    ])
  );
  const { unmount } = render(<App />);
  const socket = sockets[0];
  act(() => {
    socket.onmessage?.call(
      socket,
      new MessageEvent("message", { data: "ignored" })
    );
  });
  expect(screen.getAllByRole("article")).toHaveLength(7);
  act(() => {
    socket.onmessage?.call(
      socket,
      new MessageEvent("message", { data: "IKPROJ Test!" })
    );
  });
  expect(screen.getByText("IKPROJ Test!")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("posts") ?? "[]")[0].author).toBe(
    "websocket"
  );
  unmount();
  expect(socket.close).toHaveBeenCalled();
});
