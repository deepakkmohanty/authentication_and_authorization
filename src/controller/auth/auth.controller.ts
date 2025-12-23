import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';
import config from '../../config';
import { comparePassword, hashPassword } from '../../lib/hashPassword';
import { sendEmail } from '../../lib/sendEmail';
import { createAccessToken, createRefreshToken } from '../../lib/token';
import User from '../../models/user.model';
import { loginSchema, registerSchema } from './auth.schema';

const getAppUrl = `http://localhost:${config.PORT}`;
export async function registerHandler(req: Request, res: Response) {
    try {
        const registerData = registerSchema.safeParse(req.body);
        if (!registerData.success) {
            return res.status(400).json({
                message: 'Invalid data',
                error: registerData.error.flatten(),
            });
        }
        const { name, email, password } = registerData.data;

        const normalizedEmail = email.toLowerCase().trim();
        const existUser = await User.findOne({ email: normalizedEmail });
        if (existUser) {
            return res.status(StatusCodes.CONFLICT).json({
                success: false,
                message: 'Email is already in use! Please try with a different email',
            });
        }
        const passwordHash = await hashPassword(password);

        const newUser = await User.create({
            email: normalizedEmail,
            passwordHash: passwordHash,
            name: name,
            role: 'user',
            isEmailVerified: false,
            twoFactorEnabled: false,
        });

        // email verification
        const verifyToken = jwt.sign(
            {
                sub: newUser.id,
            },
            config.JWT_ACCESS_SECRET!,
            {
                expiresIn: '1d',
            }
        );
        const verifyUrl = `${getAppUrl}/auth/verify-email?token=${verifyToken}`;

        await sendEmail(
            newUser.email,
            'Verify your email',
            `
            <p>Please, verify your email through this link.</p>
            <p><a href="${verifyUrl}">${verifyUrl}</a></p>
            `
        );
        return res.status(StatusCodes.CREATED).json({
            success: true,
            message: 'User register successful.',
            user: {
                id: newUser.id,
                email: newUser.email,
                role: newUser.role,
            },
        });
    } catch (error) {
        console.log(error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Internal server error',
        });
    }
}

export async function verifyEmailHandler(req: Request, res: Response) {
    const token = req.query.token as string | undefined;
    if (!token) {
        return res.status(StatusCodes.NOT_FOUND).json({
            message: 'verification token is missing',
        });
    }
    try {
        const payload = jwt.verify(token, config.JWT_ACCESS_SECRET!) as {
            sub: string;
        };
        const user = await User.findById(payload.sub);
        if (!user) {
            return res.status(StatusCodes.NOT_FOUND).json({
                message: 'user not found',
            });
        }
        if (user.isEmailVerified) {
            return res.json({
                message: 'Email already verified',
            });
        }
        user.isEmailVerified = true;
        await user.save();
        return res.json({
            success: true,
            message: 'Email verified successfully',
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
}

export async function loginHandler(req: Request, res: Response) {
    try {
        const loginData = loginSchema.safeParse(req.body);
        if (!loginData.success) {
            return res.status(400).json({
                message: 'Invalid data',
                error: loginData.error.flatten(),
            });
        }
        const { email, password } = loginData.data;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({
                message: 'Invalid email or password',
            });
        }
        const passwordCompare = await comparePassword(password, user.passwordHash);
        if (!passwordCompare) {
            return res.status(400).json({
                message: 'Invalid email or password',
            });
        }

        if (!user.isEmailVerified) {
            return res.json(StatusCodes.BAD_REQUEST).json({
                message: 'Verify your email before logging  in!',
            });
        }
        const accessToken = await createAccessToken(user.id, user.role, user.tokenVersion);

        const refreshToken = await createRefreshToken(user.id, user.tokenVersion);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return res.status(StatusCodes.OK).json({
            message: 'Login successfully',
            accessToken,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
            },
        });
    } catch (error) {
        console.log('Error while login', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
}
