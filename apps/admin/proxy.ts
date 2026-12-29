import { NextResponse, type NextRequest } from "next/server";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

// Access cookie punya max-age 15m == exp JWT, jadi browser menghapusnya
// segera setelah kedaluwarsa — kondisi "refresh ada, access tidak ada"
// secara efektif berarti sesi access sudah mati dan layak diperbarui.
// Refresh hanya boleh gagal diam: terburuk, SSR berikutnya tetap 401
// seperti perilaku lama.
async function attemptRefresh(
  request: NextRequest,
  response: NextResponse,
): Promise<void> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { cookie: request.headers.get("cookie") ?? "" },
    });
    if (!res.ok) return;
    for (const cookie of res.headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }
  } catch {
    // API tidak terjangkau saat navigasi — jalankan request biasa saja.
  }
}

export async function proxy(request: NextRequest) {
  const hasAccess = request.cookies.has("access");
  const hasRefresh = request.cookies.has("refresh");
  const hasSession = hasAccess || hasRefresh;
  const isLoginPage = request.nextUrl.pathname === "/login";

  if (!hasSession && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (hasSession && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  if (hasRefresh && !hasAccess) {
    await attemptRefresh(request, response);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
