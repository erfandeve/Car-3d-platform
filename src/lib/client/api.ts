/** درخواست JSON به API داخلی با مدیریت خطای یکسان */
export async function postJson<T = Record<string, unknown>>(url: string, body: unknown) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string; issues?: { path: string; message: string }[] };
    return { ok: res.ok, status: res.status, data, message: data.message };
  } catch {
    return { ok: false, status: 0, data: {} as T & { message?: string; issues?: { path: string; message: string }[] }, message: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید." };
  }
}
