export const CustomerSearchableFields = [
  'id',
  'userId',
  'stripeCustomerId'
];

export const CustomerRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const CustomerRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const CustomerFilterableFields = [
  `searchTerm`,
  'id',
  'userId',
  'stripeCustomerId'
];
