import "server-only";

/**
 * ZarinPal-Gateway (API v4). Beträge in Toman (currency "IRT").
 * Ohne ZARINPAL_MERCHANT_ID ist die Zahlung im Testmodus: Es wird die interne
 * Simulationsseite verwendet (in Produktion gesperrt).
 * ZARINPAL_SANDBOX=1 nutzt sandbox.zarinpal.com.
 */
const merchant = () => process.env.ZARINPAL_MERCHANT_ID;
const base = () => (process.env.ZARINPAL_SANDBOX === "1" ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com");

export const gatewayEnabled = () => Boolean(merchant());
export const mockGatewayAllowed = () => !gatewayEnabled() && process.env.NODE_ENV !== "production";

type ZpResponse = { data?: { code?: number; authority?: string; ref_id?: number | string; message?: string }; errors?: unknown };

async function call(path: string, body: Record<string, unknown>): Promise<ZpResponse> {
  const res = await fetch(`${base()}/pg/v4/payment/${path}.json`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ merchant_id: merchant(), ...body }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  return (await res.json().catch(() => ({}))) as ZpResponse;
}

/** Fordert eine Zahlung an und gibt Authority + Weiterleitungs-URL zurück. */
export async function requestPayment(opts: { amount: number; orderId: string; callbackUrl: string; mobile?: string }) {
  const r = await call("request", {
    amount: opts.amount,
    currency: "IRT",
    callback_url: opts.callbackUrl,
    description: `سفارش ${opts.orderId}`,
    metadata: { mobile: opts.mobile, order_id: opts.orderId },
  });
  if (r.data?.code !== 100 || !r.data.authority) {
    console.error("[zarinpal] request failed", r.errors ?? r.data);
    return null;
  }
  return { authority: r.data.authority, url: `${base()}/pg/StartPay/${r.data.authority}` };
}

/** Bestätigt die Zahlung serverseitig. Code 100 = erfolgreich, 101 = bereits bestätigt. */
export async function verifyPayment(opts: { amount: number; authority: string }) {
  const r = await call("verify", { amount: opts.amount, currency: "IRT", authority: opts.authority });
  const code = r.data?.code;
  if (code === 100 || code === 101) return { ok: true as const, refId: String(r.data?.ref_id ?? "") };
  console.error("[zarinpal] verify failed", r.errors ?? r.data);
  return { ok: false as const };
}
