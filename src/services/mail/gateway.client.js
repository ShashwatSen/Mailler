import crypto from "node:crypto";

export async function sendThroughGateway({
  submissionId,
  to,
  replyTo,
  subject,
  text,
}) {
  const gatewayUrl = process.env.MAIL_GATEWAY_URL;
  const secret = process.env.MAIL_GATEWAY_SECRET;

  if (!gatewayUrl || !secret) {
    throw new Error("Mail gateway configuration is missing");
  }

  const payload = {
    submissionId,
    to,
    replyTo,
    subject,
    text,
  };

  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");

  const response = await fetch(gatewayUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Mailler-Timestamp": timestamp,
      "X-Mailler-Signature": signature,
    },
    body,
    signal: AbortSignal.timeout(15000),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || `Mail gateway error: ${response.status}`);
  }

  return result;
}
