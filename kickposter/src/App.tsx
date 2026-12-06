import "./App.css";
import UserSidebar from "./components/UserSidebar/UserSidebar";
import PostsContainer from "./components/PostsContainer/PostsContainer";
import {
  getLoggedInUser,
  getPostsBackend,
  getUsersBackend,
  loadInitialData,
  setUsersBackend,
  startWebSocket,
} from "./utils";
import { useEffect, useState } from "react";
import LoginPage from "./components/LoginPage/LoginPage";
import SignUpPage from "./components/SignUpPage/SignUpPage";
import { Post, User } from "./types";

function App() {
  const [user, setUser] = useState<User | null>(() => {
    loadInitialData();
    return getLoggedInUser() ?? null;
  });
  const [registering, setRegistering] = useState<boolean>(false);
  const [posts, setPosts] = useState<Post[]>(getPostsBackend);
  const [feedName, setFeedName] = useState(
    () => localStorage.getItem("feedname") ?? ""
  );

  useEffect(() => startWebSocket(setPosts), []);

  function handleFeedNameChange(value: string) {
    localStorage.setItem("feedname", value);
    setFeedName(value);
  }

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
      {user && (
        <UserSidebar
          handleLogout={handleLogout}
          user={user}
          feedName={feedName}
          onFeedNameChange={handleFeedNameChange}
        />
      )}
      {user && (
        <PostsContainer
          posts={posts}
          setPosts={setPosts}
          feedName={feedName}
        />
      )}
    </div>
  );
}

export default App;
