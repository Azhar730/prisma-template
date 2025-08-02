import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { CustomerController } from './customer.controller';
import { CustomerValidator } from './customer.validation';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enum/user';
const router = express.Router();

router
  .route('/')
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    CustomerController.getAll);

router
  .route('/:id')
  .get(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    CustomerController.getOne)
  .patch(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.CUSTOMER),
    // validateRequest(CustomerValidator.update),
    CustomerController.updateOne
  )
  .delete(
    auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
    CustomerController.deleteOne
  );

export const CustomerRouter = router;
