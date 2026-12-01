import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { IoMailUnreadOutline } from "react-icons/io5";
import { LuArrowLeft } from "react-icons/lu";

function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email not found. Please register again.");
      navigate("/register", { replace: true });
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, otp }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "OTP verification failed.");
        return;
      }

      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token || !user) {
        toast.success(data.message || "Email verified successfully!");

        toast.info(
          "Email verified. Please log in to continue."
        );

        navigate("/login", {
          replace: true,
          state: { email },
        });

        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("userLogin"));
      window.dispatchEvent(new Event("cartUpdated"));
      window.dispatchEvent(new Event("wishlistUpdated"));

      toast.success("Email verified and login successful!");

      navigate("/home", { replace: true });
    } catch (error) {
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-pink-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <button
          type="button"
          onClick={() => navigate("/home")}
          className="mb-6 flex items-center gap-2 text-sm text-gray-600 hover:text-pink-600"
        >
          <LuArrowLeft size={18} />
          Back to Home
        </button>

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-pink-600">
          <IoMailUnreadOutline size={30} />
        </div>

        <h1 className="text-center text-2xl font-bold text-gray-800">
          Verify Your Email
        </h1>

        <p className="mt-3 text-center text-sm text-gray-500">
          Enter the 6-digit OTP sent to
        </p>

        <p className="mb-6 break-all text-center font-medium text-pink-600">
          {email || "Your registered email"}
        </p>

        <form onSubmit={handleVerifyOtp}>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Enter OTP
          </label>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Enter 6-digit OTP"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            required
          />

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="mt-6 w-full rounded-xl bg-pink-600 py-3 font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-500">
          Didn't receive the OTP? Check your email and spam folder.
        </p>
      </div>
    </div>
  );
}

export default VerifyOtp;