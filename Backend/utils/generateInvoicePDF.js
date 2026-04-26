import PDFDocument from "pdfkit";
import QRCode from "qrcode";


export const generateInvoicePDF = async (invoice) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => resolve(Buffer.concat(buffers)));

      /* ================= HEADER ================= */
      doc
        .rect(0, 0, 612, 100)
        .fill("#2563eb");

      doc
        .fillColor("#ffffff")
        .fontSize(26)
        .font("Helvetica-Bold")
        .text(invoice.seller.businessName, 50, 35);

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#e0e7ff")
        .text(invoice.seller.address || "", 50, 68);

      /* ================= INVOICE INFO (Right side of header) ================= */
      doc
        .fillColor("#ffffff")
        .fontSize(20)
        .font("Helvetica-Bold")
        .text("INVOICE", 450, 35, { align: "right", width: 100 });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#e0e7ff")
        .text(`#${invoice.invoiceNumber}`, 420, 63, { align: "right", width: 130 })
        .text(`Date: ${invoice.invoiceDate.toDateString()}`, 420, 78, { align: "right", width: 130 });

      /* ================= BILL TO & DUE DATE SECTION ================= */
      const billToTop = 140;

      // Bill To Box
      doc
        .fillColor("#000000")
        .roundedRect(50, billToTop, 240, 100, 5)
        .fillAndStroke("#f8fafc", "#e2e8f0");

      doc
        .fillColor("#64748b")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text("BILL TO", 65, billToTop + 15);

      doc
        .fillColor("#0f172a")
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(invoice.clientId.name, 65, billToTop + 35, { width: 210 });

      doc
        .fillColor("#475569")
        .fontSize(10)
        .font("Helvetica")
        .text(invoice.clientId.address || "", 65, billToTop + 55, { width: 210 });

      // Due Date Box
      doc
        .roundedRect(320, billToTop, 230, 100, 5)
        .fillAndStroke("#fef3c7", "#fbbf24");

      doc
        .fillColor("#92400e")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text("PAYMENT DUE", 335, billToTop + 15);

      doc
        .fillColor("#78350f")
        .fontSize(22)
        .font("Helvetica-Bold")
        .text(invoice.dueDate.toDateString(), 335, billToTop + 40);

      doc
        .fillColor("#92400e")
        .fontSize(10)
        .font("Helvetica")
        .text(`Amount Due: ₹${invoice.totalAmount}`, 335, billToTop + 72);

      /* ================= ITEMS TABLE ================= */
      const tableTop = 280;

      // Table Header Background
      doc
        .rect(50, tableTop, 500, 30)
        .fill("#f1f5f9");

      // Table Headers
      doc
        .fillColor("#334155")
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("DESCRIPTION", 65, tableTop + 10)
        .text("QTY", 340, tableTop + 10, { width: 50, align: "center" })
        .text("RATE", 410, tableTop + 10, { width: 60, align: "right" })
        .text("AMOUNT", 480, tableTop + 10, { width: 70, align: "right" });

      // Table Border
      doc
        .strokeColor("#cbd5e1")
        .lineWidth(1)
        .rect(50, tableTop, 500, 30)
        .stroke();

      // Table Items
      let y = tableTop + 45;
      doc.font("Helvetica").fontSize(10).fillColor("#1e293b");

      invoice.items.forEach((item, index) => {
        // Alternating row background
        if (index % 2 === 0) {
          doc.rect(50, y - 8, 500, 28).fill("#fafafa");
        }

        doc
          .fillColor("#1e293b")
          .text(item.title, 65, y, { width: 250 })
          .text(item.quantity.toString(), 340, y, { width: 50, align: "center" })
          .text(`₹${item.rate.toFixed(2)}`, 410, y, { width: 60, align: "right" })
          .text(`₹${item.amount.toFixed(2)}`, 480, y, { width: 70, align: "right" });

        y += 28;
      });

      // Table Bottom Border
      doc
        .strokeColor("#cbd5e1")
        .lineWidth(1)
        .moveTo(50, y - 8)
        .lineTo(550, y - 8)
        .stroke();

      /* ================= TOTALS SECTION ================= */
      y += 25;

      doc
        .fontSize(10)
        .fillColor("#475569")
        .font("Helvetica")
        .text("Subtotal", 410, y, { width: 60, align: "right" })
        .fillColor("#1e293b")
        .text(`₹${invoice.subtotal.toFixed(2)}`, 480, y, { width: 70, align: "right" });

      y += 22;
      doc
        .fillColor("#475569")
        .text(`GST (${invoice.gstPercent}%)`, 410, y, { width: 60, align: "right" })
        .fillColor("#1e293b")
        .text(`₹${invoice.gstAmount.toFixed(2)}`, 480, y, { width: 70, align: "right" });

      y += 8;
      doc
        .strokeColor("#cbd5e1")
        .lineWidth(1)
        .moveTo(400, y)
        .lineTo(550, y)
        .stroke();

      y += 18;
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("Total Amount", 410, y, { width: 60, align: "right" })
        .fontSize(14)
        .fillColor("#2563eb")
        .text(`₹${invoice.totalAmount.toFixed(2)}`, 480, y, { width: 70, align: "right" });

      /* ================= BANK DETAILS SECTION ================= */
      y += 50;

      doc
        .roundedRect(50, y, 500, 90, 5)
        .fillAndStroke("#f8fafc", "#e2e8f0");

      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor("#334155")
        .text("BANK DETAILS", 65, y + 15);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#475569")
        .text(`Bank Name: ${invoice.seller.bankName}`, 65, y + 38)
        .text(`Account Number: ${invoice.seller.accountNumber}`, 65, y + 55)
        .text(`IFSC Code: ${invoice.seller.ifsc}`, 65, y + 72);

      /* ================= PAYMENT QR ================= */
    if (invoice.paymentUrl && invoice.status !== "paid") {
    const qrImage = await QRCode.toDataURL(invoice.paymentUrl);

    doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor("#334155")
        .text("Scan to Pay", 400, y + 20);

    doc.image(qrImage, 400, y + 40, { width: 120 });

    doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#475569")
        .text(invoice.paymentUrl, 50, y + 150, {
        align: "center",
        width: 500,
        });
    }


      /* ================= FOOTER ================= */
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#94a3b8")
        .text(
          "Thank you for your business!",
          50,
          750,
          { align: "center", width: 500 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};