import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const contactSchema = z.object({
  supportEmail: z.string().trim().optional(),
  supportPhone: z.string().trim().optional(),
  whatsapp: z.string().trim().optional(),
  addressLine1: z.string().trim().optional(),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  country: z.string().trim().optional(),
  workingHours: z.string().trim().optional(),
  mapEmbedUrl: z.string().trim().optional(),
});

function normalizeOptionalString(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

async function updateContactSettingsAction(formData: FormData) {
  "use server";

  const parsed = contactSchema.parse({
    supportEmail: String(formData.get("supportEmail") ?? ""),
    supportPhone: String(formData.get("supportPhone") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    addressLine1: String(formData.get("addressLine1") ?? ""),
    addressLine2: String(formData.get("addressLine2") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    country: String(formData.get("country") ?? ""),
    workingHours: String(formData.get("workingHours") ?? ""),
    mapEmbedUrl: String(formData.get("mapEmbedUrl") ?? ""),
  });

  const current = await db.contactSetting.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (current) {
    await db.contactSetting.update({
      where: { id: current.id },
      data: {
        supportEmail: normalizeOptionalString(parsed.supportEmail),
        supportPhone: normalizeOptionalString(parsed.supportPhone),
        whatsapp: normalizeOptionalString(parsed.whatsapp),
        addressLine1: normalizeOptionalString(parsed.addressLine1),
        addressLine2: normalizeOptionalString(parsed.addressLine2),
        city: normalizeOptionalString(parsed.city),
        state: normalizeOptionalString(parsed.state),
        country: normalizeOptionalString(parsed.country),
        workingHours: normalizeOptionalString(parsed.workingHours),
        mapEmbedUrl: normalizeOptionalString(parsed.mapEmbedUrl),
      },
    });
  } else {
    await db.contactSetting.create({
      data: {
        supportEmail: normalizeOptionalString(parsed.supportEmail),
        supportPhone: normalizeOptionalString(parsed.supportPhone),
        whatsapp: normalizeOptionalString(parsed.whatsapp),
        addressLine1: normalizeOptionalString(parsed.addressLine1),
        addressLine2: normalizeOptionalString(parsed.addressLine2),
        city: normalizeOptionalString(parsed.city),
        state: normalizeOptionalString(parsed.state),
        country: normalizeOptionalString(parsed.country),
        workingHours: normalizeOptionalString(parsed.workingHours),
        mapEmbedUrl: normalizeOptionalString(parsed.mapEmbedUrl),
      },
    });
  }

  revalidatePath("/admin/contact");
  revalidatePath("/contact");
  revalidatePath("/");
}

export default async function AdminContactPage() {
  const contactSettings = await db.contactSetting.findFirst({
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-semibold text-text">Contact CMS</h2>
        <p className="mt-2 text-sm text-text-muted">
          Configure support channels and contact information displayed site-wide.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <form action={updateContactSettingsAction} className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm text-text-muted">
            Support email
            <input
              name="supportEmail"
              defaultValue={contactSettings?.supportEmail ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Support phone
            <input
              name="supportPhone"
              defaultValue={contactSettings?.supportPhone ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            WhatsApp number
            <input
              name="whatsapp"
              defaultValue={contactSettings?.whatsapp ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Working hours
            <input
              name="workingHours"
              defaultValue={contactSettings?.workingHours ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Address line 1
            <input
              name="addressLine1"
              defaultValue={contactSettings?.addressLine1 ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted md:col-span-2">
            Address line 2
            <input
              name="addressLine2"
              defaultValue={contactSettings?.addressLine2 ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            City
            <input
              name="city"
              defaultValue={contactSettings?.city ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            State
            <input
              name="state"
              defaultValue={contactSettings?.state ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Country
            <input
              name="country"
              defaultValue={contactSettings?.country ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <label className="grid gap-1 text-sm text-text-muted">
            Map embed URL
            <input
              name="mapEmbedUrl"
              defaultValue={contactSettings?.mapEmbedUrl ?? ""}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-text outline-none focus:border-accent"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong md:w-fit"
          >
            Save contact settings
          </button>
        </form>
      </section>
    </div>
  );
}
