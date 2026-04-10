import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const inquirySchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().email(),
  phone: z.string().trim().optional(),
  message: z.string().trim().min(10),
  productId: z.string().trim().optional(),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function submitInquiryAction(formData: FormData) {
  "use server";

  const parsed = inquirySchema.parse({
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
    productId: String(formData.get("productId") ?? ""),
  });

  let productId: string | null = null;
  if (parsed.productId && parsed.productId.length > 0) {
    const product = await db.product.findUnique({
      where: { id: parsed.productId },
      select: { id: true, isVisible: true },
    });

    if (!product || !product.isVisible) {
      throw new Error("Selected product is unavailable.");
    }

    productId = product.id;
  }

  await db.inquiry.create({
    data: {
      fullName: parsed.fullName,
      email: parsed.email,
      phone: normalizeOptionalString(parsed.phone),
      message: parsed.message,
      productId,
      source: "contact-form",
    },
  });

  redirect("/contact?sent=1");
}

type ContactPageProps = {
  searchParams?: Promise<{
    sent?: string;
    product?: string;
  }>;
};

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = (await searchParams) ?? {};
  const contactSettings = await db.contactSetting.findFirst({
    orderBy: { createdAt: "asc" },
  });

  const [products, selectedProduct] = await Promise.all([
    db.product.findMany({
      where: { isVisible: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
      take: 100,
    }),
    params.product
      ? db.product.findUnique({
          where: { slug: params.product },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const selectedProductId = selectedProduct?.id ?? "";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
          <Badge>Contact</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Let&apos;s help you choose the right device.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            Reach out via WhatsApp for quick assistance or send a detailed inquiry using the form.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${contactSettings?.whatsapp ?? siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button>Chat on WhatsApp</Button>
            </a>
            <Link href="/categories">
              <Button variant="secondary">Browse catalog</Button>
            </Link>
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <Card className="space-y-4">
            <h2 className="text-xl font-semibold text-text">Send inquiry</h2>

            {params.sent === "1" ? (
              <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                Your inquiry was sent successfully. We&apos;ll contact you shortly.
              </p>
            ) : null}

            <form action={submitInquiryAction} className="grid gap-3">
              <label className="grid gap-1 text-sm text-text-muted">
                Full name
                <input
                  required
                  name="fullName"
                  className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Email
                <input
                  required
                  name="email"
                  type="email"
                  className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Phone
                <input
                  name="phone"
                  className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Product (optional)
                <select
                  name="productId"
                  defaultValue={selectedProductId}
                  className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="">General inquiry</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-sm text-text-muted">
                Message
                <textarea
                  required
                  name="message"
                  rows={5}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-accent"
                />
              </label>

              <Button type="submit" className="w-fit">
                Send inquiry
              </Button>
            </form>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-xl font-semibold text-text">Contact details</h2>
            <p className="text-sm text-text-muted">
              {contactSettings?.addressLine1 ?? siteConfig.address}
            </p>
            {contactSettings?.addressLine2 ? (
              <p className="text-sm text-text-muted">{contactSettings.addressLine2}</p>
            ) : null}
            <p className="text-sm text-text-muted">
              {contactSettings?.city ?? ""}
              {contactSettings?.state ? `, ${contactSettings.state}` : ""}
              {contactSettings?.country ? `, ${contactSettings.country}` : ""}
            </p>
            <a
              href={`tel:${contactSettings?.supportPhone ?? siteConfig.phone}`}
              className="text-sm text-accent hover:text-accent-strong"
            >
              {contactSettings?.supportPhone ?? siteConfig.phone}
            </a>
            <a
              href={`mailto:${contactSettings?.supportEmail ?? siteConfig.email}`}
              className="text-sm text-accent hover:text-accent-strong"
            >
              {contactSettings?.supportEmail ?? siteConfig.email}
            </a>
            <p className="text-sm text-text-muted">
              {contactSettings?.workingHours ?? "Open Monday to Saturday"}
            </p>
          </Card>
        </div>
      </RevealOnScroll>
    </div>
  );
}
