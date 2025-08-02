import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { CouponController } from './coupon.controller';
import { CouponValidator } from './coupon.validation';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enum/user';
const router = express.Router();

router
  .route('/')
  .post(
    // auth(ENUM_USER_ROLE.ADMIN),
    // validateRequest(CouponValidator.create),
    CouponController.createOne
  )
  .get(CouponController.getAll);

router
  .route('/:id')
  .get(CouponController.getOne)
  .patch(
    // auth(ENUM_USER_ROLE.ADMIN),
    // validateRequest(CouponValidator.update),
    CouponController.updateOne
  )
  .delete(
    // auth(ENUM_USER_ROLE.ADMIN),
    CouponController.deleteOne
  );

export const CouponRouter = router;
