export const CategorySearchableFields = [
  'id',
  'name'
];

export const CategoryRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const CategoryRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const CategoryFilterableFields = [
  `searchTerm`,
  'id',
  'name'
];
