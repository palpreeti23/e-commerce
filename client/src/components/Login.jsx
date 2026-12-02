
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../store/UserSlice";
import API from "../api/axios";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!identifier.trim() || !password) {
      setError("Please enter username/email and password!");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.post("/auth/login", {
        email: identifier,
        username: identifier,
        password,
      });

      const loggedInUser = response.data.user;

      dispatch(login(loggedInUser));

      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Login failed. Please try again!"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-gray-500 dark:focus:border-orange-400 dark:focus:ring-orange-500/10";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f7f8fc] px-4 py-8 dark:bg-gray-950">

      {/* Login Card */}
      <div className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-7 shadow-lg shadow-gray-900/5 sm:w-2/3 sm:px-7 md:w-[30%] dark:border-gray-800 dark:bg-gray-900 dark:shadow-none">

        <div className="flex flex-col items-center">

          {/* Heading */}
          <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
            Login
          </h2>

          <p className="pb-5 pt-1 text-center text-sm text-gray-500 dark:text-gray-400">
            Login to continue
          </p>

          {/* Form */}
          <form
            onSubmit={submitHandler}
            className="flex w-full flex-col items-center"
          >
            <input
              type="text"
              placeholder="Enter username/email"
              className={`${inputClass} mb-4 md:w-6/7`}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
            />

            <input
              type="password"
              placeholder="Enter password"
              className={`${inputClass} mb-3 md:w-6/7`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            {/* Error */}
            {error && (
              <p className="mb-3 w-full text-center text-sm text-red-500 md:w-6/7">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="mb-4 w-full cursor-pointer rounded-lg bg-orange-500 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-orange-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 md:w-6/7"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Signup Link */}
          <p className="mb-2 text-center text-sm text-gray-600 dark:text-gray-300">
            Don't have an account?

            <Link
              to="/signup"
              className="px-1 font-semibold text-orange-500 underline underline-offset-2 transition hover:text-orange-600"
            >
              Signup
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
