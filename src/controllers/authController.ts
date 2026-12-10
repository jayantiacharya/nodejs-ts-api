import { Request, Response } from 'express';
import { IResponse } from './bookController';
import { IUser, User } from '../models/User';
import bcrypt from 'bcrypt';
import jwt, { Secret } from 'jsonwebtoken';

// Roles a client may choose at signup. "admin" is never allowed here.
const SIGNUP_ROLES = ["creator", "visitor"];

export const signup = async (req: Request, res: Response) => {

    const { name, email, phone, username, password, role } = req.body;

    try {
        if (!name || !email || !phone || !username || !password) {
            return res.status(400).json({ success: false, message: "All fields are required", data: null } as IResponse);
        }

        // Check both email and username (both are unique in the model)
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Email or username already in use", data: null } as IResponse);
        }

        const securePassword = await bcrypt.hash(password, 10);

        // Unknown or missing role (including "admin") becomes "visitor"
        const safeRole = SIGNUP_ROLES.includes(role) ? role : "visitor";

        const user = await User.create({ name, email, phone, username, password: securePassword, role: safeRole });

        // Return safe fields only, never the password hash
        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: { id: user._id, name: user.name, email: user.email, username: user.username, role: user.role },
        } as IResponse);

    } catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error", data: null } as IResponse);
    }
};

export const login = async (req: Request, res: Response) => {

    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required", data: null } as IResponse);
        }

        const user: IUser | null = await User.findOne({ email });

        // Same message for unknown email and wrong password
        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid email or password", data: null } as IResponse);
        }

        const comparePassword = await bcrypt.compare(password, user.password);

        if (!comparePassword) {
            return res.status(401).json({ success: false, message: "Invalid email or password", data: null } as IResponse);
        }

        const payload = {
            id: user._id,
            role: user.role
        };
        const token = jwt.sign(payload, process.env.JWT_SECRET as Secret, {
            expiresIn: '1h'
        });

        return res.status(200).cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 60 * 60 * 1000,   // 1 hour, same as expiresIn
        }).json({
            success: true,
            message: "Login successful",
            data: { id: user._id, email: user.email, role: user.role }
        } as IResponse);
    }
    catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error", data: null } as IResponse);
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        // Options must match the ones used when the cookie was set
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });
        return res.status(200).json({ success: true, message: "Logout successful", data: null } as IResponse);
    }
    catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error", data: null } as IResponse);
    }
};