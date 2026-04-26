import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import toast from "react-hot-toast";
import {
  connectPaymentAccount,
  getPaymentConfig,
  disconnectPaymentAccount,
} from "../services/paymentService";

export default function PaymentSettings() {
  const [form, setForm] = useState({
    provider: "razorpay",
    accountId: "",
    publicKey: "",
  });

  const [loading, setLoading] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [connected, setConnected] = useState(false);

  /* ---------- LOAD SAVED CONFIG ---------- */
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const res = await getPaymentConfig();
      if (res.data?.connected) {
        setForm({
          provider: res.data.provider,
          accountId: res.data.accountId,
          publicKey: res.data.publicKey,
        });
        setConnected(true);
      }
    } catch {
      console.log("No payment config found");
    }
  };

  /* ---------- VALIDATION ---------- */
  const isFormValid =
    form.provider &&
    form.accountId.trim().length > 3 &&
    form.publicKey.trim().length > 5;

  /* ---------- SAVE ---------- */
  const submit = async () => {
    if (!isFormValid) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      await connectPaymentAccount(form);
      toast.success("Payment account connected successfully");
      setConnected(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to connect account");
    }
    setLoading(false);
  };

  /* ---------- DISCONNECT ---------- */
  const handleDisconnect = async () => {
    const confirm = window.confirm(
      "Are you sure? This will remove payment links from invoices."
    );

    if (!confirm) return;

    setDisconnecting(true);
    try {
      await disconnectPaymentAccount();
      toast.success("Payment account disconnected");

      setForm({
        provider: "razorpay",
        accountId: "",
        publicKey: "",
      });
      setConnected(false);
    } catch {
      toast.error("Failed to disconnect account");
    }
    setDisconnecting(false);
  };

  return (
    <MainLayout>
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow space-y-4">
        <h1 className="text-2xl font-bold">Payment Settings</h1>

        <p className="text-slate-600 text-sm">
          Connect your payment account to receive payments directly from invoices.
        </p>

        {/* PROVIDER */}
        <div>
          <label className="text-sm font-medium">Payment Provider</label>
          <select
            className="border p-2 rounded w-full mt-1"
            value={form.provider}
            onChange={(e) =>
              setForm({ ...form, provider: e.target.value })
            }
            disabled={connected}
          >
            <option value="razorpay">Razorpay</option>
            <option value="stripe">Stripe</option>
          </select>
        </div>

        {/* ACCOUNT ID */}
        <div>
          <label className="text-sm font-medium">Account ID *</label>
          <input
            className="border p-2 rounded w-full mt-1"
            placeholder="acc_xxxxxxxx"
            value={form.accountId}
            onChange={(e) =>
              setForm({ ...form, accountId: e.target.value })
            }
            disabled={connected}
          />
        </div>

        {/* PUBLIC KEY */}
        <div>
          <label className="text-sm font-medium">Public Key *</label>
          <input
            className="border p-2 rounded w-full mt-1"
            placeholder="rzp_live_xxxxx"
            value={form.publicKey}
            onChange={(e) =>
              setForm({ ...form, publicKey: e.target.value })
            }
            disabled={connected}
          />
        </div>

        {/* ACTION BUTTONS */}
        {!connected ? (
          <button
            onClick={submit}
            disabled={loading || !isFormValid}
            className={`w-full py-2 rounded text-white font-semibold transition ${
              loading || !isFormValid
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Saving..." : "Connect Payment Account"}
          </button>
        ) : (
          <button
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="w-full py-2 rounded bg-red-600 hover:bg-red-700 text-white font-semibold"
          >
            {disconnecting ? "Disconnecting..." : "Disconnect Payment Account"}
          </button>
        )}

        {/* STATUS */}
        {connected && (
          <div className="bg-green-50 border border-green-200 p-3 rounded text-green-700 text-sm">
            ✅ Payment account connected successfully
          </div>
        )}
      </div>
    </MainLayout>
  );
}
