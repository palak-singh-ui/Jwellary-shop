import { Router } from 'express';
import { createCodOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getMyOrders);
router.post('/', createCodOrder);
router.get('/:id', getOrderById);

export default router;
