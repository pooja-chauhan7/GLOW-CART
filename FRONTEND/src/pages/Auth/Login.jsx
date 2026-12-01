
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import BackToHome from "../../components/Layout/BackToHome";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedToken, setSavedToken] = useState("");
  const [savedUser, setSavedUser] = useState(null);

  const syncLocalStorage = () => {
    const token = localStorage.getItem("token");
    const userString = localStorage.getItem("user");

    setSavedToken(token || "");

    try {
      setSavedUser(userString ? JSON.parse(userString) : null);
    } catch {
      setSavedUser(null);
    }
  };

  useEffect(() => {
    syncLocalStorage();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      console.log("Login status:", response.status);
      console.log("Login response:", {
        success: data.success,
        message: data.message,
        hasToken: Boolean(data.token),
        hasUser: Boolean(data.user),
      });

      if (!response.ok) {
        toast.error(data.message || "Login failed!");
        return;
      }

      if (
        typeof data.token !== "string" ||
        !data.token.trim() ||
        !data.user
      ) {
        toast.error("Login response is missing token or user.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      syncLocalStorage();

      window.dispatchEvent(new Event("userLogin"));

      toast.success(data.message || "Login successful!");

      navigate("/home", { replace: true });
    } catch (error) {
      console.error("Login error:", error);
      toast.error(
        "Cannot connect to server. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[420px]">
        <BackToHome />

        <div className="mt-5 w-full rounded-[12px] border border-[#f5dce5] bg-white p-6 shadow-[0_5px_25px_rgba(233,30,99,0.10)] sm:p-[35px]">
          <h1 className="mb-[12px] text-center text-[30px] font-semibold text-[#222]">
            Welcome to{" "}
            <span className="text-[#E91E63]">GLOW CART</span>
          </h1>

          <p className="mb-[25px] text-center text-[14px] leading-6 text-[#666]">
            Login to your GLOW CART account and continue your beauty journey.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-[12px]">
            <label
              htmlFor="email"
              className="text-[14px] font-medium text-[#333]"
            >
              Email Address
            </label>

            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <label
              htmlFor="password"
              className="mt-1 text-[14px] font-medium text-[#333]"
            >
              Password
            </label>

            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <div className="mt-1 text-right">
              <Link
                to="/forgot-password"
                className="text-[13px] font-medium text-[#E91E63] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-[8px] border-0 bg-[#E91E63] py-[14px] text-[15px] font-semibold text-white transition duration-200 hover:bg-[#D81B60] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-[22px] border-t border-[#f5dce5] pt-[18px] text-center text-[13px] text-[#777]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#E91E63] hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>

        <div className="mt-6 break-all rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs">
          <h3 className="mb-2 text-sm font-bold text-gray-700">
            LocalStorage Debug Info
          </h3>

          <div className="mb-2">
            <span className="font-semibold text-gray-600">
              Token saved:
            </span>
            <p className="mt-1 rounded border bg-white p-2 text-gray-800">
              {savedToken ? "Yes" : "No token found"}
            </p>
          </div>

          <div>
            <span className="font-semibold text-gray-600">
              User saved:
            </span>
            <pre className="mt-1 overflow-x-auto rounded border bg-white p-2 text-gray-800">
              {savedUser
                ? JSON.stringify(savedUser, null, 2)
                : "No user found"}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
