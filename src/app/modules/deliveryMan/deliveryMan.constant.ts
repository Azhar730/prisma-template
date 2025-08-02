export const DeliveryManSearchableFields = [
  'id',
  'userId',
  'fullName'
];

export const DeliveryManRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const DeliveryManRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const DeliveryManFilterableFields = [
  `searchTerm`,
  'id',
  'userId',
  'fullName'
];
