
import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not send OTP.");
      }

      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not reset password.");
      }

      setMessage(data.message);
      setStep(3);
      setOtp("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[420px] rounded-[12px] border border-[#f5dce5] bg-white p-6 shadow-[0_5px_25px_rgba(233,30,99,0.10)] sm:p-[35px]">
        <div className="mb-6 text-center">
          <h1 className="mb-3 text-[28px] font-semibold text-[#222] sm:text-[30px]">
            {step === 1 && (
              <>
                Forgot <span className="text-[#E91E63]">Password?</span>
              </>
            )}
            {step === 2 && (
              <>
                Verify <span className="text-[#E91E63]">OTP</span>
              </>
            )}
            {step === 3 && (
              <>
                Password <span className="text-[#E91E63]">Updated!</span>
              </>
            )}
          </h1>

          <p className="text-[14px] leading-6 text-[#666]">
            {step === 1 &&
              "Enter your registered email address to receive a password reset OTP."}
            {step === 2 &&
              `Enter the 6-digit OTP sent to ${email} and choose a new password.`}
            {step === 3 &&
              "Your password has been changed successfully. You can now login."}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-pink-50 p-3 text-sm text-[#C2185B]"
          >
            {message}
          </p>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
            <label
              htmlFor="email"
              className="text-[14px] font-medium text-[#333]"
            >
              Email Address <span className="text-red-500">*</span>
            </label>

            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              required
              autoComplete="email"
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-[8px] bg-[#E91E63] py-[14px] text-[15px] font-semibold text-white transition hover:bg-[#D81B60] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={handleResetPassword}
            className="flex flex-col gap-3"
          >
            <label
              htmlFor="otp"
              className="text-[14px] font-medium text-[#333]"
            >
              Email OTP <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              id="otp"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit OTP"
              required
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <label
              htmlFor="password"
              className="mt-1 text-[14px] font-medium text-[#333]"
            >
              New Password <span className="text-red-500">*</span>
            </label>

            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              autoComplete="new-password"
              required
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <label
              htmlFor="confirmPassword"
              className="mt-1 text-[14px] font-medium text-[#333]"
            >
              Confirm New Password <span className="text-red-500">*</span>
            </label>

            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
              className="box-border w-full rounded-[8px] border border-[#ddd] p-[14px] text-[14px] outline-none transition focus:border-[#E91E63] focus:ring-2 focus:ring-[#E91E63]/10"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-[8px] bg-[#E91E63] py-[14px] text-[15px] font-semibold text-white transition hover:bg-[#D81B60] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep(1);
                setOtp("");
                setPassword("");
                setConfirmPassword("");
                setMessage("");
                setError("");
              }}
              className="py-2 text-sm font-semibold text-[#E91E63] hover:underline"
            >
              Change Email Address
            </button>
          </form>
        )}

        {step === 3 && (
          <Link
            to="/login"
            className="block rounded-[8px] bg-[#E91E63] py-[14px] text-center text-[15px] font-semibold text-white no-underline transition hover:bg-[#D81B60]"
          >
            Go to Login
          </Link>
        )}

        {step !== 3 && (
          <p className="mt-6 border-t border-[#f5dce5] pt-5 text-center text-[13px] text-[#777]">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#E91E63] no-underline hover:underline"
            >
              Back to Login
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;
