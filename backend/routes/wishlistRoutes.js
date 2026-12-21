import { Router } from 'express';
import {
  getWishlist,
  removeFromWishlist,
  syncWishlist,
  toggleWishlist
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getWishlist);
router.post('/toggle', toggleWishlist);
router.post('/sync', syncWishlist);
router.delete('/:productId', removeFromWishlist);

export default router;
