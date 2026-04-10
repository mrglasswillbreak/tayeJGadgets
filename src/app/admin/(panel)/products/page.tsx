import { Prisma, ProductAvailability } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";

export const dynamic = "force-dynamic";

const productSchema = z.object({
  categoryId: z.string().min(1, "Category is required."),
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  slug: z.string().trim().optional(),
  shortDesc: z.string().trim().optional(),
  description: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  priceNgn: z.string().trim().optional(),
  compareAtNgn: z.string().trim().optional(),
  availability: z.nativeEnum(ProductAvailability),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  specs: z.string().trim().optional(),
  imageUrls: z.string().trim().optional(),
});

function parseOptionalDecimal(value: string | undefined) {
  if (!value || value.length === 0) {
    return null;
  }

  return new Prisma.Decimal(value);
}

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function parseSpecs(specsValue: string | undefined) {
  if (!specsValue || specsValue.length === 0) {
    return [];
  }

  return specsValue
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [labelPart, ...valueParts] = line.split(":");
      const label = labelPart?.trim();
      const value = valueParts.join(":").trim();
      if (!label || !value) {
        throw new Error(`Invalid spec format in line ${index + 1}. Use "Label: Value".`);
      }

      return { label, value, sortOrder: index };
    });
}

function parseImageUrls(imageUrls: string | undefined) {
  if (!imageUrls || imageUrls.length === 0) {
    return [];
  }

  return imageUrls
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((imageUrl, index) => ({
      imageUrl,
      alt: "",
      sortOrder: index,
      isPrimary: index === 0,
    }));
}

async function createProductAction(formData: FormData) {
  "use server";

  const parsed = productSchema.parse({
    categoryId: String(formData.get("categoryId") ?? ""),
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    shortDesc: String(formData.get("shortDesc") ?? ""),
    description: String(formData.get("description") ?? ""),
    brand: String(formData.get("brand") ?? ""),
    priceNgn: String(formData.get("priceNgn") ?? ""),
    compareAtNgn: String(formData.get("compareAtNgn") ?? ""),
    availability: String(formData.get("availability") ?? "IN_STOCK"),
    isFeatured: formData.get("isFeatured") === "on",
    isVisible: formData.get("isVisible") === "on",
    specs: String(formData.get("specs") ?? ""),
    imageUrls: String(formData.get("imageUrls") ?? ""),
  });

  const category = await db.category.findUnique({ where: { id: parsed.categoryId } });
  if (!category) {
    throw new Error("Selected category does not exist.");
  }

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.name);
  const existing = await db.product.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Product slug "${slug}" already exists.`);
  }

  await db.product.create({
    data: {
      categoryId: parsed.categoryId,
      name: parsed.name,
      slug,
      shortDesc: normalizeOptionalString(parsed.shortDesc),
      description: normalizeOptionalString(parsed.description),
      brand: normalizeOptionalString(parsed.brand),
      priceNgn: parseOptionalDecimal(parsed.priceNgn),
      compareAtNgn: parseOptionalDecimal(parsed.compareAtNgn),
      availability: parsed.availability,
      isFeatured: parsed.isFeatured,
      isVisible: parsed.isVisible,
      specs: { create: parseSpecs(parsed.specs) },
      images: { create: parseImageUrls(parsed.imageUrls) },
      publishedAt: parsed.isVisible ? new Date() : null,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/categories");
}

async function updateProductAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing product id.");
  }

  const parsed = productSchema.parse({
    categoryId: String(formData.get("categoryId") ?? ""),
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    shortDesc: String(formData.get("shortDesc") ?? ""),
    description: String(formData.get("description") ?? ""),
    brand: String(formData.get("brand") ?? ""),
    priceNgn: String(formData.get("priceNgn") ?? ""),
    compareAtNgn: String(formData.get("compareAtNgn") ?? ""),
    availability: String(formData.get("availability") ?? "IN_STOCK"),
    isFeatured: formData.get("isFeatured") === "on",
    isVisible: formData.get("isVisible") === "on",
    specs: String(formData.get("specs") ?? ""),
    imageUrls: String(formData.get("imageUrls") ?? ""),
  });

  const category = await db.category.findUnique({ where: { id: parsed.categoryId } });
  if (!category) {
    throw new Error("Selected category does not exist.");
  }

  const slug = parsed.slug && parsed.slug.length > 0 ? slugify(parsed.slug) : slugify(parsed.name);
  const existing = await db.product.findUnique({ where: { slug } });
  if (existing && existing.id !== id) {
    throw new Error(`Product slug "${slug}" already exists.`);
  }

  await db.$transaction([
    db.productSpec.deleteMany({ where: { productId: id } }),
    db.productImage.deleteMany({ where: { productId: id } }),
    db.product.update({
      where: { id },
      data: {
        categoryId: parsed.categoryId,
        name: parsed.name,
        slug,
        shortDesc: normalizeOptionalString(parsed.shortDesc),
        description: normalizeOptionalString(parsed.description),
        brand: normalizeOptionalString(parsed.brand),
        priceNgn: parseOptionalDecimal(parsed.priceNgn),
        compareAtNgn: parseOptionalDecimal(parsed.compareAtNgn),
        availability: parsed.availability,
        isFeatured: parsed.isFeatured,
        isVisible: parsed.isVisible,
        publishedAt: parsed.isVisible ? new Date() : null,
        specs: { create: parseSpecs(parsed.specs) },
        images: { create: parseImageUrls(parsed.imageUrls) },
      },
    }),
  ]);

  revalidatePath("/admin/products");
  revalidatePath("/categories");
}

async function deleteProductAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing product id.");
  }

  await db.product.delete({ where: { id } });

  revalidatePath("/admin/products");
  revalidatePath("/categories");
}

export default async function AdminProductsPage() {
  const [categories, products] = await Promise.all([
    db.category.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    db.product.findMany({
      include: { specs: { orderBy: { sortOrder: "asc" } }, images: { orderBy: { sortOrder: "asc" } } },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
  ]);

  const availabilityOptions = Object.values(ProductAvailability);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Products</h2>
        <p className="mt-2 text-sm text-text-muted">
          Create and maintain catalog items shown to shoppers.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add product</h3>
        <form action={createProductAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Category
            <select
              required
              name="categoryId"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Availability
            <select
              name="availability"
              defaultValue="IN_STOCK"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            >
              {availabilityOptions.map((option) => (
                <option key={option} value={option}>
                  {option.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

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

          <label className="grid gap-1 text-sm text-text-muted">
            Brand
            <input
              name="brand"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Short description
            <input
              name="shortDesc"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Price (NGN)
            <input
              name="priceNgn"
              type="number"
              step="0.01"
              min="0"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Compare-at price (NGN)
            <input
              name="compareAtNgn"
              type="number"
              step="0.01"
              min="0"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Full description
            <textarea
              name="description"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Specs (one per line: Label: Value)
            <textarea
              name="specs"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Image URLs (one per line)
            <textarea
              name="imageUrls"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <div className="flex flex-wrap gap-4 md:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm text-text-muted">
              <input type="checkbox" name="isVisible" defaultChecked />
              Visible on storefront
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-text-muted">
              <input type="checkbox" name="isFeatured" />
              Featured product
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create product
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {products.map((product) => {
          const specsValue = product.specs
            .map((spec) => `${spec.label}: ${spec.value}`)
            .join("\n");
          const imageUrlsValue = product.images.map((image) => image.imageUrl).join("\n");

          return (
            <article key={product.id} className="rounded-2xl border border-border bg-surface p-4">
              <form action={updateProductAction} className="grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={product.id} />

                <label className="grid gap-1 text-sm text-text-muted">
                  Category
                  <select
                    required
                    name="categoryId"
                    defaultValue={product.categoryId}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Availability
                  <select
                    name="availability"
                    defaultValue={product.availability}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  >
                    {availabilityOptions.map((option) => (
                      <option key={option} value={option}>
                        {option.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Name
                  <input
                    required
                    name="name"
                    defaultValue={product.name}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Slug
                  <input
                    name="slug"
                    defaultValue={product.slug}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Brand
                  <input
                    name="brand"
                    defaultValue={product.brand ?? ""}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Short description
                  <input
                    name="shortDesc"
                    defaultValue={product.shortDesc ?? ""}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Price (NGN)
                  <input
                    name="priceNgn"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={product.priceNgn?.toString() ?? ""}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Compare-at price (NGN)
                  <input
                    name="compareAtNgn"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={product.compareAtNgn?.toString() ?? ""}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                  Full description
                  <textarea
                    name="description"
                    rows={4}
                    defaultValue={product.description ?? ""}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Specs (one per line: Label: Value)
                  <textarea
                    name="specs"
                    rows={4}
                    defaultValue={specsValue}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <label className="grid gap-1 text-sm text-text-muted">
                  Image URLs (one per line)
                  <textarea
                    name="imageUrls"
                    rows={4}
                    defaultValue={imageUrlsValue}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                  />
                </label>

                <div className="flex flex-wrap gap-4 md:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm text-text-muted">
                    <input type="checkbox" name="isVisible" defaultChecked={product.isVisible} />
                    Visible on storefront
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-text-muted">
                    <input type="checkbox" name="isFeatured" defaultChecked={product.isFeatured} />
                    Featured product
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
                  >
                    Save changes
                  </button>
                  <button
                    type="submit"
                    formAction={deleteProductAction}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/10 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </form>
            </article>
          );
        })}
      </section>
    </div>
  );
}
