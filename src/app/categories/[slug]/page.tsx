import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type CategoryDetailPageProps = {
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

export default async function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { slug } = await params;

  const category = await db.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isVisible: true },
        orderBy: { updatedAt: "desc" },
        include: {
          images: {
            orderBy: { sortOrder: "asc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!category || !category.isVisible) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <SectionHeading
          eyebrow="Category"
          title={category.name}
          description={category.description ?? "Browse available devices in this category."}
        />
      </RevealOnScroll>

      <RevealOnScroll>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {category.products.length > 0 ? (
            category.products.map((product) => (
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
                  <h2 className="text-lg font-semibold text-text">{product.name}</h2>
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
              <p className="text-sm text-text-muted">No products are published in this category yet.</p>
            </Card>
          )}
        </div>
      </RevealOnScroll>
    </div>
  );
}
