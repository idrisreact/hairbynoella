import Link from "next/link";

export default function ClientLink({ booking }: {
  booking: { id: string; customerName: string };
}) {
  return (
    <Link
      href={`/admin/bookings/${encodeURIComponent(booking.id)}`}
      prefetch={false}
      className="block truncate text-sm font-medium text-gray-900 underline underline-offset-4 decoration-gold-400 hover:text-gold-700"
    >
      {booking.customerName}
    </Link>
  );
}
