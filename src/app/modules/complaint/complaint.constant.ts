export const ComplaintSearchableFields = [
  'id',
  'name'
];

export const ComplaintRelationalFields = [
  // Add relational fields here (e.g., 'ComplaintId')
];

export const ComplaintRelationalFieldsMapper: { [key: string]: string } = {
  // Map relational fields to actual model names (e.g., ComplaintId: 'Complaint')
};

export const ComplaintFilterableFields = [
  `searchTerm`,
  'id',
  'name'
];
