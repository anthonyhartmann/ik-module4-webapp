import "./App.css";
import UserSidebar from "./components/UserSidebar/UserSidebar";
import PostsContainer from "./components/PostsContainer/PostsContainer";
import {
  getLoggedInUser,
  getUsersBackend,
  loadInitialData,
  setUsersBackend,
} from "./utils";
import { useState } from "react";
import LoginPage from "./components/LoginPage/LoginPage";
import SignUpPage from "./components/SignUpPage/SignUpPage";
import { User } from "./types";

function App() {
  const [user, setUser] = useState<User | null>(() => {
    loadInitialData();
    return getLoggedInUser() ?? null;
  });
  const [registering, setRegistering] = useState<boolean>(false);

  function handleLogout() {
    if (user) {
      const users = getUsersBackend();
      const updatedUsers = users.map((storedUser) => ({
        ...storedUser,
        loggedIn: false,
      }));
      setUsersBackend(updatedUsers);
    }
    setUser(null);
  }

  return (
    <div className="App-container">
      {registering && (
        <SignUpPage
          onCancel={() => setRegistering(false)}
          onRegister={(registeredUser) => {
            setUser(registeredUser);
            setRegistering(false);
          }}
        />
      )}
      {!user && !registering && (
        <LoginPage
          handleLogin={setUser}
          handleRegister={() => setRegistering(true)}
        />
      )}
      {user && <UserSidebar handleLogout={handleLogout} user={user} />}
      {user && <PostsContainer />}
    </div>
  );
}

export default App;
