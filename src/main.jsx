import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // ✅ Make sure this path matches your actual file
import "./index.css"; // if you have any styles
import { UserProvider } from "./context/UserContext";
import 'bootstrap/dist/css/bootstrap.min.css';
import MapBox from "./pages/MapBox";

ReactDOM.createRoot(document.getElementById("root")).render(
  <UserProvider>
    <App />
  </UserProvider>
);






