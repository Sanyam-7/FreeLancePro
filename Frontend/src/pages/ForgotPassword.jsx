import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Shield, Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";
import { forgotPassword } from "../services/authService.js";

// ==================== FORGOT PASSWORD PAGE ====================

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [isShake, setIsShake] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const navigate = useNavigate();

  const shake = () => {
    setIsShake(true);
    setTimeout(() => setIsShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await forgotPassword({ email });
      navigate("/verify-forgot-otp?email=" + email);
      setMsg("OTP sent to your email!");
    } catch (err) {
      setMsg("Email not found");
      shake();
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className={`w-full max-w-md relative z-10 transition-all duration-500 ${isShake ? "animate-shake" : ""}`}>
        <div className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20">
          <button
            onClick={() => navigate("/login")}
            className="mb-4 flex items-center gap-2 text-gray-600 hover:text-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Login</span>
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl mb-4 shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-transparent bg-clip-text mb-2">
              Forgot Password?
            </h2>
            <p className="text-gray-600 text-sm">Enter your email to receive OTP</p>
          </div>

          <div className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className={`w-5 h-5 transition-colors ${focusedField === 'email' ? 'text-violet-500' : 'text-gray-400'}`} />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none transition-all focus:border-violet-500 focus:bg-white focus:shadow-lg focus:shadow-violet-100"
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField('')}
                required
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3.5 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Send OTP
            </button>
          </div>

          {msg && (
            <div className={`mt-5 p-4 ${msg.includes('not found') ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} border rounded-xl`}>
              <p className={`text-center text-sm ${msg.includes('not found') ? 'text-red-600' : 'text-green-600'} font-medium`}>
                {msg}
              </p>
            </div>
          )}
        </div>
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

export default ForgotPassword;