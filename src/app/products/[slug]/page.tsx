import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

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

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;

  const product = await db.product.findUnique({
    where: { slug },
    include: {
      category: true,
      specs: {
        orderBy: { sortOrder: "asc" },
      },
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!product || !product.isVisible) {
    notFound();
  }

  const relatedProducts = await db.product.findMany({
    where: {
      id: { not: product.id },
      categoryId: product.categoryId,
      isVisible: true,
    },
    include: {
      images: {
        orderBy: { sortOrder: "asc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 3,
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <nav className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
          <Link href="/" className="hover:text-accent">
            Home
          </Link>
          <span>/</span>
          <Link href={`/categories/${product.category.slug}`} className="hover:text-accent">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-text">{product.name}</span>
        </nav>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="space-y-4">
            <div
              className="h-[22rem] rounded-2xl border border-border bg-surface-soft bg-cover bg-center"
              style={
                product.images[0]?.imageUrl
                  ? { backgroundImage: `url(${product.images[0].imageUrl})` }
                  : undefined
              }
            />
            <div className="grid grid-cols-3 gap-3">
              {product.images.slice(1, 4).map((image) => (
                <div
                  key={image.id}
                  className="h-28 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                  style={{ backgroundImage: `url(${image.imageUrl})` }}
                />
              ))}
            </div>
          </div>

          <Card className="space-y-5">
            <Badge>{product.category.name}</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-text">{product.name}</h1>
            <p className="text-sm leading-relaxed text-text-muted">
              {product.description ?? product.shortDesc ?? "Premium quality product from our catalog."}
            </p>
            <div className="space-y-1">
              <p className="text-2xl font-semibold text-accent">
                {formatNgn(product.priceNgn?.toString())}
              </p>
              {product.compareAtNgn ? (
                <p className="text-sm text-text-muted line-through">
                  {formatNgn(product.compareAtNgn.toString())}
                </p>
              ) : null}
            </div>
            <p className="text-sm uppercase tracking-wider text-text-muted">
              {product.availability.replaceAll("_", " ")}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
                  `Hi, I am interested in ${product.name}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button>WhatsApp inquiry</Button>
              </a>
              <Link href={`/contact?product=${product.slug}`}>
                <Button variant="secondary">Send inquiry form</Button>
              </Link>
            </div>
          </Card>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Card className="space-y-4">
            <h2 className="text-xl font-semibold text-text">Specifications</h2>
            {product.specs.length > 0 ? (
              <dl className="space-y-2">
                {product.specs.map((spec) => (
                  <div
                    key={spec.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-border bg-background px-3 py-2"
                  >
                    <dt className="text-sm text-text-muted">{spec.label}</dt>
                    <dd className="text-sm font-medium text-text">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-text-muted">Specs will be added shortly.</p>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-xl font-semibold text-text">Gallery</h2>
            <div className="grid grid-cols-2 gap-3">
              {product.images.length > 0 ? (
                product.images.map((image) => (
                  <div
                    key={image.id}
                    className="h-28 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                    style={{ backgroundImage: `url(${image.imageUrl})` }}
                  />
                ))
              ) : (
                <p className="col-span-2 text-sm text-text-muted">No gallery images yet.</p>
              )}
            </div>
          </Card>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-text">Related products</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.length > 0 ? (
              relatedProducts.map((item) => (
                <Link key={item.id} href={`/products/${item.slug}`}>
                  <Card className="h-full space-y-3 transition-transform hover:-translate-y-0.5">
                    <div
                      className="h-40 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                      style={
                        item.images[0]?.imageUrl
                          ? { backgroundImage: `url(${item.images[0].imageUrl})` }
                          : undefined
                      }
                    />
                    <h3 className="text-lg font-semibold text-text">{item.name}</h3>
                    <p className="text-sm text-text-muted">{formatNgn(item.priceNgn?.toString())}</p>
                  </Card>
                </Link>
              ))
            ) : (
              <Card className="sm:col-span-2 lg:col-span-3">
                <p className="text-sm text-text-muted">No related products available yet.</p>
              </Card>
            )}
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}
