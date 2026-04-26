import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Shield, Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";
import { verifySignupOTP } from "../services/authService.js";

function VerifySignupOTP() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [msg, setMsg] = useState("");
  const [isShake, setIsShake] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromSignup = new URLSearchParams(location.search).get("email");

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const shake = () => {
    setIsShake(true);
    setTimeout(() => setIsShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    
    if (otpValue.length !== 6) {
      setMsg("Please enter complete OTP");
      shake();
      return;
    }

    try {
      console.log("Verifying OTP for email:", emailFromSignup, "with OTP:", otpValue);
      await verifySignupOTP({ email: emailFromSignup, otp: otpValue });
      setMsg("Email verified successfully!");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMsg(err.response?.data?.message || "Invalid OTP");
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
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl mb-4 shadow-lg">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-transparent bg-clip-text mb-2">
              Verify Email
            </h2>
            <p className="text-gray-600 text-sm">Enter the 6-digit code sent to</p>
            <p className="text-violet-600 text-sm font-semibold mt-1">{emailFromSignup}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 text-center text-2xl font-bold bg-gray-50 border-2 border-gray-200 rounded-xl outline-none transition-all focus:border-violet-500 focus:bg-white focus:shadow-lg focus:shadow-violet-100"
                />
              ))}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3.5 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Verify OTP
            </button>
          </form>

          {msg && (
            <div className={`mt-5 p-4 ${msg.includes('Invalid') || msg.includes('complete') ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'} border rounded-xl`}>
              <p className={`text-center text-sm ${msg.includes('Invalid') || msg.includes('complete') ? 'text-red-600' : 'text-green-600'} font-medium`}>
                {msg}
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Didn't receive code?{" "}
              <button className="text-violet-600 font-semibold hover:text-fuchsia-600 transition-colors">
                Resend
              </button>
            </p>
          </div>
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

export default VerifySignupOTP;