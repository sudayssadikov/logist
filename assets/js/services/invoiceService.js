/**
 * LogiFlow Invoice Center Service
 * Generate, preview, and manage professional invoices from freight data
 * Backend-ready: mirrors POST /api/invoices, GET /api/invoices, GET /api/invoices/:id
 */

const invoiceService = {
  getInvoices() {
    return storage.getCollection(storage.keys.INVOICES);
  },

  getInvoiceById(id) {
    return storage.getById(storage.keys.INVOICES, id);
  },

  getInvoicesByStatus(status) {
    return storage.getByField(storage.keys.INVOICES, "status", status);
  },

  generateFromFreight(freightId) {
    const freight = typeof freightService !== "undefined" ? freightService.getFreightById(freightId) : null;
    if (!freight) return null;

    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    const subtotal = freight.maxPrice || 0;
    const taxRate = 0.12;
    const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
    const total = subtotal + taxAmount;

    const invoice = {
      id: "INV-" + Math.floor(10000 + Math.random() * 90000),
      freightId: freight.id,
      freightName: freight.name,
      origin: freight.origin,
      destination: freight.destination,
      weight: freight.weight,
      truckType: freight.truckType,
      companyName: freight.factoryName || "LogiFlow Client",
      companyLogo: null,
      issuedBy: user ? `${user.firstName} ${user.lastName}` : "System",
      issuedDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      subtotal,
      taxRate,
      taxAmount,
      total,
      currency: "USD",
      status: "Unpaid",
      notes: `Invoice for freight shipment ${freight.name} from ${freight.origin} to ${freight.destination}.`,
      lineItems: [
        { description: `Freight Transport: ${freight.name}`, qty: 1, unitPrice: subtotal, total: subtotal },
        { description: `Insurance & Documentation`, qty: 1, unitPrice: 0, total: 0 }
      ]
    };

    const result = storage.post(storage.keys.INVOICES, invoice);
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("invoice_created", `Invoice ${invoice.id} generated for freight ${freightId}`, { invoiceId: invoice.id, freightId });
    }
    return result;
  },

  createInvoice(data) {
    const subtotal = data.subtotal || 0;
    const taxRate = data.taxRate || 0.12;
    const taxAmount = Math.round(subtotal * taxRate * 100) / 100;

    const invoice = {
      id: "INV-" + Math.floor(10000 + Math.random() * 90000),
      issuedDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      subtotal,
      taxRate,
      taxAmount,
      total: subtotal + taxAmount,
      currency: "USD",
      status: "Unpaid",
      lineItems: [],
      ...data
    };
    return storage.post(storage.keys.INVOICES, invoice);
  },

  updateInvoiceStatus(id, status) {
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("invoice_status_updated", `Invoice ${id} marked as ${status}`, { invoiceId: id, status });
    }
    return storage.put(storage.keys.INVOICES, id, { status });
  },

  deleteInvoice(id) {
    return storage.delete(storage.keys.INVOICES, id);
  },

  getInvoiceHTML(invoiceId) {
    const inv = this.getInvoiceById(invoiceId);
    if (!inv) return "";

    return `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:800px;margin:0 auto;padding:40px;color:#0f172a;">
        <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:40px;">
          <div>
            <h1 style="font-size:28px;font-weight:800;color:#2563eb;margin:0;">INVOICE</h1>
            <p style="color:#64748b;font-size:13px;margin:4px 0 0;">${inv.id}</p>
          </div>
          <div style="text-align:right;">
            <h2 style="font-size:18px;font-weight:800;margin:0;">LogiFlow Logistics</h2>
            <p style="color:#64748b;font-size:12px;margin:4px 0 0;">Next-Gen Freight Platform</p>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;margin-bottom:30px;">
          <div>
            <p style="font-size:11px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 4px;">Bill To</p>
            <p style="font-weight:700;margin:0;">${inv.companyName}</p>
          </div>
          <div style="text-align:right;">
            <p style="font-size:11px;color:#94a3b8;margin:0;">Issued: <strong>${inv.issuedDate}</strong></p>
            <p style="font-size:11px;color:#94a3b8;margin:2px 0 0;">Due: <strong>${inv.dueDate}</strong></p>
            <p style="margin:4px 0 0;"><span style="padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;background:${inv.status === 'Paid' ? '#dcfce7' : '#fef3c7'};color:${inv.status === 'Paid' ? '#16a34a' : '#d97706'};">${inv.status}</span></p>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
          <thead>
            <tr style="background:#f1f5f9;font-size:11px;text-transform:uppercase;color:#64748b;font-weight:700;">
              <th style="padding:10px 12px;text-align:left;">Description</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:right;">Unit Price</th>
              <th style="padding:10px 12px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${(inv.lineItems || []).map(li => `
              <tr style="border-bottom:1px solid #e2e8f0;font-size:13px;">
                <td style="padding:10px 12px;">${li.description}</td>
                <td style="padding:10px 12px;text-align:center;">${li.qty}</td>
                <td style="padding:10px 12px;text-align:right;">$${li.unitPrice.toLocaleString()}</td>
                <td style="padding:10px 12px;text-align:right;font-weight:600;">$${li.total.toLocaleString()}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div style="text-align:right;margin-bottom:30px;">
          <p style="font-size:13px;color:#64748b;margin:4px 0;">Subtotal: <strong>$${inv.subtotal.toLocaleString()}</strong></p>
          <p style="font-size:13px;color:#64748b;margin:4px 0;">Tax (${(inv.taxRate * 100).toFixed(0)}%): <strong>$${inv.taxAmount.toLocaleString()}</strong></p>
          <p style="font-size:20px;font-weight:800;color:#2563eb;margin:8px 0 0;">Total: $${inv.total.toLocaleString()}</p>
        </div>

        <div style="border-top:1px solid #e2e8f0;padding-top:16px;">
          <p style="font-size:11px;color:#94a3b8;margin:0;">${inv.notes || ''}</p>
          <p style="font-size:10px;color:#cbd5e1;margin:8px 0 0;">Generated by LogiFlow Logistics Platform © 2026</p>
        </div>
      </div>
    `;
  },

  printInvoice(invoiceId) {
    const html = this.getInvoiceHTML(invoiceId);
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`<html><head><title>Invoice ${invoiceId}</title></head><body>${html}</body></html>`);
    printWindow.document.close();
    printWindow.print();
  },

  getInvoiceStats() {
    const invoices = this.getInvoices();
    return {
      total: invoices.length,
      paid: invoices.filter(i => i.status === "Paid").length,
      unpaid: invoices.filter(i => i.status === "Unpaid").length,
      overdue: invoices.filter(i => i.status === "Overdue").length,
      totalAmount: invoices.reduce((s, i) => s + (i.total || 0), 0),
      paidAmount: invoices.filter(i => i.status === "Paid").reduce((s, i) => s + (i.total || 0), 0)
    };
  }
};
