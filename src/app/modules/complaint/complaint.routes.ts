import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ComplaintController } from './complaint.controller';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enum/user';
import { ComplaintValidator } from './complaint.validation';
const router = express.Router();

router
  .route("/")
  .post(
    auth(
      ENUM_USER_ROLE.CUSTOMER,
    ),
    validateRequest(ComplaintValidator.create),
    ComplaintController.createOne
  )
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.CUSTOMER,
    ),
    ComplaintController.getAll
  );

router
  .route("/:id")
  .get(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.CUSTOMER,
    ),
    ComplaintController.getOne
  )
  .patch(
    auth(
      ENUM_USER_ROLE.ADMIN,
      ENUM_USER_ROLE.CUSTOMER,
    ),
    validateRequest(ComplaintValidator.update),
    ComplaintController.updateOne
  )
  .delete(
    auth(ENUM_USER_ROLE.ADMIN),
    ComplaintController.deleteOne
  );

export const ComplaintRouter = router;
