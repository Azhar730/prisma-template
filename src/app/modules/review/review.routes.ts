import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ReviewController } from './review.controller';
import { ReviewValidator } from './review.validation';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enum/user';
const router = express.Router();

router
  .route('/')
  .post(
    auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.CUSTOMER),
    // validateRequest(ReviewValidator.create),
    ReviewController.createOne
  )
  .get(ReviewController.getAll);

router
  .route('/:id')
  .get(ReviewController.getOne)
  .patch(
    auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.CUSTOMER),
    // validateRequest(ReviewValidator.update),
    ReviewController.updateOne
  )
  .delete(
    auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.CUSTOMER),
    ReviewController.deleteOne
  );

export const ReviewRouter = router;
