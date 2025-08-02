export const ReviewSearchableFields = [
  'id',
  'bookingId',
  'customerId'
];

export const ReviewRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const ReviewRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const ReviewFilterableFields = [
  `searchTerm`,
  'id',
  'bookingId',
  'customerId'
];
