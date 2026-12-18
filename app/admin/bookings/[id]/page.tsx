import { appointmentTime } from "@/lib/appointment-time";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq, or, sql } from "drizzle-orm";
import { requireAdminPage } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";
import { availabilitySlots, bookings, services } from "@/lib/schema";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Europe/London",
});

export default async function ClientBookings({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [client] = await db.select({
    name: bookings.customerName,
    email: bookings.customerEmail,
    phone: bookings.customerPhone,
  }).from(bookings).where(eq(bookings.id, id)).limit(1);
  if (!client) notFound();

  const email = client.email.trim().toLowerCase();
  const history = await db.select({
    id: bookings.id,
    name: bookings.customerName,
    phone: bookings.customerPhone,
    service: services.name,
    date: appointmentTime,
    status: bookings.status,
    archived: bookings.archivedAt,
    payment: bookings.paymentStatus,
    paid: bookings.amountPaid,
    refunded: bookings.amountRefunded,
    notes: bookings.notes,
    photo: bookings.hairPhotoUrl,
  }).from(bookings)
    .leftJoin(services, eq(bookings.serviceId, services.id))
    .leftJoin(availabilitySlots, eq(bookings.slotId, availabilitySlots.id))
    .where(or(eq(bookings.id, id), email ? sql`lower(trim(${bookings.customerEmail})) = ${email}` : undefined))
    .orderBy(desc(eq(bookings.id, id)), desc(appointmentTime));

  return (
    <div className="mx-auto max-w-3xl space-y-5 break-words">
      <Link href="/admin/bookings" className="text-sm underline">← All bookings</Link>
      <header>
        <h1 className="text-2xl font-bold">{client.name}</h1>
        <div className="flex flex-wrap gap-x-5 text-sm underline">
          <a href={`mailto:${client.email}`}>{client.email}</a>
          {client.phone && <a href={`tel:${client.phone}`}>{client.phone}</a>}
        </div>
      </header>
      <h2 className="font-semibold">Booking history for this email ({history.length})</h2>
      {history.map(b => (
        <article key={b.id} className="space-y-2 rounded-xl border border-gray-200 bg-white p-5 text-sm shadow-sm">
          {b.id === id && <p className="font-medium text-gold-700">Selected booking</p>}
          <h3 className="text-lg font-semibold">{b.service ?? "Service unavailable"}</h3>
          <p>{dateFormatter.format(b.date)} · <span className="capitalize">{b.status}</span>{b.archived && " · Archived"}</p>
          <p>{b.name}{b.phone && ` · ${b.phone}`}</p>
          <p>Payment {b.payment ?? "unknown"} · Paid {formatPrice(b.paid ?? 0)} · Refunded {formatPrice(b.refunded ?? 0)}</p>
          {b.notes && <p className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3">{b.notes}</p>}
          {b.photo?.startsWith("https://") && <a className="underline" href={b.photo} target="_blank" rel="noreferrer">View hair photo</a>}
          <p className="text-xs text-gray-500">Booking ID {b.id}</p>
        </article>
      ))}
    </div>
  );
}
