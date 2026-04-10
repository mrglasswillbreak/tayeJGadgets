import Link from "next/link";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <SectionHeading
          eyebrow="Catalog"
          title="Device categories"
          description="Browse our storefront by product type."
        />
      </RevealOnScroll>

      <RevealOnScroll>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.id} href={`/categories/${category.slug}`}>
              <Card className="h-full space-y-2 transition-transform hover:-translate-y-0.5">
                <h2 className="text-lg font-semibold text-text">{category.name}</h2>
                <p className="text-sm text-text-muted">{category.description}</p>
                <p className="pt-2 text-xs uppercase tracking-wider text-accent">
                  {category._count.products} product{category._count.products === 1 ? "" : "s"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </RevealOnScroll>
    </div>
  );
}
