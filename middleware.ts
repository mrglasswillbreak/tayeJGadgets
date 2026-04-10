import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { hasAdminRole } from "@/lib/auth/roles";

export default withAuth(
  function middleware(request) {
    if (request.nextUrl.pathname === "/admin/login") {
      return NextResponse.next();
    }

    const tokenRoles = Array.isArray(request.nextauth.token?.roles)
      ? (request.nextauth.token?.roles as string[])
      : [];

    if (!hasAdminRole(tokenRoles)) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (req.nextUrl.pathname === "/admin/login") {
          return true;
        }

        return !!token;
      },
    },
    pages: {
      signIn: "/admin/login",
    },
  },
);

export const config = {
  matcher: ["/admin/:path*"],
};
