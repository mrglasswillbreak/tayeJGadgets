import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const heroSlideSchema = z.object({
  heading: z.string().trim().min(2),
  subheading: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1),
  ctaLabel: z.string().trim().optional(),
  ctaHref: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

const homeSectionSchema = z.object({
  sectionKey: z.string().trim().min(2),
  title: z.string().trim().min(2),
  subtitle: z.string().trim().optional(),
  body: z.string().trim().optional(),
  ctaLabel: z.string().trim().optional(),
  ctaHref: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function createHeroSlideAction(formData: FormData) {
  "use server";

  const parsed = heroSlideSchema.parse({
    heading: String(formData.get("heading") ?? ""),
    subheading: String(formData.get("subheading") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.heroSlide.create({
    data: {
      heading: parsed.heading,
      subheading: normalizeOptionalString(parsed.subheading),
      imageUrl: parsed.imageUrl,
      ctaLabel: normalizeOptionalString(parsed.ctaLabel),
      ctaHref: normalizeOptionalString(parsed.ctaHref),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

async function updateHeroSlideAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing hero slide id.");
  }

  const parsed = heroSlideSchema.parse({
    heading: String(formData.get("heading") ?? ""),
    subheading: String(formData.get("subheading") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.heroSlide.update({
    where: { id },
    data: {
      heading: parsed.heading,
      subheading: normalizeOptionalString(parsed.subheading),
      imageUrl: parsed.imageUrl,
      ctaLabel: normalizeOptionalString(parsed.ctaLabel),
      ctaHref: normalizeOptionalString(parsed.ctaHref),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

async function deleteHeroSlideAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing hero slide id.");
  }

  await db.heroSlide.delete({ where: { id } });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

async function createHomeSectionAction(formData: FormData) {
  "use server";

  const parsed = homeSectionSchema.parse({
    sectionKey: String(formData.get("sectionKey") ?? ""),
    title: String(formData.get("title") ?? ""),
    subtitle: String(formData.get("subtitle") ?? ""),
    body: String(formData.get("body") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const existing = await db.homeSection.findUnique({ where: { sectionKey: parsed.sectionKey } });
  if (existing) {
    throw new Error(`Section key "${parsed.sectionKey}" already exists.`);
  }

  await db.homeSection.create({
    data: {
      sectionKey: parsed.sectionKey,
      title: parsed.title,
      subtitle: normalizeOptionalString(parsed.subtitle),
      body: normalizeOptionalString(parsed.body),
      ctaLabel: normalizeOptionalString(parsed.ctaLabel),
      ctaHref: normalizeOptionalString(parsed.ctaHref),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

async function updateHomeSectionAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing home section id.");
  }

  const parsed = homeSectionSchema.parse({
    sectionKey: String(formData.get("sectionKey") ?? ""),
    title: String(formData.get("title") ?? ""),
    subtitle: String(formData.get("subtitle") ?? ""),
    body: String(formData.get("body") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  const existing = await db.homeSection.findUnique({ where: { sectionKey: parsed.sectionKey } });
  if (existing && existing.id !== id) {
    throw new Error(`Section key "${parsed.sectionKey}" already exists.`);
  }

  await db.homeSection.update({
    where: { id },
    data: {
      sectionKey: parsed.sectionKey,
      title: parsed.title,
      subtitle: normalizeOptionalString(parsed.subtitle),
      body: normalizeOptionalString(parsed.body),
      ctaLabel: normalizeOptionalString(parsed.ctaLabel),
      ctaHref: normalizeOptionalString(parsed.ctaHref),
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

async function deleteHomeSectionAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing home section id.");
  }

  await db.homeSection.delete({ where: { id } });

  revalidatePath("/admin/home");
  revalidatePath("/");
}

export default async function AdminHomePage() {
  const [heroSlides, sections] = await Promise.all([
    db.heroSlide.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    db.homeSection.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Homepage CMS</h2>
        <p className="mt-2 text-sm text-text-muted">
          Edit hero slides and modular homepage sections.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add hero slide</h3>
        <form action={createHeroSlideAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Heading
            <input
              required
              name="heading"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Subheading
            <input
              name="subheading"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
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
            CTA label
            <input
              name="ctaLabel"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            CTA href
            <input
              name="ctaHref"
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
            Create hero slide
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {heroSlides.map((slide) => (
          <article key={slide.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateHeroSlideAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={slide.id} />

              <label className="grid gap-1 text-sm text-text-muted">
                Heading
                <input
                  required
                  name="heading"
                  defaultValue={slide.heading}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Subheading
                <input
                  name="subheading"
                  defaultValue={slide.subheading ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Image URL
                <input
                  required
                  name="imageUrl"
                  defaultValue={slide.imageUrl}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                CTA label
                <input
                  name="ctaLabel"
                  defaultValue={slide.ctaLabel ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                CTA href
                <input
                  name="ctaHref"
                  defaultValue={slide.ctaHref ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Sort order
                <input
                  type="number"
                  min={0}
                  name="sortOrder"
                  defaultValue={slide.sortOrder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
                <input type="checkbox" name="isVisible" defaultChecked={slide.isVisible} />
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
                  formAction={deleteHeroSlideAction}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/10 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
                >
                  Delete
                </button>
              </div>
            </form>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add home section</h3>
        <form action={createHomeSectionAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Section key
            <input
              required
              name="sectionKey"
              placeholder="featured-categories"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Title
            <input
              required
              name="title"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Subtitle
            <input
              name="subtitle"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Body
            <textarea
              name="body"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            CTA label
            <input
              name="ctaLabel"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            CTA href
            <input
              name="ctaHref"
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
            Create section
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {sections.map((section) => (
          <article key={section.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateHomeSectionAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={section.id} />

              <label className="grid gap-1 text-sm text-text-muted">
                Section key
                <input
                  required
                  name="sectionKey"
                  defaultValue={section.sectionKey}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Title
                <input
                  required
                  name="title"
                  defaultValue={section.title}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Subtitle
                <input
                  name="subtitle"
                  defaultValue={section.subtitle ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
                Body
                <textarea
                  name="body"
                  rows={4}
                  defaultValue={section.body ?? ""}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                CTA label
                <input
                  name="ctaLabel"
                  defaultValue={section.ctaLabel ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                CTA href
                <input
                  name="ctaHref"
                  defaultValue={section.ctaHref ?? ""}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Sort order
                <input
                  type="number"
                  min={0}
                  name="sortOrder"
                  defaultValue={section.sortOrder}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
                <input type="checkbox" name="isVisible" defaultChecked={section.isVisible} />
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
                  formAction={deleteHomeSectionAction}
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
