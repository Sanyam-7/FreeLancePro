import React, { useState } from "react";
import { Eye, EyeOff, Mail, Lock, User, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService.js";

function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isShake, setIsShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("");

  const navigate = useNavigate();


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isValidPassword = (password) =>
    password.length >= 6;

  const shake = () => {
    setIsShake(true);
    setTimeout(() => setIsShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.");
      shake();
      return;
    }

    if (!isValidPassword(form.password)) {
      setError("Password must be at least 6 characters long.");
      shake();
      return;
    }

    try {
      // Simulated success for demo
      const res = await registerUser(form);
      setMessage("Account created successfully! 🎉");
      setForm({ name: "", email: "", password: "" });
      navigate("/verify-otp?email=" + form.email);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      shake();
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      <div
        className={`w-full max-w-md relative z-10 transition-all duration-500 ${
          isShake ? "animate-shake" : ""
        }`}
      >
        {/* Glass morphism card */}
        <div className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20">
          {/* Header with icon */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl mb-4 shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-transparent bg-clip-text mb-2">
              Create Account
            </h2>
            <p className="text-gray-600 text-sm">Join us today and get started</p>
          </div>

          <div className="space-y-5">
            {/* Name Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className={`w-5 h-5 transition-colors ${focusedField === 'name' ? 'text-violet-500' : 'text-gray-400'}`} />
              </div>
              <input
                name="name"
                type="text"
                placeholder="Full Name"
                value={form.name}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none transition-all focus:border-violet-500 focus:bg-white focus:shadow-lg focus:shadow-violet-100"
                onChange={handleChange}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField('')}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            {/* Email Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className={`w-5 h-5 transition-colors ${focusedField === 'email' ? 'text-violet-500' : 'text-gray-400'}`} />
              </div>
              <input
                name="email"
                type="email"
                placeholder="Email Address"
                value={form.email}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none transition-all focus:border-violet-500 focus:bg-white focus:shadow-lg focus:shadow-violet-100"
                onChange={handleChange}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField('')}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className={`w-5 h-5 transition-colors ${focusedField === 'password' ? 'text-violet-500' : 'text-gray-400'}`} />
              </div>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={form.password}
                className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none transition-all focus:border-violet-500 focus:bg-white focus:shadow-lg focus:shadow-violet-100"
                onChange={handleChange}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('')}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-violet-500 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3.5 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-6"
            >
              Create Account
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-center text-sm text-red-600 font-medium">
                {error}
              </p>
            </div>
          )}

          {message && (
            <div className="mt-5 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-center text-sm text-green-600 font-medium">
                {message}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{" "}
              <a href="/login" className="text-violet-600 font-semibold hover:text-fuchsia-600 transition-colors">
                Sign In
              </a>
            </p>
          </div>
        </div>

        {/* Bottom decorative text */}
        <p className="text-center mt-6 text-white/80 text-sm">
          By signing up, you agree to our Terms & Privacy Policy
        </p>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.6s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>
    </div>
  );
}

export default Signup;