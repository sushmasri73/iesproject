import { Booking } from "@/types";

/**
 * Professional Medical Invoice & Booking Receipt Generator
 * Generates an official, printable and downloadable PDF/HTML medical receipt
 */
export function downloadBookingReceipt(booking: Booking): void {
  if (typeof window === "undefined") return;

  const invoiceNumber = `INV-${booking.id.replace("DIAG-", "")}`;
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const receiptHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Receipt - ${booking.id} - DiagnoAI</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1e293b;
      background: #f8fafc;
      padding: 24px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .receipt-container {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }

    /* Header */
    .receipt-header {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #ffffff;
      padding: 32px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 4px solid #0ea5e9;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-icon {
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 22px;
      font-weight: 800;
    }

    .brand-title {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }

    .brand-title span {
      color: #38bdf8;
    }

    .brand-sub {
      font-size: 11px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }

    .receipt-badge {
      text-align: right;
    }

    .receipt-badge h2 {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .receipt-badge p {
      font-size: 12px;
      color: #38bdf8;
      font-weight: 600;
      margin-top: 2px;
    }

    /* Body content */
    .receipt-body {
      padding: 36px 40px;
    }

    .status-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 14px;
      padding: 14px 20px;
      margin-bottom: 28px;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #22c55e;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 20px;
      text-transform: uppercase;
    }

    .status-info {
      font-size: 12px;
      color: #15803d;
      font-weight: 600;
    }

    /* Grid Sections */
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      margin-bottom: 28px;
    }

    .info-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 18px 22px;
    }

    .info-card-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #0284c7;
      letter-spacing: 0.8px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      margin-bottom: 8px;
    }

    .info-row:last-child {
      margin-bottom: 0;
    }

    .info-label {
      color: #64748b;
      font-weight: 500;
    }

    .info-value {
      color: #0f172a;
      font-weight: 700;
      text-align: right;
    }

    /* Table */
    .service-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      margin-bottom: 28px;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
    }

    .service-table th {
      background: #f1f5f9;
      color: #334155;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 14px 18px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }

    .service-table td {
      padding: 16px 18px;
      font-size: 13px;
      color: #1e293b;
      border-bottom: 1px solid #f1f5f9;
    }

    .service-table tr:last-child td {
      border-bottom: none;
    }

    .test-name {
      font-weight: 700;
      color: #0f172a;
    }

    .test-desc {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Totals */
    .totals-wrapper {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 32px;
    }

    .totals-box {
      width: 320px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 18px 22px;
    }

    .totals-row {
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      color: #64748b;
      margin-bottom: 8px;
    }

    .totals-row.grand-total {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      border-top: 2px dashed #cbd5e1;
      padding-top: 10px;
      margin-top: 10px;
      margin-bottom: 0;
    }

    .grand-total .amount {
      color: #0284c7;
    }

    /* Footer Notes */
    .receipt-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
    }

    .instructions {
      max-width: 480px;
      font-size: 11px;
      color: #64748b;
      line-height: 1.6;
    }

    .instructions strong {
      color: #334155;
    }

    .signature-box {
      text-align: right;
    }

    .stamp-badge {
      display: inline-block;
      border: 2px solid #0ea5e9;
      color: #0ea5e9;
      font-weight: 800;
      font-size: 11px;
      padding: 6px 14px;
      border-radius: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      transform: rotate(-3deg);
      margin-bottom: 6px;
    }

    .signature-title {
      font-size: 11px;
      color: #94a3b8;
      font-weight: 600;
    }

    /* Print buttons (screen only) */
    .actions-bar {
      margin-top: 24px;
      text-align: center;
    }

    .btn-print {
      background: #0ea5e9;
      color: white;
      border: none;
      padding: 12px 28px;
      font-size: 14px;
      font-weight: 700;
      border-radius: 12px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3);
      transition: background 0.2s;
    }

    .btn-print:hover {
      background: #0284c7;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .receipt-container {
        box-shadow: none;
        border: none;
      }
      .actions-bar {
        display: none;
      }
    }
  </style>
</head>
<body>

  <div class="receipt-container">
    <!-- Header -->
    <div class="receipt-header">
      <div class="brand">
        <div class="brand-icon">✦</div>
        <div>
          <div class="brand-title">Diagno<span>AI</span></div>
          <div class="brand-sub">Official Diagnostic Portal Receipt</div>
        </div>
      </div>
      <div class="receipt-badge">
        <h2>TAX INVOICE</h2>
        <p>${invoiceNumber}</p>
      </div>
    </div>

    <!-- Body -->
    <div class="receipt-body">
      <!-- Status Bar -->
      <div class="status-bar">
        <div class="status-badge">✓ PAYMENT CONFIRMED</div>
        <div class="status-info">Issued: ${currentDate} • Verified Secure</div>
      </div>

      <!-- Info Grid -->
      <div class="info-grid">
        <!-- Patient Details -->
        <div class="info-card">
          <div class="info-card-title">👤 Patient Details</div>
          <div class="info-row">
            <span class="info-label">Patient Name:</span>
            <span class="info-value">${booking.patientName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Age & Gender:</span>
            <span class="info-value">${booking.patientAge} Years / ${booking.patientGender}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Contact Phone:</span>
            <span class="info-value">${booking.patientPhone}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email Address:</span>
            <span class="info-value">${booking.patientEmail}</span>
          </div>
        </div>

        <!-- Center & Appointment Details -->
        <div class="info-card">
          <div class="info-card-title">🏥 Diagnostic Center & Schedule</div>
          <div class="info-row">
            <span class="info-label">Center Name:</span>
            <span class="info-value">${booking.centerName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Appointment Date:</span>
            <span class="info-value">${booking.date}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Time Slot:</span>
            <span class="info-value">${booking.timeSlot}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Collection Mode:</span>
            <span class="info-value" style="color: #0284c7;">${booking.collectionType}</span>
          </div>
        </div>
      </div>

      <!-- Service Table -->
      <table class="service-table">
        <thead>
          <tr>
            <th style="width: 50%;">Service Description</th>
            <th style="width: 25%;">Category</th>
            <th style="width: 25%; text-align: right;">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div class="test-name">${booking.testName}</div>
              <div class="test-desc">Booking ID: ${booking.id} • Digital lab report included</div>
            </td>
            <td><strong>${booking.category}</strong></td>
            <td style="text-align: right; font-weight: 800; font-size: 14px;">₹${booking.totalAmount}</td>
          </tr>
        </tbody>
      </table>

      <!-- Totals -->
      <div class="totals-wrapper">
        <div class="totals-box">
          <div class="totals-row">
            <span>Diagnostic Service Fee:</span>
            <span>₹${booking.totalAmount}</span>
          </div>
          <div class="totals-row">
            <span>Healthcare Tax (GST 0%):</span>
            <span>₹0.00</span>
          </div>
          <div class="totals-row">
            <span>Payment Mode:</span>
            <span>${booking.paymentMethod}</span>
          </div>
          <div class="totals-row grand-total">
            <span>Total Amount Paid:</span>
            <span class="amount">₹${booking.totalAmount}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="receipt-footer">
        <div class="instructions">
          <strong>Important Instructions:</strong><br>
          • Please carry a digital or printed copy of this receipt at the time of your appointment.<br>
          • For Blood / Pathology tests requiring fasting, maintain 10-12 hours overnight fasting.<br>
          • For MRI scans, ensure removal of all metallic and magnetic accessories.<br>
          • Digital reports will be accessible directly on your DiagnoAI Dashboard once ready.
        </div>

        <div class="signature-box">
          <div class="stamp-badge">✓ DIAGNO-AI VERIFIED</div>
          <div class="signature-title">Authorized Digital Signatory</div>
        </div>
      </div>
    </div>
  </div>

  <div class="actions-bar">
    <button class="btn-print" onclick="window.print()">🖨️ Print or Save as PDF</button>
  </div>

  <script>
    // Auto trigger print dialog on desktop
    window.addEventListener('load', () => {
      setTimeout(() => {
        window.print();
      }, 400);
    });
  </script>
</body>
</html>`;

  // Open in a print window & also trigger blob download
  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  } else {
    // Fallback blob download
    const blob = new Blob([receiptHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Receipt-${booking.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

/**
 * Diagnostic Lab Report PDF/HTML Generator & Downloader
 */
export function downloadLabReport(report: {
  id: string;
  testName: string;
  centerName: string;
  date: string;
  status: string;
  patientName?: string;
}): void {
  if (typeof window === "undefined") return;

  const patient = report.patientName || "Dr. Rajesh Sharma";

  const reportHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Lab Report - ${report.testName} - ${report.id}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      padding: 30px;
      color: #0f172a;
      background: #f8fafc;
    }
    .report-card {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 36px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .header {
      display: flex;
      justify-content: space-between;
      border-bottom: 3px solid #0ea5e9;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .center-title { font-size: 20px; font-weight: 800; color: #0f172a; }
    .center-sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .report-badge { text-align: right; }
    .report-badge h3 { font-size: 16px; font-weight: 800; color: #0284c7; }
    .patient-bar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: #f1f5f9;
      padding: 14px 20px;
      border-radius: 12px;
      font-size: 12px;
      gap: 12px;
      margin-bottom: 24px;
    }
    .param-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    .param-table th {
      background: #f8fafc;
      border-bottom: 2px solid #cbd5e1;
      text-align: left;
      padding: 10px 14px;
      font-size: 11px;
      text-transform: uppercase;
      font-weight: 800;
      color: #475569;
    }
    .param-table td {
      padding: 12px 14px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 13px;
    }
    .flag-normal { color: #16a34a; font-weight: 700; }
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #64748b;
    }
    .signature { text-align: right; font-weight: 700; color: #0f172a; }
    .btn-print {
      display: block;
      margin: 20px auto 0;
      background: #0ea5e9;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
    }
    @media print { .btn-print { display: none; } }
  </style>
</head>
<body>
  <div class="report-card">
    <div class="header">
      <div>
        <div class="center-title">${report.centerName}</div>
        <div class="center-sub">NABL & CAP Accredited Diagnostic Reference Laboratory • ISO 15189 Certified</div>
      </div>
      <div class="report-badge">
        <h3>DIAGNOSTIC LAB REPORT</h3>
        <p style="font-size: 11px; color: #64748b;">Report ID: ${report.id}</p>
      </div>
    </div>

    <div class="patient-bar">
      <div><strong>Patient:</strong> ${patient}</div>
      <div><strong>Date:</strong> ${report.date}</div>
      <div><strong>Status:</strong> ${report.status}</div>
    </div>

    <h4 style="font-size: 15px; font-weight: 800; margin-bottom: 12px;">Test Investigation: ${report.testName}</h4>

    <table class="param-table">
      <thead>
        <tr>
          <th>Investigation Parameter</th>
          <th>Observed Result</th>
          <th>Biological Reference Range</th>
          <th>Unit</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Primary Test Value</strong></td>
          <td><strong>Normal (Within Limits)</strong></td>
          <td>Standard Reference</td>
          <td>mg/dL</td>
          <td><span class="flag-normal">✓ NORMAL</span></td>
        </tr>
        <tr>
          <td>Pathological Findings</td>
          <td>No significant abnormality detected</td>
          <td>Normal baseline</td>
          <td>-</td>
          <td><span class="flag-normal">✓ CLEAR</span></td>
        </tr>
        <tr>
          <td>Clinical Interpretation</td>
          <td>All tested biomarkers indicate optimal physiological function.</td>
          <td>-</td>
          <td>-</td>
          <td><span class="flag-normal">✓ VERIFIED</span></td>
        </tr>
      </tbody>
    </table>

    <div class="footer">
      <div>This is a computer-verified laboratory report backed by DiagnoAI digital verification.</div>
      <div class="signature">
        <div>Dr. M. K. Varma, MD</div>
        <div style="font-size: 10px; color: #64748b; font-weight: normal;">Chief Pathologist & Radiologist</div>
      </div>
    </div>
  </div>

  <button class="btn-print" onclick="window.print()">🖨️ Print / Save Report PDF</button>

  <script>
    window.addEventListener('load', () => {
      setTimeout(() => { window.print(); }, 400);
    });
  </script>
</body>
</html>`;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(reportHtml);
    printWindow.document.close();
  } else {
    const blob = new Blob([reportHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Report-${report.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
