import React, { useState } from "react";
import "./UserSidebar.css";
import { ReactComponent as TransparentLogo } from "../../assets/TransparentLogo.svg";
import { User } from "../../types";
import Settings from "./Settings";

interface UserSidebarProps {
  handleLogout: () => void
  user: User
}

const UserSidebar: React.FC<UserSidebarProps> = (props: UserSidebarProps) => {
  const [showSettings, setShowSettings] = useState<boolean>(false)

  return (
    <div className="User-sidebar">
      <TransparentLogo className="logo" />
      <div className="Sidebar-item">Hi {props.user.username}!</div>
      <button
        className="Sidebar-item-link"
        type="button"
        aria-expanded={showSettings}
        onClick={() => setShowSettings(!showSettings)}
      >
        Settings
      </button>
      {showSettings && <Settings/>}
      <button
        className="Sidebar-item-link"
        type="button"
        onClick={props.handleLogout}
      >
        Log out
      </button>
    </div>
  );
};

export default UserSidebar;
