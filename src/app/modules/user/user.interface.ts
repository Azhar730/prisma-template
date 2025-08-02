import { ENUM_USER_ROLE } from "../../../enum/user";

export type IUserFilterRequest = {
  searchTerm?: string;
  userFilterKey?: string;
  // Add other filterable fields here
};

export interface TokenUser {
  id: string;
  email: string;
  role: ENUM_USER_ROLE.ADMIN | ENUM_USER_ROLE.DRIVER | ENUM_USER_ROLE.CUSTOMER;
  iat: 1740455555;
  exp: 1741060355;
}
