import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /admin/login 페이지는 보호하지 않음
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // /admin 경로 보호
  const token = request.cookies.get("admin_token")?.value;

  if (!token || token !== "authenticated") {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
