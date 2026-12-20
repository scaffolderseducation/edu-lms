/**
 * SHARED TRACEABLE WATERMARK HELPER — Scaffolders Education
 * Stamps exported PDFs, Word documents, and printed worksheets/lesson plans
 * with attribution, date, and user/guest traceability.
 */

import { auth } from "../firebase";

export function buildDocumentWatermarkText(docTitle = "Educational Document") {
  const dateStr = new Date().toISOString().slice(0, 10);
  const email = auth?.currentUser?.email;
  const userTag = email ? `Issued to ${email}` : "Issued via Web Study Session";
  return `© ${new Date().getFullYear()} Scaffolders Education (www.scaffolderseducation.in) · ${docTitle} · ${userTag} · Date: ${dateStr} · For Personal Classroom / Study Use Only — Commercial Resale Prohibited`;
}

export function buildDocumentWatermarkHtml(docTitle = "Educational Document") {
  const text = buildDocumentWatermarkText(docTitle)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<div style="margin-top:18px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:10px;color:#64748b;text-align:center;">${text}</div>`;
}
