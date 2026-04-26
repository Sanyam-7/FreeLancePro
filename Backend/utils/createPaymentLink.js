import Razorpay from "razorpay";

export const createPaymentLink = async ({
  amount,
  invoiceNumber,
  client,
  userPayment,
}) => {
  const razorpay = new Razorpay({
    key_id: userPayment.publicKey,
    key_secret: process.env.RAZORPAY_SECRET,
  });

  const link = await razorpay.paymentLink.create({
    amount: Math.round(amount * 100),
    currency: "INR",
    description: `Invoice ${invoiceNumber}`,
    customer: {
      name: client.name,
      email: client.email,
    },
    notify: { sms: true, email: true },
    callback_method: "get",
  });

  return link;
};
