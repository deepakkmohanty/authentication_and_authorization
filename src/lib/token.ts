import jwt from 'jsonwebtoken';
import config from '../config';
export async function createAccessToken(
    userId: string,
    role: 'user' | 'admin',
    tokenVersion: number
) {
    const payload = { sub: userId, role, tokenVersion };

    return jwt.sign(payload, config.JWT_ACCESS_SECRET!, {
        expiresIn: '30m',
    });
}

export async function createRefreshToken(userId: string, tokenVersion: number) {
    const payload = { sub: userId, tokenVersion };

    return jwt.sign(payload, config.JWT_REFRESH_SECRET!, {
        expiresIn: '7d',
    });
}
