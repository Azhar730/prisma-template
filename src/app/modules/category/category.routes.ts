import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { CategoryController } from './category.controller';
import { CategoryValidator } from './category.validation';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enum/user';
const router = express.Router();

router
  .route('/')
  .post(
    // auth(ENUM_USER_ROLE.ADMIN),
    // validateRequest(CategoryValidator.create),
    CategoryController.createOne
  )
  .get(CategoryController.getAll);

router
  .route('/:id')
  .get(CategoryController.getOne)
  .patch(
    // auth(ENUM_USER_ROLE.ADMIN),
    // validateRequest(CategoryValidator.update),
    CategoryController.updateOne
  )
  .delete(
    // auth(ENUM_USER_ROLE.ADMIN),
    CategoryController.deleteOne
  );

export const CategoryRouter = router;
