import { COMPANY, formatKES } from "@/data/company";
import {
  CustomerProfile,
  SubmittedOrder,
  SubmittedQuote,
  SubmittedServiceRequest,
} from "@/context/StoreContext";

const INLINE_GELWO_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="64" height="64" fill="none">
  <g fill="#1D4ED8" opacity="0.85">
    <circle cx="72" cy="24" r="2.2"/><circle cx="82" cy="22" r="2.2"/><circle cx="92" cy="21" r="2.2"/>
    <circle cx="58" cy="34" r="2.3"/><circle cx="68" cy="32" r="2.3"/><circle cx="78" cy="30" r="2.3"/>
    <circle cx="46" cy="46" r="2.4"/><circle cx="56" cy="44" r="2.4"/><circle cx="66" cy="42" r="2.4"/>
    <circle cx="36" cy="60" r="2.5"/><circle cx="46" cy="58" r="2.5"/><circle cx="56" cy="55" r="2.5"/>
    <circle cx="29" cy="76" r="2.5"/><circle cx="39" cy="74" r="2.5"/><circle cx="49" cy="71" r="2.5"/>
    <circle cx="26" cy="94" r="2.5"/><circle cx="36" cy="92" r="2.5"/><circle cx="46" cy="89" r="2.5"/>
    <circle cx="27" cy="112" r="2.5"/><circle cx="37" cy="110" r="2.5"/><circle cx="47" cy="107" r="2.5"/>
    <circle cx="32" cy="130" r="2.5"/><circle cx="42" cy="127" r="2.5"/><circle cx="52" cy="124" r="2.5"/>
    <circle cx="41" cy="146" r="2.4"/><circle cx="51" cy="143" r="2.4"/><circle cx="61" cy="140" r="2.4"/>
    <circle cx="54" cy="160" r="2.3"/><circle cx="64" cy="156" r="2.3"/>
    <circle cx="70" cy="171" r="2.2"/><circle cx="80" cy="167" r="2.2"/>
  </g>
  <path d="M98 20 A82 82 0 0 1 182 135" stroke="#1E3A8A" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M148 38 A82 82 0 0 1 182 108" stroke="#22A83B" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="152" cy="41" r="6" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="3"/>
  <circle cx="177" cy="74" r="6" fill="#FFFFFF" stroke="#22A83B" stroke-width="3"/>
  <circle cx="182" cy="133" r="6" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
  <path d="M155 72 A52 52 0 1 0 156 132 L120 132 L120 112 L138 112 A33 33 0 1 1 138 88 Z" fill="#0B2265"/>
  <path d="M104 94 L164 94 L164 162 L144 162 L144 112 L104 112 Z" fill="#22A83B"/>
</svg>`;

function triggerHtmlDownload(html: string, filename: string) {
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadOrderReceiptOrInvoice(
  order: SubmittedOrder,
  docType: "RECEIPT" | "INVOICE" | "DELIVERY_NOTE"
) {
  const label = docType === "DELIVERY_NOTE" ? "DELIVERY NOTE" : docType;
  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;">${item.name}<br><small style="color:#64748b;">SKU: ${item.sku}</small></td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatKES(item.unitPriceKES)}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatKES(item.unitPriceKES * item.quantity)}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>GELWO ${label} - ${order.orderRef}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #17152B; margin: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #7C3AED; padding-bottom: 18px; }
    .brand { display: flex; gap: 14px; align-items: center; }
    .meta { text-align: right; font-size: 12px; color: #475569; }
    .badge { display: inline-block; background: #7C3AED; color: #fff; padding: 5px 12px; border-radius: 6px; font-weight: bold; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; font-size: 13px; }
    .box { background: #F7F9FC; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #17152B; color: #fff; padding: 10px; text-align: left; }
    .totals { margin-top: 16px; margin-left: auto; width: 280px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand { font-size: 16px; font-weight: bold; color: #7C3AED; border-top: 2px solid #17152B; padding-top: 8px !important; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ${INLINE_GELWO_LOGO_SVG}
      <div>
        <h2 style="margin:0;color:#17152B;">${COMPANY.name}</h2>
        <div style="font-size:11px;color:#7C3AED;font-weight:bold;">${COMPANY.tagline}</div>
        <div style="font-size:11px;color:#475569;margin-top:4px;">${COMPANY.contact.physicalAddress}</div>
        <div style="font-size:11px;color:#475569;">GPS: ${COMPANY.contact.gps.display} • ${COMPANY.contact.postalAddress}</div>
        <div style="font-size:11px;color:#475569;">Tel: ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} • ${COMPANY.contact.email}</div>
      </div>
    </div>
    <div class="meta">
      <div class="badge">OFFICIAL ${label}</div>
      <p style="margin:8px 0 2px;"><strong>Ref:</strong> ${order.orderRef}</p>
      <p style="margin:2px 0;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
      <p style="margin:2px 0;"><strong>Status:</strong> ${order.status}</p>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <strong>Customer / Billed To:</strong><br/>
      ${order.fullName}${order.organisation ? ` (${order.organisation})` : ""}<br/>
      Tel: ${order.phone}<br/>
      Email: ${order.email}
    </div>
    <div class="box">
      <strong>Delivery / Payment Terms:</strong><br/>
      Method: ${order.fulfilmentMethod.toUpperCase()}<br/>
      ${order.street}, ${order.estate}, ${order.town}, ${order.county}<br/>
      Payment: ${order.paymentPreference}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Item Description</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Unit Price (KES)</th>
        <th style="text-align:right;">Subtotal (KES)</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal:</span><span>${formatKES(order.subtotalKES)}</span></div>
    <div><span>Delivery / Handling:</span><span>${formatKES(order.deliveryFeeKES)}</span></div>
    <div class="grand"><span>Total (KES):</span><span>${formatKES(order.totalKES)}</span></div>
  </div>

  <div class="footer">
    Approved &amp; system-generated ${label.toLowerCase()} by ${COMPANY.name} • Currency: Kenyan Shillings (KES) • Bank: KCB Acc 1335480404
  </div>
</body>
</html>`;

  triggerHtmlDownload(html, `GELWO-${docType}-${order.orderRef}.html`);
}

export function downloadServiceReceiptOrInvoice(
  srv: SubmittedServiceRequest,
  docType: "RECEIPT" | "INVOICE" | "DELIVERY_NOTE"
) {
  const label = docType === "DELIVERY_NOTE" ? "SERVICE DELIVERY NOTE" : `SERVICE ${docType}`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>GELWO ${label} - ${srv.requestRef}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #17152B; margin: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #7C3AED; padding-bottom: 18px; }
    .brand { display: flex; gap: 14px; align-items: center; }
    .badge { display: inline-block; background: #087CFF; color: #fff; padding: 5px 12px; border-radius: 6px; font-weight: bold; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; font-size: 13px; }
    .box { background: #F7F9FC; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #17152B; color: #fff; padding: 10px; text-align: left; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ${INLINE_GELWO_LOGO_SVG}
      <div>
        <h2 style="margin:0;color:#17152B;">${COMPANY.name}</h2>
        <div style="font-size:11px;color:#7C3AED;font-weight:bold;">${COMPANY.tagline}</div>
        <div style="font-size:11px;color:#475569;margin-top:4px;">${COMPANY.contact.physicalAddress}</div>
        <div style="font-size:11px;color:#475569;">GPS: ${COMPANY.contact.gps.display} • ${COMPANY.contact.postalAddress}</div>
        <div style="font-size:11px;color:#475569;">Tel: ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} • ${COMPANY.contact.email}</div>
      </div>
    </div>
    <div style="text-align:right;font-size:12px;">
      <div class="badge">${label}</div>
      <p style="margin:8px 0 2px;"><strong>Service Ref:</strong> ${srv.requestRef}</p>
      <p style="margin:2px 0;"><strong>Date:</strong> ${new Date(srv.createdAt).toLocaleString()}</p>
      <p style="margin:2px 0;"><strong>Status:</strong> ${srv.status}</p>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <strong>Client / Organisation:</strong><br/>
      ${srv.customerOrOrg}<br/>
      Contact: ${srv.contactPerson}<br/>
      Tel: ${srv.phone} • ${srv.email}
    </div>
    <div class="box">
      <strong>Site &amp; Payment Terms:</strong><br/>
      Location: ${srv.siteLocation}<br/>
      ${srv.siteLat && srv.siteLng ? `GPS: ${srv.siteLat.toFixed(6)}, ${srv.siteLng.toFixed(6)}<br/>` : ""}
      Preferred Date: ${srv.preferredDate}<br/>
      Payment: Cash on Completion / KCB Acc 1335480404
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Service Division</th>
        <th>Scope of Work &amp; Technical Requirements</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding:12px;border-bottom:1px solid #e2e8f0;font-weight:bold;">${srv.serviceTitle}</td>
        <td style="padding:12px;border-bottom:1px solid #e2e8f0;">${srv.scopeDescription}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    Approved &amp; system-generated ${label.toLowerCase()} by ${COMPANY.name} • Currency: Kenyan Shillings (KES) • Bank: KCB Acc 1335480404
  </div>
</body>
</html>`;

  triggerHtmlDownload(html, `GELWO-SERVICE-${docType}-${srv.requestRef}.html`);
}

export function downloadBlankQuotationForm(
  customer: CustomerProfile,
  quoteRef?: string,
  quote?: SubmittedQuote
) {
  const ref = quote?.quoteRef || quoteRef || `GLW-QT-${Math.floor(100000 + Math.random() * 900000)}`;
  const blankRows = Array.from({ length: 6 })
    .map(
      (_, i) => `
      <tr>
        <td style="padding:12px;border:1px solid #cbd5e1;text-align:center;">${i + 1}</td>
        <td style="padding:12px;border:1px solid #cbd5e1;">${
          i === 0 && quote ? `${quote.productsRequested} — ${quote.specifications}` : ""
        }</td>
        <td style="padding:12px;border:1px solid #cbd5e1;text-align:center;">${
          i === 0 && quote ? quote.quantities : ""
        }</td>
        <td style="padding:12px;border:1px solid #cbd5e1;text-align:right;"></td>
        <td style="padding:12px;border:1px solid #cbd5e1;text-align:right;"></td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>GELWO Blank Quotation Form - ${customer.fullName}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #17152B; margin: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #7C3AED; padding-bottom: 18px; }
    .brand { display: flex; gap: 14px; align-items: center; }
    .badge { display: inline-block; background: #087CFF; color: #fff; padding: 5px 12px; border-radius: 6px; font-weight: bold; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; font-size: 13px; }
    .box { background: #F7F9FC; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #17152B; color: #fff; padding: 10px; text-align: left; }
    .progress { margin-top: 24px; padding: 14px; border-radius: 8px; background: #F7F9FC; border: 1px solid #cbd5e1; font-size: 12px; }
    .footer { margin-top: 28px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ${INLINE_GELWO_LOGO_SVG}
      <div>
        <h2 style="margin:0;color:#17152B;">${COMPANY.name}</h2>
        <div style="font-size:11px;color:#7C3AED;font-weight:bold;">${COMPANY.tagline}</div>
        <div style="font-size:11px;color:#475569;margin-top:4px;">${COMPANY.contact.physicalAddress}</div>
        <div style="font-size:11px;color:#475569;">GPS: ${COMPANY.contact.gps.display} • ${COMPANY.contact.postalAddress}</div>
        <div style="font-size:11px;color:#475569;">Tel: ${COMPANY.contact.primaryPhone} / ${COMPANY.contact.secondaryPhone} • ${COMPANY.contact.email}</div>
      </div>
    </div>
    <div style="text-align:right;font-size:12px;">
      <div class="badge">OFFICIAL QUOTATION FORM</div>
      <p style="margin:8px 0 2px;"><strong>Quotation Ref:</strong> ${ref}</p>
      <p style="margin:2px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      <p style="margin:2px 0;"><strong>Currency:</strong> Kenyan Shillings (KES)</p>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <strong>Prepared For (Customer):</strong><br/>
      Name: ${customer.fullName}<br/>
      ${customer.organisation ? `Organisation: ${customer.organisation}<br/>` : ""}
      Email: ${customer.email}<br/>
      Phone: ${customer.phone}
    </div>
    <div class="box">
      <strong>Payment &amp; Validity Terms:</strong><br/>
      • Cash on Delivery / Collection<br/>
      • Bank Transfer: Kenya Commercial Bank (KCB)<br/>
      • Account Number: <strong>1335480404</strong>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40px;text-align:center;">#</th>
        <th>Item / Service Description &amp; Specifications</th>
        <th style="width:80px;text-align:center;">Qty</th>
        <th style="width:130px;text-align:right;">Unit Price (KSh)</th>
        <th style="width:140px;text-align:right;">Total (KSh)</th>
      </tr>
    </thead>
    <tbody>
      ${blankRows}
    </tbody>
  </table>

  <div class="progress">
    <strong>Customer &amp; Admin Progress Tracker:</strong><br/><br/>
    [ &nbsp; ] Quotation Prepared &nbsp;&nbsp;
    [ &nbsp; ] Approved by Customer &nbsp;&nbsp;
    [ &nbsp; ] Invoice Issued &nbsp;&nbsp;
    [ &nbsp; ] Payment / Receipt Confirmed &nbsp;&nbsp;
    [ &nbsp; ] Delivery / Service Completed
  </div>

  <div class="footer">
    ${COMPANY.name} • ${COMPANY.contact.physicalAddress} • ${COMPANY.contact.email}
  </div>
</body>
</html>`;

  triggerHtmlDownload(html, `GELWO-Blank-Quotation-${customer.fullName.replace(/\s+/g, "_")}-${ref}.html`);
}
