import React from "react";
import "./Settings.css";

type Props = {
  feedName: string;
  onFeedNameChange: (value: string) => void;
};

const Settings: React.FC<Props> = ({ feedName, onFeedNameChange }) => {
  return (
    <div className="settings">
      <label htmlFor="feed-name">Give your feed a name!</label>
      <input
        id="feed-name"
        value={feedName}
        onChange={(event) => onFeedNameChange(event.target.value)}
      />
    </div>
  );
};

export default Settings;
