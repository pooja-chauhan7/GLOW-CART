
import { useEffect } from "react";

function TokenWatcher() {
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "token" && !event.newValue) {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("userLogout"));
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return null;
}

export default TokenWatcher;
