import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const faqSchema = z.object({
  question: z.string().trim().min(5),
  answer: z.string().trim().min(5),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

async function createFaqAction(formData: FormData) {
  "use server";

  const parsed = faqSchema.parse({
    question: String(formData.get("question") ?? ""),
    answer: String(formData.get("answer") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.faq.create({
    data: {
      question: parsed.question,
      answer: parsed.answer,
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/faqs");
  revalidatePath("/");
}

async function updateFaqAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing FAQ id.");
  }

  const parsed = faqSchema.parse({
    question: String(formData.get("question") ?? ""),
    answer: String(formData.get("answer") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    isVisible: formData.get("isVisible") === "on",
  });

  await db.faq.update({
    where: { id },
    data: {
      question: parsed.question,
      answer: parsed.answer,
      sortOrder: parsed.sortOrder,
      isVisible: parsed.isVisible,
    },
  });

  revalidatePath("/admin/faqs");
  revalidatePath("/");
}

async function deleteFaqAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing FAQ id.");
  }

  await db.faq.delete({ where: { id } });

  revalidatePath("/admin/faqs");
  revalidatePath("/");
}

export default async function AdminFaqsPage() {
  const faqs = await db.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">FAQs</h2>
        <p className="mt-2 text-sm text-text-muted">
          Curate frequently asked questions and answers shown on the site.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Add FAQ</h3>
        <form action={createFaqAction} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm text-text-muted">
            Question
            <input
              required
              name="question"
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1 text-sm text-text-muted">
            Answer
            <textarea
              required
              name="answer"
              rows={4}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <div className="grid gap-3 md:grid-cols-2">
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
          </div>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Create FAQ
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {faqs.map((faq) => (
          <article key={faq.id} className="rounded-2xl border border-border bg-surface p-4">
            <form action={updateFaqAction} className="grid gap-3">
              <input type="hidden" name="id" value={faq.id} />
              <label className="grid gap-1 text-sm text-text-muted">
                Question
                <input
                  required
                  name="question"
                  defaultValue={faq.question}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <label className="grid gap-1 text-sm text-text-muted">
                Answer
                <textarea
                  required
                  name="answer"
                  rows={4}
                  defaultValue={faq.answer}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1 text-sm text-text-muted">
                  Sort order
                  <input
                    type="number"
                    min={0}
                    name="sortOrder"
                    defaultValue={faq.sortOrder}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                  />
                </label>
                <label className="inline-flex items-center gap-2 self-end text-sm text-text-muted">
                  <input type="checkbox" name="isVisible" defaultChecked={faq.isVisible} />
                  Visible on storefront
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
                >
                  Save changes
                </button>
                <button
                  type="submit"
                  formAction={deleteFaqAction}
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
