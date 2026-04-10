import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { adminNavItems } from "@/lib/admin-nav";
import { hasAdminRole } from "@/lib/auth/roles";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type AdminLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

async function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/admin/login" });
      }}
    >
      <button
        type="submit"
        className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-surface px-4 text-xs font-semibold uppercase tracking-wider text-text transition-colors hover:border-accent hover:text-accent"
      >
        Sign out
      </button>
    </form>
  );
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  if (!hasAdminRole(session.user.roles)) {
    redirect("/");
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              {siteConfig.name}
            </p>
            <h1 className="mt-1 text-xl font-semibold text-text">Admin CMS</h1>
          </div>
          <SignOutButton />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-2xl border border-border bg-surface p-3">
          <nav className="grid gap-2">
            {adminNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-soft hover:text-text",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <section>{children}</section>
      </div>
    </div>
  );
}
