import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  IoMailUnreadOutline,
  IoClose,
} from "react-icons/io5";

import {
  LuLockKeyhole,
   
  LuUserRound,
} from "react-icons/lu";

import {
  FaRegEye,
  FaRegEyeSlash,
} from "react-icons/fa";

import { FiTruck } from "react-icons/fi";
import { GoShieldCheck } from "react-icons/go";
import { FaRegHeart } from "react-icons/fa6";
const API_URL = `${import.meta.env.VITE_API_URL}/api`;
function AuthPop({ onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!isLogin && password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (password.length < 6 ) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin
  ? `${API_URL}/auth/login`
  : `${API_URL}/auth/register`;

      const body = isLogin
        ? {
            email: email.trim(),
            password,
          }
        : {
            name: name.trim(),
            email: email.trim(),
            password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
  console.log("Login status:", response.status);
  console.log("Login error:", data);
  toast.error(data.message || "Something went wrong!");
  return;
}

      
if (isLogin) {
  if (!data.user) {
    toast.error("User details missing from server response.");
    return;
  }

  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("token", data.token);
  window.dispatchEvent(new Event("userLogin"));

  toast.success(data.message || "Login successful!");

  onClose?.();

  if (data.user.role === "admin") {
    navigate("/admin", { replace: true });
  } else {
    navigate("/home", { replace: true });
  }

  return;
}

     

      toast.success(data.message || "OTP sent successfully!");

      onClose?.();

      navigate("/verify-otp", {
        state: {
          email: data.email || email.trim(),
        },
      });
    } catch (error) {
      console.error("Authentication error:", error);
      toast.error("Server not connected");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative my-auto flex w-full max-w-[850px] overflow-hidden rounded-2xl bg-white shadow-2xl sm:min-h-[560px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm transition hover:bg-pink-50 hover:text-pink-600"
        >
         <IoClose size={21} />
        </button>

        <div className="relative hidden w-[42%] flex-col justify-between overflow-hidden bg-gradient-to-br from-pink-100 via-rose-50 to-pink-200 p-8 md:flex">
          <div className="absolute -left-16 top-24 h-52 w-52 rounded-full bg-pink-300/30 blur-2xl" />
          <div className="absolute -bottom-10 -right-12 h-60 w-60 rounded-full bg-rose-300/40 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" onClick={onClose}>
              <span className="text-3xl font-extrabold tracking-[5px] text-pink-600">
                GLOW CART
              </span>
            </Link>
            <p className="mt-2 text-sm text-gray-700">
              Beauty that makes you glow ✨
            </p>
          </div>

          <div className="relative z-10 py-8 text-center">
            <div className="mb-6 flex items-center justify-center gap-3">
              <div className="flex h-24 w-24 rotate-[-8deg] items-center justify-center rounded-3xl border border-white/80 bg-white/70 text-5xl shadow-lg">
                💄
              </div>
              <div className="mt-10 flex h-28 w-24 rotate-[7deg] items-center justify-center rounded-3xl border border-white/80 bg-white/70 text-5xl shadow-lg">
                🧴
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight text-gray-900">
              Your Beauty,
              <br />
              Your Way!
            </h2>
            <p className="mx-auto mt-3 max-w-[240px] text-sm leading-6 text-gray-600">
              Discover your favourites and make every day a little more
              beautiful.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-3 divide-x divide-pink-300/60">
            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <FiTruck size={23} className="text-pink-700" />
              <span className="text-[11px] font-medium text-gray-700">
                Easy Shopping
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <GoShieldCheck  size={23} className="text-pink-700" />
              <span className="text-[11px] font-medium text-gray-700">
                Secure Account
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <FaRegHeart size={23} className="text-pink-700" />
              <span className="text-[11px] font-medium text-gray-700">
                Beauty Picks
              </span>
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col justify-center px-5 py-9 sm:px-10 md:w-[58%] md:px-12">
          <div className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-pink-600">
              Welcome to Glow Cart
            </p>
            <h2 className="text-3xl font-bold text-gray-900">
              {isLogin ? "Welcome Back!" : "Create Account"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {isLogin
                ? "Sign in to continue your beauty journey."
                : "Join us and discover your new beauty favourites."}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                isLogin
                  ? "border-pink-600 text-pink-600"
                  : "border-transparent text-gray-500 hover:text-pink-600"
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                !isLogin
                  ? "border-pink-600 text-pink-600"
                  : "border-transparent text-gray-500 hover:text-pink-600"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="flex items-center rounded-lg border border-gray-200 px-3 transition focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
                <LuUserRound size={19} className="shrink-0 text-gray-400" />
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
                />
              </div>
            )}

            <div className="flex items-center rounded-lg border border-gray-200 px-3 transition focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
              <IoMailUnreadOutline
  size={19}
  className="shrink-0 text-gray-400"
/>
              <input
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
              />
            </div>

            <div className="flex items-center rounded-lg border border-gray-200 px-3 transition focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
           <LuLockKeyhole
  size={19}
  className="shrink-0 text-gray-400"
/>
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-gray-400 transition hover:text-pink-600"
              >
                {showPassword ? <FaRegEyeSlash size={19} /> : <FaRegEye size={19} />}
              </button>
            </div>

            {!isLogin && (
              <div className="flex items-center rounded-lg border border-gray-200 px-3 transition focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100">
                <LuLockKeyhole size={19} className="shrink-0 text-gray-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="text-gray-400 transition hover:text-pink-600"
                >
                  {showConfirmPassword ? (
                    <FaRegEyeSlash size={19} />
                  ) : (
                    <FaRegEye  size={19} />
                  )}
                </button>
              </div>
            )}

            {isLogin && (
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  onClick={onClose}
                  className="text-xs font-medium text-pink-600 hover:text-pink-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-pink-600 to-rose-500 py-3.5 text-sm font-bold text-white shadow-md shadow-pink-200 transition hover:from-pink-700 hover:to-rose-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In"
                  : "Create My Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-gray-500">
            {isLogin ? "New to Glow Cart?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="font-semibold text-pink-600 hover:underline"
            >
              {isLogin ? "Create an account" : "Sign In"}
            </button>
          </p>

          <p className="mt-4 text-center text-[11px] leading-5 text-gray-400">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthPop;
