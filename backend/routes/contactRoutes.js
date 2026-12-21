import { Router } from 'express';
import { getContactMessages, submitContact } from '../controllers/contactController.js';

const router = Router();

router.post('/', submitContact);
router.get('/', getContactMessages);

export default router;
