import "server-only"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

export async function adminEmail(code: string, minutes: number) {
  if (!/^\d{6}$/.test(code)) throw Error("Invalid sign-in code")
  const text = `Your one-time code is ${code}. It expires in ${minutes} minutes. Enter it in the browser where you requested it. Ignore this email if you did not request access.`

  // Keep sign-in available even if the deployment is missing the artwork.
  const images = await Promise.all([
    readFile(join(process.cwd(), "lib/email-assets/csb-header.jpg")),
    readFile(join(process.cwd(), "lib/email-assets/shield-check.png"))
  ]).catch(() => null)
  if (!images) return { text }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin sign-in code</title>
  <style>
    @media screen and (min-width: 580px) {
      .content { padding: 46px 41px 38px !important; }
      .heading { font-size: 50px !important; line-height: 56px !important; }
      .code { font-size: 74px !important; line-height: 72px !important; letter-spacing: 15px !important;
              border-left-width: 10px !important; padding-left: 24px !important; margin: 27px 0 24px !important; }
      .details { font-size: 22px !important; line-height: 28px !important; letter-spacing: 0.2px !important; padding-bottom: 32px !important; }
      .notice { padding-top: 21px !important; }
      .shield { width: 52px !important; }
      .note { padding-left: 11px !important; font-size: 20px !important; line-height: 26px !important; letter-spacing: 0.3px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#ffffff">
  <table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" border="0"
         style="max-width:600px;background:#ffffff;color:#171717;font-family:Arial,Helvetica,sans-serif">
    <tr>
      <td bgcolor="#202020">
        <img src="cid:csb-header" width="600" alt="CSB General Construction"
             style="display:block;width:100%;max-width:600px;height:auto;color:#ffffff;font-size:20px">
      </td>
    </tr>
    <tr>
      <td class="content" style="padding:28px 6%">
        <h1 class="heading" style="margin:0;color:#080808;font-size:28px;line-height:34px;font-weight:700">Admin sign-in code</h1>
        <p class="code" dir="ltr" style="margin:20px 0;border-left:6px solid #ff9100;padding-left:14px;color:#080808;font-size:44px;line-height:48px;font-weight:700;letter-spacing:6px;white-space:nowrap">${code}</p>
        <p class="details" style="margin:0;padding-bottom:22px;border-bottom:1px solid #bcbcbc;font-size:16px;line-height:23px">
          This code expires in <strong>${minutes} minutes</strong>.<br>
          Enter it in the browser where you requested it.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="notice" valign="top" style="padding-top:18px">
              <img class="shield" src="cid:shield-check" width="36" alt="" style="display:block;width:36px;height:auto">
            </td>
            <td class="notice note" style="padding:18px 0 0 12px;font:15px/21px Arial,Helvetica,sans-serif;color:#242424">
              <strong>Didn’t request a code?</strong><br>
              You can safely ignore this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  return {
    text,
    html,
    attachments: [
      { filename: "csb-header.jpg", content: images[0], contentId: "csb-header" },
      { filename: "shield-check.png", content: images[1], contentId: "shield-check" }
    ]
  }
}
