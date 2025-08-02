export const UserSearchableFields = [
  'id',
  'username',
  'email',
  'password'
];

export const UserRelationalFields = [
  // Add relational fields here (e.g., 'categoryId')
];

export const UserRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., categoryId: 'category')
};

export const UserFilterableFields = [
  `searchTerm`,
  'id',
  'username',
  'email',
  'password'
];
