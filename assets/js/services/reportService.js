/**
 * LogiFlow Report Center Service
 * Generate and export reports as PDF, CSV, Excel
 * Backend-ready: mirrors GET /api/reports, POST /api/reports/generate
 */

const reportService = {
  generateFreightReport() {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const stats = typeof analyticsService !== "undefined" ? analyticsService.getDeliveryStats() : {};
    return {
      id: "RPT-" + Date.now(),
      title: "Freight Operations Report",
      generatedAt: new Date().toISOString(),
      type: "freight",
      data: {
        totalFreight: stats.total || 0,
        completed: stats.completed || 0,
        inTransit: stats.inTransit || 0,
        cancelled: stats.cancelled || 0,
        successRate: stats.successRate || 0,
        items: freights.slice(0, 100)
      }
    };
  },

  generateRevenueReport() {
    const revenue = typeof analyticsService !== "undefined" ? analyticsService.getRevenueData() : { labels: [], revenue: [], volume: [] };
    return {
      id: "RPT-" + Date.now(),
      title: "Revenue & Financial Report",
      generatedAt: new Date().toISOString(),
      type: "revenue",
      data: {
        labels: revenue.labels,
        revenue: revenue.revenue,
        volume: revenue.volume,
        totalRevenue: revenue.revenue.reduce((s, r) => s + r, 0),
        totalVolume: revenue.volume.reduce((s, v) => s + v, 0)
      }
    };
  },

  generateUserReport() {
    const users = typeof authService !== "undefined" ? authService.getUsers() : [];
    return {
      id: "RPT-" + Date.now(),
      title: "User Activity Report",
      generatedAt: new Date().toISOString(),
      type: "users",
      data: {
        totalUsers: users.length,
        factories: users.filter(u => u.role === "Factory").length,
        carriers: users.filter(u => u.role === "Carrier").length,
        admins: users.filter(u => u.role === "Administrator").length,
        items: users
      }
    };
  },

  exportToCSV(report) {
    if (!report || !report.data || !report.data.items) return;
    const items = report.data.items;
    if (items.length === 0) return;

    const headers = Object.keys(items[0]);
    const csvRows = [headers.join(",")];

    items.forEach(item => {
      const row = headers.map(h => {
        let val = item[h];
        if (val === null || val === undefined) val = "";
        if (typeof val === "object") val = JSON.stringify(val);
        val = String(val).replace(/"/g, '""');
        return `"${val}"`;
      });
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    this._downloadFile(csvContent, `${report.title.replace(/\s+/g, '_')}.csv`, "text/csv");

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("report_exported", `Report "${report.title}" exported as CSV`);
    }
  },

  exportToExcel(report) {
    if (!report || !report.data || !report.data.items) return;
    const items = report.data.items;
    if (items.length === 0) return;

    const headers = Object.keys(items[0]);
    let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">';
    html += '<head><meta charset="UTF-8"></head><body><table border="1">';
    html += '<tr>' + headers.map(h => `<th style="background:#2563eb;color:white;font-weight:bold;padding:8px;">${h}</th>`).join('') + '</tr>';

    items.forEach(item => {
      html += '<tr>' + headers.map(h => {
        let val = item[h];
        if (val === null || val === undefined) val = "";
        if (typeof val === "object") val = JSON.stringify(val);
        return `<td style="padding:6px;">${val}</td>`;
      }).join('') + '</tr>';
    });

    html += '</table></body></html>';
    this._downloadFile(html, `${report.title.replace(/\s+/g, '_')}.xls`, "application/vnd.ms-excel");

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("report_exported", `Report "${report.title}" exported as Excel`);
    }
  },

  exportToPDF(report) {
    const printWindow = window.open("", "_blank");
    let html = `<html><head><title>${report.title}</title>
      <style>
        body{font-family:'Plus Jakarta Sans',sans-serif;padding:40px;color:#0f172a;}
        h1{color:#2563eb;font-size:24px;} h2{color:#475569;font-size:16px;}
        table{width:100%;border-collapse:collapse;margin:20px 0;font-size:12px;}
        th{background:#2563eb;color:white;padding:8px 12px;text-align:left;}
        td{padding:6px 12px;border-bottom:1px solid #e2e8f0;}
        tr:nth-child(even){background:#f8fafc;}
        .stat{display:inline-block;margin:0 20px 10px 0;padding:10px 16px;background:#f1f5f9;border-radius:8px;}
        .stat-value{font-size:20px;font-weight:800;color:#2563eb;}
        .stat-label{font-size:11px;color:#64748b;}
      </style>
    </head><body>`;

    html += `<h1>${report.title}</h1>`;
    html += `<p style="color:#94a3b8;font-size:12px;">Generated: ${new Date(report.generatedAt).toLocaleString()}</p>`;

    if (report.data) {
      const excludeKeys = ["items", "labels"];
      const summaryKeys = Object.keys(report.data).filter(k => !excludeKeys.includes(k) && !Array.isArray(report.data[k]));
      if (summaryKeys.length > 0) {
        html += '<div style="margin:20px 0;">';
        summaryKeys.forEach(k => {
          html += `<div class="stat"><div class="stat-label">${k}</div><div class="stat-value">${report.data[k]}</div></div>`;
        });
        html += '</div>';
      }

      if (report.data.items && report.data.items.length > 0) {
        const headers = Object.keys(report.data.items[0]).filter(h => typeof report.data.items[0][h] !== "object");
        html += '<table><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
        report.data.items.slice(0, 50).forEach(item => {
          html += '<tr>' + headers.map(h => `<td>${item[h] || ''}</td>`).join('') + '</tr>';
        });
        html += '</table>';
      }
    }

    html += `<p style="color:#cbd5e1;font-size:10px;margin-top:30px;">LogiFlow Logistics Platform © 2026</p>`;
    html += '</body></html>';

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("report_exported", `Report "${report.title}" exported as PDF`);
    }
  },

  _downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  getReportPreviewHTML(report) {
    if (!report) return "<p>No report data.</p>";
    let html = `<div class="p-4">
      <h3 class="text-lg font-bold text-white mb-1">${report.title}</h3>
      <p class="text-xs text-slate-400 mb-4">Generated: ${new Date(report.generatedAt).toLocaleString()}</p>`;

    if (report.data && report.data.items && report.data.items.length > 0) {
      const headers = Object.keys(report.data.items[0]).filter(h => typeof report.data.items[0][h] !== "object").slice(0, 6);
      html += `<div class="overflow-x-auto"><table class="w-full text-xs"><thead class="bg-slate-800 text-slate-400"><tr>`;
      headers.forEach(h => { html += `<th class="p-3 text-left">${h}</th>`; });
      html += `</tr></thead><tbody class="divide-y divide-slate-800">`;
      report.data.items.slice(0, 10).forEach(item => {
        html += `<tr class="hover:bg-slate-800/40">`;
        headers.forEach(h => { html += `<td class="p-3 text-slate-300">${item[h] || ''}</td>`; });
        html += `</tr>`;
      });
      html += `</tbody></table></div>`;
    }

    html += `</div>`;
    return html;
  }
};
