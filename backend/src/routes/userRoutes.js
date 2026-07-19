import { Router } from 'express';
import { saveUser, getUsers } from '../controllers/userController.js';

// Routes for anything under /api/users.
// A route's only job is to connect a URL + method to a controller function.
const router = Router();

router.post('/', saveUser); // POST /api/users -> save a username
router.get('/', getUsers);  // GET  /api/users -> list saved usernames

export default router;
