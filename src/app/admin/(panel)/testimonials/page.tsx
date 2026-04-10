import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const testimonialSchema = z.object({
  name: z.string().trim().min(2),
  role: z.string().trim().optional(),
  message: z.string().trim().min(10),
  avatarUrl: z.string().trim().optional(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function createTestimonialAction(formData: FormData) {
  "use server";

  const parsed = testimonialSchema.parse({
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    message: String(formData.get("message") ?? ""),
    avatarUrl: String(formData.get("avatarUrl") ?? ""),
    rating: String(formData.get("rating") ?? "5"),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.testimonial.create({
    data: {
      name: parsed.name,
      role: normalizeOptionalString(parsed.role),
      message: parsed.message,
      avatarUrl: normalizeOptionalString(parsed.avatarUrl),
      rating: parsed.rating,
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}

async function updateTestimonialAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing testimonial id.");
  }

  const parsed = testimonialSchema.parse({
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    message: String(formData.get("message") ?? ""),
    avatarUrl: String(formData.get("avatarUrl") ?? ""),
    rating: String(formData.get("rating") ?? "5"),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.testimonial.update({
    where: { id },
    data: {
      name: parsed.name,
      role: normalizeOptionalString(parsed.role),
      message: parsed.message,
      avatarUrl: normalizeOptionalString(parsed.avatarUrl),
      rating: parsed.rating,
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}

async function deleteTestimonialAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing testimonial id.");
  }

  await db.testimonial.delete({ where: { id } });

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}

export default async function AdminTestimonialsPage() {
  const testimonials = await db.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Testimonials</h2>
        <p className="mt-2 text-sm text-text-muted">
          Manage social proof and customer feedback blocks.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add testimonial</h3>
        <form action={createTestimonialAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Name
            <input
              required
              name="name"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted">
            Role
            <input
              name="role"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Message
            <textarea
              required
              name="message"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted">
            Avatar URL
            <input
              name="avatarUrl"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted">
            Rating (1-5)
            <input
              type="number"
              min={1}
              max={5}
              name="rating"
              defaultValue={5}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted">
            Sort order
            <input
              type="number"
              min={0}
              name="sortOrder"
              defaultValue={0}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
            <input type="checkbox" name="isVisible" defaultChecked />
            Visible on storefront
          </label>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create testimonial
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {testimonials.map((testimonial) => (
          <article key={testimonial.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateTestimonialAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={testimonial.id} />
              <label className="grid gap-1 text-sm text-text-muted">
                Name
                <input
                  required
                  name="name"
                  defaultValue={testimonial.name}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted">
                Role
                <input
                  name="role"
                  defaultValue={testimonial.role ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Message
                <textarea
                  required
                  name="message"
                  rows={4}
                  defaultValue={testimonial.message}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted">
                Avatar URL
                <input
                  name="avatarUrl"
                  defaultValue={testimonial.avatarUrl ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted">
                Rating (1-5)
                <input
                  type="number"
                  min={1}
                  max={5}
                  name="rating"
                  defaultValue={testimonial.rating}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted">
                Sort order
                <input
                  type="number"
                  min={0}
                  name="sortOrder"
                  defaultValue={testimonial.sortOrder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
                <input type="checkbox" name="isVisible" defaultChecked={testimonial.isVisible} />
                Visible on storefront
              </label>
              <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
                >
                  Save changes
                </button>
                <button
                  type="submit"
                  formAction={deleteTestimonialAction}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/10 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
                >
                  Delete
                </button>
              </div>
            </form>
          </article>
        ))}
      </section>
    </div>
  );
}
