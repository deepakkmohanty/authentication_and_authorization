import { Router } from 'express';
import {
    loginHandler,
    registerHandler,
    verifyEmailHandler,
} from '../controller/auth/auth.controller';

const userRouter = Router();

userRouter.post('/register', registerHandler);
userRouter.get('/verify-email', verifyEmailHandler);
userRouter.post('/login', loginHandler);

export default userRouter;
