import { sql } from "drizzle-orm";
import { availabilitySlots, bookings } from "@/lib/schema";

// The booking form stores the selected calendar date separately from the slot time.
// Use with a left join on slotId so legacy bookings without a slot still appear.
export const appointmentTime = sql<Date>`coalesce(${availabilitySlots.startTime}, ${bookings.date})`
  .mapWith(availabilitySlots.startTime);
