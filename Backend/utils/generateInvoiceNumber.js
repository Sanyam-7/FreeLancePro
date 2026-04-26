export const generateInvoiceNumber = () => {
  const date = new Date();
  return `INV-${date.getFullYear()}-${Date.now()}`;
};
