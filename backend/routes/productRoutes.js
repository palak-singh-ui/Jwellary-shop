import { Router } from 'express';
import { getCategories, getProductById, getProducts } from '../controllers/productController.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', getProductById);

export default router;
