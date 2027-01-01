/*
 * Writes the one-page placeholder behind each seeded credential, so the
 * review screens have a real file to open.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const UPLOADS = path.join(__dirname, "..", "uploads");

function escapeText(text) {
  return text.replace(/([\\()])/g, "\\$1");
}

function buildPdf(lines) {
  const text = lines
    .map(([size, y, value]) => `BT /F1 ${size} Tf 72 ${y} Td (${escapeText(value)}) Tj ET`)
    .join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(text, "latin1")} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = body.length;
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return String(offset).padStart(10, "0");
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.map((offset) => `${offset} 00000 n \n`).join("");
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

// same location and url as a document uploaded through the app
function writeSampleCredential(qualificationId, person, position) {
  const folder = path.join(UPLOADS, "qualifications", String(qualificationId));
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(
    path.join(folder, "document.pdf"),
    buildPdf([
      [20, 700, position],
      [13, 672, person],
      [10, 640, "Sample document from Blink's demo data. Not a real credential."],
    ])
  );
  return `/uploads/qualifications/${qualificationId}/document.pdf`;
}

module.exports = writeSampleCredential;
