import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await db.galleryItem.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 80,
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <RevealOnScroll>
        <SectionHeading
          eyebrow="Showcase"
          title="Gallery"
          description="A look at available devices, accessories, and setup inspirations."
        />
      </RevealOnScroll>

      <RevealOnScroll>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="space-y-3">
              <div
                className="h-52 rounded-xl border border-border bg-surface-soft bg-cover bg-center"
                style={{ backgroundImage: `url(${item.imageUrl})` }}
              />
              <h2 className="text-lg font-semibold text-text">{item.title}</h2>
              <p className="line-clamp-2 text-sm text-text-muted">{item.caption}</p>
            </Card>
          ))}
        </div>
      </RevealOnScroll>
    </div>
  );
}
