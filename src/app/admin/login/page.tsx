import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { siteConfig } from "@/lib/site-config";

type AdminLoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

const errorMessageMap: Record<string, string> = {
  invalid: "Invalid email or password.",
  unknown: "Login failed. Please try again.",
};

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  const params = (await searchParams) ?? {};
  const errorMessage = params.error ? errorMessageMap[params.error] ?? errorMessageMap.unknown : "";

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

        <form
          action={async (formData) => {
            "use server";

            const email = String(formData.get("email") ?? "")
              .trim()
              .toLowerCase();
            const password = String(formData.get("password") ?? "");

            try {
              await signIn("credentials", {
                email,
                password,
                redirectTo: "/admin",
              });
            } catch (error) {
              const isCredentialsError =
                typeof error === "object" &&
                error !== null &&
                "type" in error &&
                error.type === "CredentialsSignin";

              redirect(`/admin/login?error=${isCredentialsError ? "invalid" : "unknown"}`);
            }
          }}
          className="mt-8 space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-text outline-none transition-colors focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-text outline-none transition-colors focus:border-accent"
            />
          </div>

          {errorMessage ? (
            <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Sign in
          </button>
        </form>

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
