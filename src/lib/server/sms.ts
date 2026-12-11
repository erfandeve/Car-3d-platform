import "server-only";

/**
 * SMS-Versand über Kavenegar (Verify-Lookup mit Vorlage).
 * Ohne KAVENEGAR_API_KEY wird der Code in der Entwicklung nur geloggt; in Produktion schlägt der Versand fehl.
 */
export async function sendOtp(phone: string, code: string): Promise<boolean> {
  const key = process.env.KAVENEGAR_API_KEY;
  const template = process.env.KAVENEGAR_TEMPLATE || "verify";
  if (!key) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[OTP][dev] ${phone}: ${code}`);
      return true;
    }
    console.error("[sms] KAVENEGAR_API_KEY fehlt");
    return false;
  }
  const url = new URL(`https://api.kavenegar.com/v1/${encodeURIComponent(key)}/verify/lookup.json`);
  url.searchParams.set("receptor", phone);
  url.searchParams.set("token", code);
  url.searchParams.set("template", template);
  try {
    const res = await fetch(url, { method: "POST", signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!res.ok) console.error("[sms] Kavenegar", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("[sms] Kavenegar", e);
    return false;
  }
}
