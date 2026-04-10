import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { hasAdminRole } from "@/lib/auth/roles";
import { authOptions } from "@/lib/auth/options";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type AdminLoginPageProps = {
  searchParams?: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await getServerSession(authOptions);
  if (session?.user && hasAdminRole(session.user.roles)) {
    redirect("/admin");
  }

  const params = (await searchParams) ?? {};
  const callbackUrl = params.callbackUrl ?? "/admin";

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-border bg-surface p-6 shadow-[0_28px_80px_-60px_rgba(0,0,0,0.5)] sm:p-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            {siteConfig.name}
          </p>
          <h1 className="text-2xl font-semibold text-text">Admin Login</h1>
          <p className="text-sm text-text-muted">
            Sign in with your administrator credentials.
          </p>
        </div>

        <AdminLoginForm callbackUrl={callbackUrl} />

        <p className="mt-5 text-center text-xs text-text-muted">
          Return to{" "}
          <Link href="/" className="text-accent hover:text-accent-strong">
            storefront
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
