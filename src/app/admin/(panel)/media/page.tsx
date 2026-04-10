import Image from "next/image";
import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function getBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
  }

  return token;
}

async function uploadMediaAction(formData: FormData) {
  "use server";

  const userSession = await getServerSession(authOptions);
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose a file to upload.");
  }

  const token = getBlobToken();
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/\s+/g, "-").toLowerCase();
  const blob = await put(`media/${timestamp}-${sanitizedName}`, file, {
    access: "public",
    token,
  });

  await db.mediaAsset.create({
    data: {
      fileName: file.name,
      blobUrl: blob.url,
      mimeType: file.type || null,
      sizeBytes: file.size,
      uploadedById: userSession?.user?.id,
    },
  });

  revalidatePath("/admin/media");
}

async function deleteMediaAction(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) {
    throw new Error("Missing media id.");
  }

  const media = await db.mediaAsset.findUnique({ where: { id } });
  if (!media) {
    throw new Error("Media asset not found.");
  }

  await del(media.blobUrl, { token: getBlobToken() });
  await db.mediaAsset.delete({ where: { id } });

  revalidatePath("/admin/media");
}

export default async function AdminMediaPage() {
  const mediaAssets = await db.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Media Library</h2>
        <p className="mt-2 text-sm text-text-muted">
          Upload images to Vercel Blob and reuse them in CMS sections.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="text-base font-semibold text-text">Upload media</h3>
        <form action={uploadMediaAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            name="file"
            type="file"
            required
            accept="image/*"
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-text file:mr-4 file:rounded-lg file:border-0 file:bg-surface-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-text-muted"
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Upload
          </button>
        </form>
      </section>

      <section className="space-y-3">
        {mediaAssets.map((asset) => (
          <article
            key={asset.id}
            className="grid gap-4 rounded-2xl border border-border bg-surface p-4 md:grid-cols-[180px_1fr_auto]"
          >
            <div className="relative h-36 w-full overflow-hidden rounded-xl border border-border">
              <Image
                src={asset.blobUrl}
                alt={asset.fileName}
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="space-y-1 text-sm text-text-muted">
              <p className="font-medium text-text">{asset.fileName}</p>
              <p className="break-all">{asset.blobUrl}</p>
              <p>
                {asset.sizeBytes ? `${Math.ceil(asset.sizeBytes / 1024)} KB` : "Unknown size"}
              </p>
            </div>

            <form action={deleteMediaAction} className="self-start">
              <input type="hidden" name="id" value={asset.id} />
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/10 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
              >
                Delete
              </button>
            </form>
          </article>
        ))}
      </section>
    </div>
  );
}
