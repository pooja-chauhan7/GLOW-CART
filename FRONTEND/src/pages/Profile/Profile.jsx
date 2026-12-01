
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuUserRound,
  LuMail,
  LuArrowLeft,
  LuLogOut,
  LuX,
  LuShieldAlert,
} from "react-icons/lu";

function Profile() {
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      return token && storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncUser = () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        setUser(null);
        setShowLogoutConfirm(false);
        return;
      }

      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("userLogout", syncUser);
    window.addEventListener("storage", syncUser);

    syncUser();

    return () => {
      window.removeEventListener("userLogout", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("glowCart");

    setUser(null);
    setShowLogoutConfirm(false);

    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("userLogout"));

    navigate("/home", { replace: true });
  };

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
        <LuUserRound size={50} className="mb-4 text-[#E91E63]" />

        <h1 className="text-2xl font-semibold text-gray-800">
          Please Login
        </h1>

        <p className="mt-2 text-center text-gray-500">
          Login to view your profile information.
        </p>

        <button
          onClick={() => navigate("/login")}
          className="mt-5 rounded-lg bg-[#E91E63] px-6 py-3 text-white transition hover:bg-pink-700"
        >
          Login Now
        </button>

        <button
          onClick={() => navigate("/home")}
          className="mt-3 text-sm text-gray-600 hover:text-[#E91E63]"
        >
          Go to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff5f8] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => navigate("/home")}
          className="mb-6 flex items-center gap-2 text-sm text-gray-600 hover:text-[#E91E63]"
        >
          <LuArrowLeft size={18} />
          Back to Home
        </button>

        <div className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm">
          <div className="bg-[#E91E63] px-6 py-8 text-white sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#E91E63]">
                <LuUserRound size={34} />
              </div>

              <div>
                <p className="text-sm text-pink-100">
                  Welcome to Glow Cart
                </p>

                <h1 className="mt-1 text-2xl font-semibold">
                  My Profile
                </h1>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            <h2 className="mb-6 text-lg font-semibold text-gray-800">
              Account Information
            </h2>

            <div className="flex items-center gap-4 border-b border-gray-100 py-5">
              <LuUserRound className="text-[#E91E63]" size={23} />

              <div>
                <p className="text-sm text-gray-500">Full Name</p>

                <p className="mt-1 font-medium text-gray-800">
                  {user.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-5">
              <LuMail className="text-[#E91E63]" size={23} />

              <div>
                <p className="text-sm text-gray-500">Email Address</p>

                <p className="mt-1 break-all font-medium text-gray-800">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-[#E91E63] py-3 font-semibold text-[#E91E63] transition hover:bg-[#fff0f5]"
            >
              <LuLogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowLogoutConfirm(false)}
              aria-label="Close confirmation"
              className="absolute right-4 top-4 rounded-full p-2 text-gray-500 transition hover:bg-pink-50 hover:text-pink-600"
            >
              <LuX size={20} />
            </button>

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-[#E91E63]">
              <LuShieldAlert size={32} />
            </div>

            <h2
              id="logout-title"
              className="text-center text-2xl font-bold text-gray-800"
            >
              Are you sure?
            </h2>

            <p className="mt-3 text-center leading-6 text-gray-600">
              Kya tum sach mein logout karna chahte ho?
            </p>

            <p className="mt-1 text-center text-sm text-gray-500">
              You will need to sign in again to access your account.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 rounded-xl border border-pink-200 px-4 py-3 font-semibold text-[#E91E63] transition hover:bg-pink-50"
              >
                No, Stay Logged In
              </button>

              <button
                onClick={handleLogout}
                className="flex-1 rounded-xl bg-[#E91E63] px-4 py-3 font-semibold text-white transition hover:bg-pink-700"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
