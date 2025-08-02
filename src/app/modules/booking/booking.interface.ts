export type IBookingFilterRequest = {
  searchTerm?: string;
  bookingFilterKey?: string;
  // Add other filterable fields here
};

export interface FindNearbyCouriersOptions {
  page?: number;
  limit?: number;
  sortBy?: "distance" | "price";
  sortOrder?: "asc" | "desc";
  maxDistance?: number;
  vehicleType?: string;
}
