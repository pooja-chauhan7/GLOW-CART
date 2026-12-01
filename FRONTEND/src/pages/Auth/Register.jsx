
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackToHome from "../../components/Layout/BackToHome.jsx";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

if (response.ok) {
  setSuccess(true);
  setMessage(data.message || "OTP sent successfully! Please verify your email.");

  navigate("/verify-otp", {
    replace: true,
    state: { email: email.trim() },
  });
} else {
  setMessage(
    data.message || `Registration failed (${response.status}).`
  );
}
        
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(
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
          <h1 className="text-center text-[28px] font-semibold text-[#222] sm:text-[30px]">
            Create <span className="text-[#E91E63]">Account</span>
          </h1>

          <p className="mb-[25px] mt-3 text-center text-[14px] leading-6 text-[#666]">
            Create your GLOW CART account and start your beauty journey.
          </p>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className={`mb-5 rounded-lg border p-3 text-sm ${
                success
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-[#f5dce5] bg-[#fff5f8] text-[#c2185b]"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label
              htmlFor="name"
              className="text-[14px] font-medium text-[#333]"
            >
              Full Name
            </label>

            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              required
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full box-border rounded-[8px] border border-[#ddd] p-[14px] text-[14px] text-[#333] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <label
              htmlFor="email"
              className="mt-1 text-[14px] font-medium text-[#333]"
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
              className="w-full box-border rounded-[8px] border border-[#ddd] p-[14px] text-[14px] text-[#333] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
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
              autoComplete="new-password"
              required
              minLength={6}
              placeholder="Create a password (at least 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full box-border rounded-[8px] border border-[#ddd] p-[14px] text-[14px] text-[#333] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <label
              htmlFor="confirmPassword"
              className="mt-1 text-[14px] font-medium text-[#333]"
            >
              Confirm Password
            </label>

            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              required
              minLength={6}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full box-border rounded-[8px] border border-[#ddd] p-[14px] text-[14px] text-[#333] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-3 rounded-[8px] border-0 bg-[#E91E63] py-[14px] text-[15px] font-semibold text-white transition duration-200 hover:bg-[#D81B60] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-[22px] border-t border-[#f5dce5] pt-[18px] text-center text-[13px] text-[#777]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#E91E63] hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
