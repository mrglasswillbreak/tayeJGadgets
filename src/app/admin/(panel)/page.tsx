import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [categoryCount, productCount, inquiryCount, mediaCount] = await Promise.all([
    db.category.count(),
    db.product.count(),
    db.inquiry.count(),
    db.mediaAsset.count(),
  ]);

  const stats = [
    { label: "Categories", value: categoryCount },
    { label: "Products", value: productCount },
    { label: "Inquiries", value: inquiryCount },
    { label: "Media Assets", value: mediaCount },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Dashboard</h2>
        <p className="mt-2 text-sm text-text-muted">
          Manage products, homepage content, galleries, and contact channels.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm text-text-muted">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-text">{stat.value}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
