import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  imageUrl: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function createCategoryAction(formData: FormData) {
  "use server";

  const rawName = String(formData.get("name") ?? "");
  const rawSlug = String(formData.get("slug") ?? "");
  const parsed = categorySchema.parse({
    name: rawName,
    slug: rawSlug,
    description: String(formData.get("description") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.name);
  const existing = await db.category.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Category slug "${slug}" already exists.`);
  }

  await db.category.create({
    data: {
      name: parsed.name,
      slug,
      description: normalizeOptionalString(parsed.description),
      imageUrl: normalizeOptionalString(parsed.imageUrl),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

async function updateCategoryAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing category id.");
  }

  const parsed = categorySchema.parse({
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    description: String(formData.get("description") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.name);
  const existing = await db.category.findUnique({ where: { slug } });
  if (existing && existing.id !== id) {
    throw new Error(`Category slug "${slug}" already exists.`);
  }

  await db.category.update({
    where: { id },
    data: {
      name: parsed.name,
      slug,
      description: normalizeOptionalString(parsed.description),
      imageUrl: normalizeOptionalString(parsed.imageUrl),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

async function deleteCategoryAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing category id.");
  }

  const products = await db.product.count({ where: { categoryId: id } });
  if (products > 0) {
    throw new Error("Cannot delete a category with products.");
  }

  await db.category.delete({ where: { id } });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Categories</h2>
        <p className="mt-2 text-sm text-text-muted">
          Manage product categories shown on the storefront.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add category</h3>
        <form action={createCategoryAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Name
            <input
              required
              name="name"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Slug (optional)
            <input
              name="slug"
              placeholder="auto-generated from name"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Description
            <textarea
              name="description"
              rows={3}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Image URL
            <input
              name="imageUrl"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Sort order
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={0}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-sm text-text-muted md:col-span-2">
            <input type="checkbox" name="isVisible" defaultChecked />
            Visible on storefront
          </label>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create category
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {categories.map((category) => (
          <article key={category.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateCategoryAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={category.id} />

              <label className="grid gap-1 text-sm text-text-muted">
                Name
                <input
                  required
                  name="name"
                  defaultValue={category.name}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Slug
                <input
                  name="slug"
                  defaultValue={category.slug}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Description
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={category.description ?? ""}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Image URL
                <input
                  name="imageUrl"
                  defaultValue={category.imageUrl ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Sort order
                <input
                  name="sortOrder"
                  type="number"
                  min={0}
                  defaultValue={category.sortOrder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-text-muted md:col-span-2">
                <input type="checkbox" name="isVisible" defaultChecked={category.isVisible} />
                Visible on storefront
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
                >
                  Save changes
                </button>
                <button
                  type="submit"
                  formAction={deleteCategoryAction}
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
