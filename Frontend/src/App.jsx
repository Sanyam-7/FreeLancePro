import { BrowserRouter, Routes, Route } from "react-router-dom";

import Signup from "./pages/SignUp";
import VerifySignupOTP from "./pages/VerifySignupOTP";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyForgotOTP from "./pages/VerifyForgotOTP";
import ResetPassword from "./pages/ResetPassword";
import Clients from "./pages/Clients";
import WorkDashboard from "./pages/WorkDashboard";
import WorkDetails from "./pages/WorkDetails";
import CreateInvoice from "./pages/CreateInvoice";
import InvoiceList from "./pages/Invoices";
import InvoicePreview from "./pages/InvoicePreview";
import Expenses from "./pages/Expenses";
import TimeTracking from "./pages/TimeTracking";
import Settings from "./pages/PaymentSettings";
import Subscriptions from "./pages/Subscriptions";
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTH ROUTES */}
        <Route path="/" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifySignupOTP />} />
        <Route path="/login" element={<Login />} />

        {/* PASSWORD RESET ROUTES */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-forgot-otp" element={<VerifyForgotOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/invoices/create" element={<CreateInvoice />} />
        <Route path="/invoices" element={<InvoiceList />} />
        <Route path="/invoices/:id" element={<InvoicePreview />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/paymentSetting" element={<Settings />} />
        <Route path="/subscriptions" element={<Subscriptions />} />


        {/* PROTECTED HOME ROUTE */}
        <Route path="/home" element={<Home />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/work" element={<WorkDashboard />} />
        <Route path="/work/:id" element={<WorkDetails />} />
        <Route path="/time-tracking" element={<TimeTracking />} />
        

      </Routes>
    </BrowserRouter>
  );
}

export default App;
