import Link from "next/link";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const fallbackCategories = [
  { name: "Smartphones", slug: "smartphones", description: "Flagship and value devices." },
  { name: "Tablets", slug: "tablets", description: "Portable productivity and entertainment." },
  { name: "Laptops", slug: "laptops", description: "Business and creator-ready systems." },
  { name: "Wearables", slug: "wearables", description: "Smart watches and connected wear." },
  { name: "Audio", slug: "audio", description: "Headsets, earbuds, and premium sound." },
  { name: "Accessories", slug: "accessories", description: "Chargers, cases, and essentials." },
];

function formatNgn(value: string | null | undefined) {
  if (!value) {
    return "Price on request";
  }

  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return "Price on request";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function HomePage() {
  const [
    heroSlides,
    categoriesFromDb,
    featuredProducts,
    galleryItems,
    testimonials,
    faqs,
    contactSettings,
  ] = await Promise.all([
    db.heroSlide.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    db.category.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 8,
    }),
    db.product.findMany({
      where: { isVisible: true, isFeatured: true },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    db.galleryItem.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
    db.testimonial.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    db.faq.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
    db.contactSetting.findFirst({ orderBy: { createdAt: "asc" } }),
  ]);

  const categories = categoriesFromDb.length > 0 ? categoriesFromDb : fallbackCategories;
  const hero = heroSlides[0];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <section className="grid gap-6 rounded-3xl border border-border bg-surface p-6 md:grid-cols-2 md:p-8">
          <div className="space-y-5">
            <Badge>Premium Electronics</Badge>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-text sm:text-4xl md:text-5xl">
              {hero?.heading ?? "Luxury mobile and laptop gadgets, curated for modern lifestyles."}
            </h1>
            <p className="text-sm leading-relaxed text-text-muted sm:text-base">
              {hero?.subheading ??
                "Discover trusted devices and accessories with expert product guidance and seamless inquiry support."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={hero?.ctaHref ?? "/categories"}>
                <Button>{hero?.ctaLabel ?? "Explore Categories"}</Button>
              </Link>
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary">Chat on WhatsApp</Button>
              </a>
            </div>
          </div>
          <div
            className="min-h-64 rounded-2xl border border-border bg-surface-soft bg-cover bg-center"
            style={hero?.imageUrl ? { backgroundImage: `url(${hero.imageUrl})` } : undefined}
          />
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Device types"
            title="Browse by category"
            description="Shop your preferred product family quickly."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link key={category.slug} href={`/categories/${category.slug}`}>
                <Card className="h-full space-y-2 transition-transform hover:-translate-y-0.5">
                  <h3 className="text-lg font-semibold text-text">{category.name}</h3>
                  <p className="text-sm text-text-muted">{category.description}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Featured"
            title="Top products right now"
            description="Selected devices and accessories from our latest inventory."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`}>
                  <Card className="h-full space-y-3 transition-transform hover:-translate-y-0.5">
                    <div
                      className="h-44 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                      style={
                        product.images[0]?.imageUrl
                          ? { backgroundImage: `url(${product.images[0].imageUrl})` }
                          : undefined
                      }
                    />
                    <p className="text-xs uppercase tracking-wider text-text-muted">
                      {product.category.name}
                    </p>
                    <h3 className="text-lg font-semibold text-text">{product.name}</h3>
                    <p className="line-clamp-2 text-sm text-text-muted">
                      {product.shortDesc ?? product.description}
                    </p>
                    <p className="text-base font-semibold text-accent">
                      {formatNgn(product.priceNgn?.toString())}
                    </p>
                  </Card>
                </Link>
              ))
            ) : (
              <Card className="sm:col-span-2 lg:col-span-3">
                <p className="text-sm text-text-muted">
                  Featured products will appear here once added in the admin panel.
                </p>
              </Card>
            )}
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Gallery"
            title="Inside GadgetsbyTayeJ"
            description="Recent devices and premium setups from our collection."
            action={
              <Link href="/gallery">
                <Button variant="secondary">View full gallery</Button>
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <Card key={item.id} className="space-y-3">
                <div
                  className="h-44 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                  style={{ backgroundImage: `url(${item.imageUrl})` }}
                />
                <h3 className="text-base font-semibold text-text">{item.title}</h3>
                <p className="line-clamp-2 text-sm text-text-muted">{item.caption}</p>
              </Card>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <SectionHeading
              eyebrow="Testimonials"
              title="What buyers say"
              description="Trusted by shoppers across smartphones, laptops, and accessories."
            />
            <div className="space-y-3">
              {testimonials.length > 0 ? (
                testimonials.map((testimonial) => (
                  <blockquote
                    key={testimonial.id}
                    className="rounded-xl border border-border bg-background p-3"
                  >
                    <p className="text-sm text-text">“{testimonial.message}”</p>
                    <footer className="mt-2 text-xs text-text-muted">
                      {testimonial.name}
                      {testimonial.role ? `, ${testimonial.role}` : ""}
                    </footer>
                  </blockquote>
                ))
              ) : (
                <p className="text-sm text-text-muted">
                  Testimonials will display here after being published from admin.
                </p>
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <SectionHeading
              eyebrow="Support"
              title="Frequently asked questions"
              description="Quick answers before you place an inquiry."
            />
            <div className="space-y-3">
              {faqs.length > 0 ? (
                faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="rounded-xl border border-border bg-background p-3 text-sm"
                  >
                    <summary className="cursor-pointer font-medium text-text">{faq.question}</summary>
                    <p className="mt-2 text-text-muted">{faq.answer}</p>
                  </details>
                ))
              ) : (
                <p className="text-sm text-text-muted">
                  FAQs will display here after being added in admin.
                </p>
              )}
            </div>
          </Card>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="rounded-3xl border border-border bg-surface p-6 text-center sm:p-8">
          <h2 className="text-2xl font-semibold text-text sm:text-3xl">
            Ready to order or ask a question?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-text-muted sm:text-base">
            Reach us on WhatsApp or send a direct inquiry for pricing, availability, and delivery
            details.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${contactSettings?.whatsapp ?? siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button>Start WhatsApp Chat</Button>
            </a>
            <Link href="/contact">
              <Button variant="secondary">Send inquiry</Button>
            </Link>
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}
