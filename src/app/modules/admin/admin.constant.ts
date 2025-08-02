export const AdminSearchableFields = [
  'id',
  'userId',
  'fullName'
];

export const AdminRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const AdminRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const AdminFilterableFields = [
  `searchTerm`,
  'id',
  'userId',
  'fullName'
];
