import { Schema, model } from 'mongoose';
import { undefined } from 'zod';

const userSchema = new Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    twoFactorEnabled: {
        type: Boolean,
        default: false,
    },
    twoFactorSecret: {
        type: String,
        default: undefined,
    },
    tokenVersion: {
        type: Number,
        default: 0,
    },
    resetPasswordToken: {
        type: String,
        default: undefined,
    },
    resetPasswordExpires: {
        type: Date,
        default: Date.now(),
    },
},{
    timestamps:true
});

const User = model('User', userSchema);
export default User;
