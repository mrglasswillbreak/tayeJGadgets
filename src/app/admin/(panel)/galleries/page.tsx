import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";

export const dynamic = "force-dynamic";

const gallerySchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters."),
  slug: z.string().trim().optional(),
  caption: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1, "Image URL is required."),
  categoryId: z.string().trim().optional(),
  productId: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function createGalleryItemAction(formData: FormData) {
  "use server";

  const parsed = gallerySchema.parse({
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    caption: String(formData.get("caption") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    productId: String(formData.get("productId") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.title);
  const existing = await db.galleryItem.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Gallery slug "${slug}" already exists.`);
  }

  await db.galleryItem.create({
    data: {
      title: parsed.title,
      slug,
      caption: normalizeOptionalString(parsed.caption),
      imageUrl: parsed.imageUrl,
      categoryId: normalizeOptionalString(parsed.categoryId),
      productId: normalizeOptionalString(parsed.productId),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/galleries");
  revalidatePath("/gallery");
}

async function updateGalleryItemAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing gallery item id.");
  }

  const parsed = gallerySchema.parse({
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    caption: String(formData.get("caption") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    productId: String(formData.get("productId") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.title);
  const existing = await db.galleryItem.findUnique({ where: { slug } });
  if (existing && existing.id !== id) {
    throw new Error(`Gallery slug "${slug}" already exists.`);
  }

  await db.galleryItem.update({
    where: { id },
    data: {
      title: parsed.title,
      slug,
      caption: normalizeOptionalString(parsed.caption),
      imageUrl: parsed.imageUrl,
      categoryId: normalizeOptionalString(parsed.categoryId),
      productId: normalizeOptionalString(parsed.productId),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/galleries");
  revalidatePath("/gallery");
}

async function deleteGalleryItemAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing gallery item id.");
  }

  await db.galleryItem.delete({ where: { id } });

  revalidatePath("/admin/galleries");
  revalidatePath("/gallery");
}

export default async function AdminGalleriesPage() {
  const [categories, products, items] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    db.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Gallery</h2>
        <p className="mt-2 text-sm text-text-muted">
          Curate gallery visuals and map them to categories or products.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add gallery item</h3>
        <form action={createGalleryItemAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Title
            <input
              required
              name="title"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Slug (optional)
            <input
              name="slug"
              placeholder="auto-generated from title"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Caption
            <textarea
              name="caption"
              rows={3}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Image URL
            <input
              required
              name="imageUrl"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Category
            <select
              name="categoryId"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            >
              <option value="">None</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Product
            <select
              name="productId"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            >
              <option value="">None</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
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

          <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
            <input type="checkbox" name="isVisible" defaultChecked />
            Visible on storefront
          </label>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create gallery item
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateGalleryItemAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={item.id} />

              <label className="grid gap-1 text-sm text-text-muted">
                Title
                <input
                  required
                  name="title"
                  defaultValue={item.title}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Slug
                <input
                  name="slug"
                  defaultValue={item.slug}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Caption
                <textarea
                  name="caption"
                  rows={3}
                  defaultValue={item.caption ?? ""}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Image URL
                <input
                  required
                  name="imageUrl"
                  defaultValue={item.imageUrl}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Category
                <select
                  name="categoryId"
                  defaultValue={item.categoryId ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="">None</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Product
                <select
                  name="productId"
                  defaultValue={item.productId ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="">None</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Sort order
                <input
                  name="sortOrder"
                  type="number"
                  min={0}
                  defaultValue={item.sortOrder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
                <input type="checkbox" name="isVisible" defaultChecked={item.isVisible} />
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
                  formAction={deleteGalleryItemAction}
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
