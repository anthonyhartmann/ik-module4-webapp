import React from "react";
import { User } from "../../types";
import { getUsersBackend, setUsersBackend } from "../../utils";
import "./LoginPage.css";

interface LoginProps {
  handleLogin: (user: User) => void;
  handleRegister: () => void;
}

const LoginPage: React.FC<LoginProps> = (props: LoginProps) => {
  const [passwordError, setPasswordError] = React.useState<string>("");
  const [usernameError, setUsernameError] = React.useState<string>("");

  const [usernameInput, setUsernameInput] = React.useState<string>("");
  const [passwordInput, setPasswordInput] = React.useState<string>("");
  const lastAttempts = React.useRef<Map<string, number>>(new Map());

  function handleUsernameChange(event: React.ChangeEvent<HTMLInputElement>) {
    setUsernameInput(event.target.value);
  }

  function handlePasswordChange(event: React.ChangeEvent<HTMLInputElement>) {
    setPasswordInput(event.target.value);
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUsernameError("");
    setPasswordError("");
    const username = usernameInput.trim();
    if (!username) {
      setUsernameError("Username is missing!");
      return;
    }

    const normalizedUsername = username.toLowerCase();
    const now = Date.now();
    const lastAttempt = lastAttempts.current.get(normalizedUsername);
    lastAttempts.current.set(normalizedUsername, now);
    if (lastAttempt !== undefined && now - lastAttempt < 5000) {
      setUsernameError("You need to wait longer before trying again!");
      return;
    }
    if (!passwordInput) {
      setPasswordError("Password is missing!");
      return;
    }
    const users = getUsersBackend();
    const dbUser = users.find(
      (user) => user.username.toLowerCase() === normalizedUsername
    );
    if (!dbUser) {
      setUsernameError("Username doesn't exist!");
      return;
    }
    if (dbUser.password === passwordInput) {
      const loggedInUser = { ...dbUser, loggedIn: true };
      setUsersBackend(
        users.map((user) => ({
          ...user,
          loggedIn: user.id === loggedInUser.id,
        }))
      );
      props.handleLogin(loggedInUser);
    } else {
      setPasswordError("Password doesn't match!");
    }
  }

  return (
    <div className="Login-page">
      <form onSubmit={handleFormSubmit}>
        <div>
          <label htmlFor="username-field">Username:</label>
          <br />
          <input
            id="username-field"
            autoComplete="username"
            value={usernameInput}
            onChange={handleUsernameChange}
          />
          {usernameError && <span role="alert">{usernameError}</span>}
        </div>
        <div>
          <label htmlFor="password-field">Password:</label>
          <br />
          <input
            id="password-field"
            type="password"
            autoComplete="current-password"
            value={passwordInput}
            onChange={handlePasswordChange}
          />
          {passwordError && <span role="alert">{passwordError}</span>}
        </div>
        <button type="submit">Log in</button>
        <p>
          Not registered?{" "}
          <button type="button" onClick={props.handleRegister}>
            Create an account
          </button>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
