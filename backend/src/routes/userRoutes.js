import { Router } from 'express';
import { saveUser, getUsers } from '../controllers/userController.js';

const router = Router();

router.post('/', saveUser);
router.get('/', getUsers);

export default router;
