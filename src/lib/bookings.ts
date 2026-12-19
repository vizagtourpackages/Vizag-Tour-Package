/** The four kinds of booking the admin manages, with the fields each one has in the database. */
export type BookingTable = "package_bookings" | "resort_bookings" | "cab_bookings" | "custom_enquiries";

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface BookingField {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "date" | "textarea" | "list";
  required?: boolean;
}

const stay: BookingField[] = [
  { name: "full_name", label: "Customer name", required: true },
  { name: "contact_number", label: "Mobile", type: "tel", required: true },
  { name: "whatsapp_number", label: "WhatsApp", type: "tel" },
  { name: "email", label: "Email", type: "email" },
];

export const BOOKING_FIELDS: Record<BookingTable, BookingField[]> = {
  package_bookings: [
    ...stay,
    { name: "package_name", label: "Package", required: true },
    { name: "start_date", label: "Start date", type: "date", required: true },
    { name: "end_date", label: "End date", type: "date", required: true },
    { name: "guests", label: "Guests", type: "number", required: true },
    { name: "rooms", label: "Rooms", type: "number", required: true },
    { name: "vehicle_preference", label: "Vehicle" },
    { name: "accommodation_type", label: "Accommodation" },
    { name: "pickup_location", label: "Pickup" },
    { name: "drop_location", label: "Drop" },
    { name: "special_requests", label: "Notes", type: "textarea" },
  ],
  resort_bookings: [
    ...stay,
    { name: "resort_name", label: "Hotel / resort", required: true },
    { name: "room_type", label: "Room type", required: true },
    { name: "check_in", label: "Check-in", type: "date", required: true },
    { name: "check_out", label: "Check-out", type: "date", required: true },
    { name: "guests", label: "Guests", type: "number", required: true },
    { name: "special_requests", label: "Notes", type: "textarea" },
  ],
  cab_bookings: [
    { name: "full_name", label: "Customer name", required: true },
    { name: "phone_number", label: "Mobile", type: "tel", required: true },
    { name: "vehicle_type", label: "Vehicle", required: true },
    { name: "pickup_location", label: "Pickup", required: true },
    { name: "drop_location", label: "Drop", required: true },
    { name: "start_date", label: "Start date", type: "date", required: true },
    { name: "end_date", label: "End date", type: "date", required: true },
    { name: "adults", label: "Adults", type: "number", required: true },
    { name: "kids", label: "Children", type: "number" },
  ],
  custom_enquiries: [
    { name: "name", label: "Customer name", required: true },
    { name: "phone", label: "Mobile", type: "tel", required: true },
    { name: "start_date", label: "Start date", type: "date", required: true },
    { name: "end_date", label: "End date", type: "date", required: true },
    { name: "adults", label: "Adults", type: "number" },
    { name: "children", label: "Children", type: "number" },
    { name: "destinations", label: "Destinations (comma separated)", type: "list" },
    { name: "special_requirements", label: "Notes", type: "textarea" },
  ],
};
