import "server-only"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { ContactFormTypes } from "./validators/contact"

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

export async function contactEmail({ name, email, phone, message }: ContactFormTypes) {
  const header = await readFile(join(process.cwd(), "lib/email-assets/csb-header.jpg")).catch(() => null)
  const submitted = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short"
  }).format(new Date())
  const subject = "New project inquiry from " + name.replace(/\s+/g, " ")
  const text = [
    "CSB General Construction",
    "New project inquiry",
    submitted,
    "",
    "Name: " + name,
    "Email: " + email,
    ...(phone ? ["Phone: " + phone] : []),
    "",
    "Project details",
    message,
    "",
    "Reply to this email to contact the customer."
  ].join("\n")
  const address = escapeHtml(email)
  const mailto = "mailto:" + encodeURIComponent(email).replace("%40", "@")
  const digits = phone?.replace(/[\s().-]/g, "")
  const phoneText = escapeHtml(phone || "")
  const phoneLine =
    digits && /^\+?\d{7,15}$/.test(digits)
      ? `<a style="color:#242424" href="tel:${digits}">${phoneText}</a>`
      : phoneText
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New project inquiry</title>
</head>
<body style="margin:0;background:#f3f4f5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f4f5">
<tr><td align="center" style="padding:20px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
    style="max-width:600px;background:#ffffff;color:#202020;font:16px/24px Arial,Helvetica,sans-serif;text-align:left;table-layout:fixed">
    <tr><td bgcolor="#202020" style="color:white;border-bottom:4px solid #ff9800">
      ${header ? '<img src="cid:csb-header" width="600" alt="CSB General Construction" style="display:block;width:100%;height:auto">' : '<p style="margin:20px 6%;font-size:20px;font-weight:bold">CSB General Construction</p>'}
    </td></tr>
    <tr><td style="padding:30px 6% 26px;overflow-wrap:anywhere;word-break:break-word">
      <h1 style="font-size:28px;line-height:34px;margin:0 0 6px;letter-spacing:-0.6px">New project inquiry</h1>
      <p style="margin:0 0 24px;color:#60656c;font-size:14px">${submitted}</p>
      <div style="border-top:1px solid #dedfe1;padding:22px 0">
        <h2 style="margin:0 0 6px;font-size:21px;line-height:28px">${escapeHtml(name)}</h2>
        <a style="color:#242424" href="${mailto}">${address}</a>
        ${phone ? "<br>" + phoneLine : ""}
      </div>
      <div style="padding:18px 20px;background:#f6f6f6;border-left:4px solid #ff9800">
        <h2 style="margin:0 0 8px;font-size:13px;line-height:19px;text-transform:uppercase;letter-spacing:1.2px;color:#57595c">Project details</h2>
        <p style="margin:0;line-height:25px">${escapeHtml(message).replace(/\r\n?|\n/g, "<br>")}</p>
      </div>
      <p style="margin:26px 0 14px"><a href="${mailto}?subject=Your%20project%20inquiry%20with%20CSB" style="display:inline-block;background:#ff9c13;padding:13px 22px;border-radius:6px;text-decoration:none;color:#171717;font-weight:bold">Reply to customer</a></p>
      <p style="margin:0;color:#60656c;font-size:14px;line-height:21px">You can also reply directly to this email.</p>
    </td></tr>
    <tr><td style="padding:16px 6%;border-top:1px solid #dedfe1;font-size:13px;color:#60656c">CSB General Construction &nbsp;·&nbsp; Website contact form</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`
  return {
    subject,
    text,
    html,
    attachments: header
      ? [{ filename: "csb-header.jpg", contentId: "csb-header", content: header }]
      : undefined
  }
}
