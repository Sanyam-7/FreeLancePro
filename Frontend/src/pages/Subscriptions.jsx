import React, { useState, useEffect } from "react";
import {
  createSubscriptionOrderApi,
  verifySubscriptionPaymentApi,
  getCurrentUserApi
} from "../services/subscriptionApi";
import MainLayout from "../layouts/MainLayout";

const plans = [
  {
    name: "Free",
    price: 0,
    badge: "Current Plan",
    badgeColor: "#6b7280",
    tagline: "Get started for free",
    icon: "🌱",
    features: [
      { text: "2 Clients", included: true },
      { text: "5 Invoices / month", included: true },
      { text: "Basic Dashboard", included: true },
      { text: "Time Tracking", included: false },
      { text: "Priority Support", included: false },
    ],
    gradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    accentColor: "#64748b",
    borderColor: "#e2e8f0",
  },
  {
    name: "Pro",
    price: 199,
    badge: "Most Popular",
    badgeColor: "#7c3aed",
    tagline: "Everything you need to scale",
    icon: "⚡",
    popular: true,
    features: [
      { text: "Unlimited Clients", included: true },
      { text: "Unlimited Invoices", included: true },
      { text: "Advanced Analytics", included: true },
      { text: "Time Tracking", included: true },
      { text: "Priority Support", included: true },
    ],
    gradient: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #9333ea 100%)",
    accentColor: "#ffffff",
    borderColor: "#7c3aed",
  },
];

const CheckIcon = ({ filled }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    {filled ? (
      <>
        <circle cx="9" cy="9" r="9" fill="rgba(255,255,255,0.25)" />
        <path d="M5 9l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <circle cx="9" cy="9" r="8.5" stroke="rgba(100,116,139,0.3)" />
        <path d="M5 9l3 3 5-5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

const ParticleOrb = ({ style }) => (
  <div style={{
    position: "absolute",
    borderRadius: "50%",
    filter: "blur(60px)",
    pointerEvents: "none",
    opacity: 0.15,
    animation: "orbFloat 8s ease-in-out infinite",
    ...style,
  }} />
);

function PlanCard({ plan, index, onUpgrade, isLoading, isPro }) {
  const [hovered, setHovered] = useState(false);
  const [ripple, setRipple] = useState(false);

  const handleClick = () => {
    setRipple(true);
    setTimeout(() => setRipple(false), 600);
    onUpgrade(plan);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        borderRadius: "24px",
        overflow: "hidden",
        transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s ease",
        transform: hovered
          ? plan.popular ? "translateY(-10px) scale(1.02)" : "translateY(-6px)"
          : "translateY(0)",
        boxShadow: plan.popular
          ? hovered
            ? "0 30px 80px rgba(124,58,237,0.45), 0 0 0 1px rgba(124,58,237,0.6)"
            : "0 20px 60px rgba(124,58,237,0.3), 0 0 0 1px rgba(124,58,237,0.4)"
          : hovered
          ? "0 20px 50px rgba(0,0,0,0.12)"
          : "0 4px 20px rgba(0,0,0,0.06)",
        animation: `cardEnter 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.15}s both`,
        flex: "1",
        minWidth: "280px",
        maxWidth: "420px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {plan.popular && (
        <div style={{
          position: "absolute", inset: 0, borderRadius: "24px",
          background: "linear-gradient(135deg, rgba(79,70,229,0.15) 0%, rgba(147,51,234,0.15) 100%)",
          animation: "pulseGlow 3s ease-in-out infinite",
          pointerEvents: "none",
          zIndex: 0,
        }} />
      )}

      <div style={{
        background: plan.gradient,
        padding: "36px 32px 32px",
        position: "relative",
        zIndex: 1,
      }}>
        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "6px",
          background: plan.popular ? "rgba(255,255,255,0.2)" : "rgba(100,116,139,0.1)",
          backdropFilter: "blur(10px)",
          border: `1px solid ${plan.popular ? "rgba(255,255,255,0.3)" : "rgba(100,116,139,0.2)"}`,
          color: plan.popular ? "white" : "#475569",
          fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em",
          padding: "5px 12px", borderRadius: "100px",
          marginBottom: "20px",
          textTransform: "uppercase",
          animation: `badgePop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.15 + 0.3}s both`,
        }}>
          <span style={{ fontSize: "8px", animation: "spin 3s linear infinite" }}>★</span>
          {plan.popular
            ? isPro ? "Current Plan" : plan.badge
            : isPro ? "Free Plan" : plan.badge
          }
        </div>

        {/* Icon + Name */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "6px" }}>
          <span style={{
            fontSize: "32px", lineHeight: 1,
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.15))",
            animation: "iconFloat 4s ease-in-out infinite",
          }}>{plan.icon}</span>
          <h2 style={{
            margin: 0, fontSize: "28px", fontWeight: 800,
            letterSpacing: "-0.03em",
            color: plan.popular ? "white" : "#0f172a",
            fontFamily: "'Inter', sans-serif",
          }}>{plan.name}</h2>
        </div>

        <p style={{
          margin: "0 0 24px", fontSize: "14px",
          color: plan.popular ? "rgba(255,255,255,0.7)" : "#64748b",
        }}>{plan.tagline}</p>

        {/* Price */}
        <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
          <span style={{
            fontSize: "15px", fontWeight: 600,
            color: plan.popular ? "rgba(255,255,255,0.8)" : "#64748b",
            marginBottom: "4px",
          }}>₹</span>
          <span style={{
            fontSize: "52px", fontWeight: 900, lineHeight: 1,
            letterSpacing: "-0.04em",
            color: plan.popular ? "white" : "#0f172a",
            fontFamily: "'Inter', sans-serif",
            animation: `priceCount 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.15 + 0.2}s both`,
          }}>
            {plan.price === 0 ? "Free" : plan.price}
          </span>
          {plan.price > 0 && (
            <span style={{
              fontSize: "14px", color: "rgba(255,255,255,0.6)", marginLeft: "4px", marginBottom: "8px",
            }}>/mo</span>
          )}
        </div>
      </div>

      {/* Features */}
      <div style={{
        background: plan.popular ? "rgba(15,10,40,0.95)" : "white",
        padding: "28px 32px",
        borderTop: plan.popular ? "1px solid rgba(255,255,255,0.1)" : "1px solid #f1f5f9",
        position: "relative", zIndex: 1,
        flex: 1,
        display: "flex",
        flexDirection: "column",
      }}>
        <ul style={{ listStyle: "none", margin: "0 0 28px", padding: 0, display: "flex", flexDirection: "column", gap: "14px", flex: 1 }}>
          {plan.features.map((feature, fi) => (
            <li key={fi} style={{
              display: "flex", alignItems: "center", gap: "12px",
              animation: `featureSlide 0.4s ease ${index * 0.15 + fi * 0.07 + 0.4}s both`,
              opacity: feature.included ? 1 : 0.4,
            }}>
              <CheckIcon filled={plan.popular && feature.included} />
              <span style={{
                fontSize: "14px", fontWeight: 500,
                color: plan.popular ? (feature.included ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)") : (feature.included ? "#374151" : "#9ca3af"),
                textDecoration: !feature.included ? "line-through" : "none",
                textDecorationColor: "rgba(156,163,175,0.5)",
              }}>{feature.text}</span>
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        {plan.price > 0 ? (
          isPro ? (
            <div style={{
              width: "100%", padding: "16px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, rgba(79,70,229,0.15) 0%, rgba(147,51,234,0.15) 100%)",
              border: "2px solid rgba(124,58,237,0.4)",
              color: "#a78bfa", fontSize: "15px", fontWeight: 700,
              textAlign: "center", letterSpacing: "0.01em",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            }}>
              <span>✅</span> Active Plan
            </div>
          ) : (
          <button
            onClick={handleClick}
            disabled={isLoading}
            style={{
              width: "100%", padding: "16px",
              borderRadius: "14px", border: "none",
              cursor: isLoading ? "not-allowed" : "pointer",
              background: "linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)",
              color: "white", fontSize: "15px", fontWeight: 700,
              letterSpacing: "0.01em",
              position: "relative", overflow: "hidden",
              transition: "all 0.3s ease",
              transform: hovered && !isLoading ? "scale(1.02)" : "scale(1)",
              boxShadow: hovered ? "0 8px 25px rgba(99,102,241,0.5)" : "0 4px 15px rgba(99,102,241,0.3)",
              opacity: isLoading ? 0.7 : 1,
            }}
          >
            {ripple && (
              <span style={{
                position: "absolute", inset: 0,
                background: "radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 70%)",
                animation: "rippleExpand 0.6s ease forwards",
              }} />
            )}
            <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              {isLoading ? (
                <>
                  <span style={{ width: "16px", height: "16px", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                  Processing...
                </>
              ) : (
                <>Upgrade to Pro ⚡</>
              )}
            </span>
          </button>
          )
        ) : (
          <div style={{
            width: "100%", padding: "16px",
            borderRadius: "14px",
            border: isPro ? "2px dashed rgba(100,116,139,0.3)" : "2px dashed #e2e8f0",
            color: isPro ? "#94a3b8" : "#94a3b8",
            fontSize: "15px", fontWeight: 600,
            textAlign: "center", letterSpacing: "0.01em",
          }}>
            {isPro ? "Downgraded Plan" : "Your current plan"}
          </div>
        )}
      </div>
    </div>
  );
}

function Subscriptions() {
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

   const fetchUser = async () => {
    try {
      const { data } = await getCurrentUserApi();
      setUser(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // 💳 Upgrade
  const handleUpgrade = async (plan) => {
    if (plan.price === 0) return;

    setLoadingPlan(plan.name);

    try {
      const { data } = await createSubscriptionOrderApi({
        amount: plan.price,
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY,
        amount: data.order.amount,
        currency: "INR",
        order_id: data.order.id,

        handler: async function (response) {
          await verifySubscriptionPaymentApi(response);

          // 🔥 UPDATE USER STATE (NO RELOAD)
          await fetchUser();

          alert("🎉 Upgraded to PRO!");
          setLoadingPlan(null);
        },

        modal: {
          ondismiss: () => setLoadingPlan(null),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
      alert("Payment failed");
      setLoadingPlan(null);
    }
  };

  // 🧠 Plan check
  const isPro = user?.plan === "PRO";

  return (
    <MainLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(40px) scale(0.95); }
          to { opacity: 1; }
        }
        @keyframes badgePop {
          from { opacity: 0; transform: scale(0.7); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes featureSlide {
          from { opacity: 0; transform: translateX(-12px); }
          to { }
        }
        @keyframes priceCount {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes headerReveal {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes rippleExpand {
          from { opacity: 1; transform: scale(0); }
          to { opacity: 0; transform: scale(2); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes trustBadgeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(160deg, #f8faff 0%, #f3f0ff 40%, #faf5ff 100%)",
        position: "relative",
        overflowX: "hidden",
        overflowY: "visible",
        boxSizing: "border-box",
        fontFamily: "'Inter', sans-serif",
      }}>
        {/* Background orbs */}
        <ParticleOrb style={{ width: "500px", height: "500px", background: "#818cf8", top: "-100px", right: "-100px" }} />
        <ParticleOrb style={{ width: "400px", height: "400px", background: "#a78bfa", bottom: "100px", left: "-50px", animationDelay: "3s" }} />
        <ParticleOrb style={{ width: "300px", height: "300px", background: "#c084fc", top: "40%", right: "20%", animationDelay: "5s" }} />

        {/* Grid texture overlay */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.06) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: "960px", margin: "0 auto" }}>
          {/* Header */}
          <div style={{
            textAlign: "center", marginBottom: "56px",
            animation: "headerReveal 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both",
          }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(147,51,234,0.1))",
              border: "1px solid rgba(99,102,241,0.2)",
              borderRadius: "100px", padding: "8px 18px",
              fontSize: "13px", fontWeight: 600, color: "#7c3aed",
              marginBottom: "20px", letterSpacing: "0.05em",
              backdropFilter: "blur(10px)",
            }}>
              <span style={{ animation: "spin 4s linear infinite", display: "inline-block", fontSize: "12px" }}>✦</span>
              SIMPLE PRICING
            </div>

            <h1 style={{
              margin: "0 0 16px",
              fontSize: "clamp(32px, 5vw, 52px)",
              fontWeight: 900, letterSpacing: "-0.04em",
              background: "linear-gradient(135deg, #1e1b4b 0%, #4f46e5 50%, #9333ea 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              lineHeight: 1.1,
            }}>
              Choose your plan
            </h1>

            <p style={{
              margin: "0 auto",
              fontSize: "17px", color: "#64748b", fontWeight: 400,
              maxWidth: "480px", lineHeight: 1.6,
            }}>
              Start free, upgrade when you're ready. No hidden fees, cancel anytime.
            </p>
          </div>

          {/* Plan Cards */}
          <div style={{
            display: "flex",
            gap: "28px",
            justifyContent: "center",
            flexWrap: "wrap",
            alignItems: "stretch",
            paddingBottom: "16px",
          }}>
            {plans.map((plan, i) => (
              <PlanCard
                key={plan.name}
                plan={plan}
                index={i}
                onUpgrade={handleUpgrade}
                isLoading={loadingPlan === plan.name}
                isPro={isPro}
              />
            ))}
          </div>

          {/* Trust badges */}
          <div style={{
            display: "flex", justifyContent: "center", gap: "32px",
            marginTop: "52px", flexWrap: "wrap",
            animation: "trustBadgeIn 0.6s ease 0.8s both",
          }}>
            {[
              { icon: "🔒", text: "Secure Payments via Razorpay" },
              { icon: "↩️", text: "Cancel anytime" },
              { icon: "⚡", text: "Instant activation" },
            ].map((badge) => (
              <div key={badge.text} style={{
                display: "flex", alignItems: "center", gap: "8px",
                fontSize: "13px", color: "#94a3b8", fontWeight: 500,
              }}>
                <span style={{ fontSize: "14px" }}>{badge.icon}</span>
                {badge.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Subscriptions;