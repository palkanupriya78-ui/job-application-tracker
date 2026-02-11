import { NextRequest, NextResponse } from "next/server";

function getTenantFromHost(host: string) {
  const parts = host.split(".");
  if (parts.length < 3) return null;
  const subdomain = parts[0];
  if (!subdomain || subdomain === "www") return null;
  return subdomain;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isSignInPage = pathname.startsWith("/sign-in");
  const isSignUpPage = pathname.startsWith("/sign-up");
  const isDashboard = pathname.startsWith("/dashboard");

  const sessionRes = await fetch(
    new URL("/api/internal/session", request.url),
    {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    }
  );

  const isAuthenticated = sessionRes.ok;
  const sessionData = isAuthenticated ? await sessionRes.json() : null;

  if ((isSignInPage || isSignUpPage) && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isDashboard && !isAuthenticated) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isDashboard && isAuthenticated) {
    const host = request.headers.get("host") || "";
    const tenantId = getTenantFromHost(host);

    const requestHeaders = new Headers(request.headers);
    if (tenantId) requestHeaders.set("x-tenant-id", tenantId);
    if (!sessionData?.userId) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    requestHeaders.set("x-user-id", sessionData.userId);

    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/sign-in", "/sign-up"],
};
