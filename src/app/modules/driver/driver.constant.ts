export const DriverSearchableFields = [
  'id',
  'userId',
  'partnerId'
];

export const DriverRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const DriverRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const DriverFilterableFields = [
  `searchTerm`,
  'id',
  'userId',
  'partnerId'
];
