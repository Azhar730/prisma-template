export const BookingSearchableFields = [
  'id',
  'bookingRef',
  'origin',
  'duration',
  'destination',
  'vehicleTypeId',
  'customerId',
  'flightTrainNum',
  'notes',
  'firstname',
  'lastName',
  'contactNo',
  'namePlate'
];

export const BookingRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const BookingRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const BookingFilterableFields = [
  `searchTerm`,
  'id',
  'bookingRef',
  'origin',
  'duration',
  'destination',
  'vehicleTypeId',
  'customerId',
  'flightTrainNum',
  'notes',
  'firstname',
  'lastName',
  'contactNo',
  'namePlate'
];
