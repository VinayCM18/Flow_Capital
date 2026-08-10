import express from 'express';
import { createInvite, verifyInvite, getTeam, deleteUser, deleteInvite } from '../controllers/admin';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/invite', authenticate, createInvite);
router.get('/invite/verify/:token', verifyInvite);
router.get('/team', authenticate, getTeam);
router.delete('/user/:id', authenticate, deleteUser);
router.delete('/invite/:id', authenticate, deleteInvite);

export default router;
