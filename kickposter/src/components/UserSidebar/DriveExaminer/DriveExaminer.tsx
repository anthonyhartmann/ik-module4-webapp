import { gapi } from "gapi-script";
import React, { useState } from "react";
import "./DriveExaminer.css";

const DriveExaminer: React.FC = () => {
  const [files, setFiles] = useState<Array<{ name?: string }>>([]);
  const [showFiles, setShowFiles] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const scopes = "https://www.googleapis.com/auth/drive.metadata.readonly";
  const discoveryDocs = [
    "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest",
  ];

  function initClient() {
    gapi.client
      .init({
        apiKey: process.env.REACT_APP_GOOGLE_API_KEY,
        clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,
        discoveryDocs,
        scope: scopes,
      })
      .then(() => {
        gapi.auth2.getAuthInstance().isSignedIn.listen(updateSignin);
        updateSignin(gapi.auth2.getAuthInstance().isSignedIn.get());
      })
      .catch(() => {
        setError("Unable to initialize Google Drive. Check the API settings.");
      });
  }

  const updateSignin = (isSignedIn: boolean) => {
    if (isSignedIn) {
      getFiles();
    } else {
      authenticate();
    }
  };

  const authenticate = () => {
    gapi.auth2
      .getAuthInstance()
      .signIn()
      .catch(() => setError("Unable to sign in to Google Drive."));
  };

  const handleClientLoad = () => {
    setError("");
    if (
      !process.env.REACT_APP_GOOGLE_API_KEY ||
      !process.env.REACT_APP_GOOGLE_CLIENT_ID
    ) {
      setError(
        "Google Drive is not configured. Add its API key and client ID to .env.local."
      );
      return;
    }
    gapi.load("client:auth2", initClient);
  };

  const getFiles = () => {
    gapi.client.drive.files
      .list({
        pageSize: 10,
        fields: "nextPageToken, files(name)",
      })
      .then(
        (response: {
          result: { files?: Array<{ name?: string }> };
        }) => {
          setFiles(response.result.files ?? []);
          setShowFiles(true);
        }
      )
      .catch(() => setError("Unable to load Google Drive files."));
  };

  return (
    <div>
      <button className="Drivebar-item" type="button" onClick={handleClientLoad}>
        Check your Google Drive!
      </button>
      {error && <p role="alert">{error}</p>}
      {showFiles && files.length > 0 && (
        <div className="Files-info">
          We found {files.length} documents. The first is named: {files[0].name}
        </div>
      )}
      {showFiles && files.length === 0 && (
        <div className="Files-info">No documents found.</div>
      )}
    </div>
  );
};

export default DriveExaminer;
