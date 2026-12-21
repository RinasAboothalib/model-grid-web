/**
 * Emails the agency through Resend. Never throws: the record is already saved,
 * so a mail problem must not show the visitor an error.
 */
export async function notify(subject: string, text: string) {
  const { RESEND_API_KEY, NOTIFY_EMAIL, RESEND_FROM } = process.env
  if (!RESEND_API_KEY || !NOTIFY_EMAIL) return console.warn("Email alert skipped: set RESEND_API_KEY and NOTIFY_EMAIL")

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // The resend.dev sender only delivers to your own Resend account address.
        from: RESEND_FROM || "Model Grid <onboarding@resend.dev>",
        to: NOTIFY_EMAIL.split(",").map((address) => address.trim()),
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) console.error("Email alert failed", res.status, await res.text())
  } catch (error) {
    console.error("Email alert failed", error)
  }
}
