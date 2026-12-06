import React from "react";
import { User } from "../../types";
import { getUsersBackend, setUsersBackend } from "../../utils";
import "./SignUpPage.css";

interface SignUpProps {
  onCancel: () => void;
  onRegister: (user: User) => void;
}

const SignUpPage: React.FC<SignUpProps> = (props) => {
  const [passwordError, setPasswordError] = React.useState<string>("");
  const [usernameError, setUsernameError] = React.useState<string>("");
  const [usernameInput, setUsernameInput] = React.useState<string>("");
  const [passwordInput, setPasswordInput] = React.useState<string>("");

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUsernameError("");
    setPasswordError("");

    const username = usernameInput.trim();
    if (!username) {
      setUsernameError("Username is missing!");
      return;
    }
    if (!passwordInput) {
      setPasswordError("Password is missing!");
      return;
    }

    const users = getUsersBackend();
    if (
      users.some(
        (user) => user.username.toLowerCase() === username.toLowerCase()
      )
    ) {
      setUsernameError("That username is already taken!");
      return;
    }

    const nextId =
      users.reduce(
        (maxId, existingUser) => Math.max(maxId, existingUser.id),
        -1
      ) + 1;
    const user: User = {
      id: nextId,
      username,
      password: passwordInput,
      loggedIn: true,
    };
    setUsersBackend([
      ...users.map((existingUser) => ({ ...existingUser, loggedIn: false })),
      user,
    ]);
    props.onRegister(user);
  }

  return (
    <div className="SignUp-page">
      <form onSubmit={handleFormSubmit}>
        <div>
          <label htmlFor="signup-username-field">Username:</label>
          <br />
          <input
            id="signup-username-field"
            autoComplete="username"
            value={usernameInput}
            onChange={(event) => setUsernameInput(event.target.value)}
          />
          {usernameError && <span role="alert">{usernameError}</span>}
        </div>
        <div>
          <label htmlFor="signup-password-field">Password:</label>
          <br />
          <input
            id="signup-password-field"
            type="password"
            autoComplete="new-password"
            value={passwordInput}
            onChange={(event) => setPasswordInput(event.target.value)}
          />
          {passwordError && <span role="alert">{passwordError}</span>}
        </div>
        <button type="submit">Sign up</button>
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
};

export default SignUpPage;
