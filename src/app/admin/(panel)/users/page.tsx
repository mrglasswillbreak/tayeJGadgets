import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const createUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  roleId: z.string().min(1),
});

const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2),
  status: z.enum(["ACTIVE", "DISABLED"]),
  roleId: z.string().min(1),
  password: z.string().optional(),
});

async function createUserAction(formData: FormData) {
  "use server";

  const parsed = createUserSchema.parse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    roleId: String(formData.get("roleId") ?? ""),
  });

  const existing = await db.user.findUnique({ where: { email: parsed.email } });
  if (existing) {
    throw new Error(`User with email "${parsed.email}" already exists.`);
  }

  const role = await db.role.findUnique({ where: { id: parsed.roleId } });
  if (!role) {
    throw new Error("Selected role does not exist.");
  }

  const passwordHash = await hash(parsed.password, 12);
  const user = await db.user.create({
    data: {
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      status: "ACTIVE",
    },
  });

  await db.userRole.create({
    data: {
      userId: user.id,
      roleId: role.id,
    },
  });

  revalidatePath("/admin/users");
}

async function updateUserAction(formData: FormData) {
  "use server";

  const parsed = updateUserSchema.parse({
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
    status: String(formData.get("status") ?? "ACTIVE"),
    roleId: String(formData.get("roleId") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  const role = await db.role.findUnique({ where: { id: parsed.roleId } });
  if (!role) {
    throw new Error("Selected role does not exist.");
  }

  const updateData: { name: string; status: "ACTIVE" | "DISABLED"; passwordHash?: string } = {
    name: parsed.name,
    status: parsed.status,
  };

  const trimmedPassword = parsed.password?.trim() ?? "";
  if (trimmedPassword.length > 0) {
    if (trimmedPassword.length < 8) {
      throw new Error("Updated password must be at least 8 characters.");
    }

    updateData.passwordHash = await hash(trimmedPassword, 12);
  }

  await db.$transaction([
    db.user.update({
      where: { id: parsed.id },
      data: updateData,
    }),
    db.userRole.deleteMany({
      where: { userId: parsed.id },
    }),
    db.userRole.create({
      data: {
        userId: parsed.id,
        roleId: role.id,
      },
    }),
  ]);

  revalidatePath("/admin/users");
}

export default async function AdminUsersPage() {
  const [roles, users] = await Promise.all([
    db.role.findMany({ orderBy: { name: "asc" } }),
    db.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { roles: { include: { role: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Admin users</h2>
        <p className="mt-2 text-sm text-text-muted">
          Manage administrator accounts and role assignments.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Create admin user</h3>
        <form action={createUserAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Full name
            <input
              required
              name="name"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Email
            <input
              required
              type="email"
              name="email"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Password
            <input
              required
              type="password"
              name="password"
              minLength={8}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Role
            <select
              required
              name="roleId"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            >
              <option value="">Select role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create user
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {users.map((user) => {
          const currentRoleId = user.roles[0]?.roleId ?? "";
          return (
            <article key={user.id} className="rounded-2xl border border-border bg-surface p-4">
              <form action={updateUserAction} className="grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={user.id} />

                <label className="grid gap-1 text-sm text-text-muted">
                  Full name
                  <input
                    required
                    name="name"
                    defaultValue={user.name ?? ""}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Email
                  <input
                    disabled
                    value={user.email}
                    className="h-10 rounded-xl border border-border bg-surface-soft px-3 text-sm text-text-muted outline-none"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Role
                  <select
                    required
                    name="roleId"
                    defaultValue={currentRoleId}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Status
                  <select
                    name="status"
                    defaultValue={user.status}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DISABLED">DISABLED</option>
                  </select>
                </label>

                <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                  New password (optional)
                  <input
                    name="password"
                    type="password"
                    minLength={8}
                    placeholder="Leave empty to keep current password"
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
                >
                  Save user
                </button>
              </form>
            </article>
          );
        })}
      </section>
    </div>
  );
}
