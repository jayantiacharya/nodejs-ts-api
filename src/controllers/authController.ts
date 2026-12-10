import { Request, Response } from 'express';
import { IResponse } from './bookController';
import { IUser, User } from '../models/User';
import bcrypt from 'bcrypt';
import jwt, { Secret } from 'jsonwebtoken';




export const signup = async (req: Request, res: Response) => {

   const {name,email,phone,username,password, role} = req.body

   try{

    if(!name || !email || !phone || !username || !password || !role) {
        return res.status(400).json({success: false, message: "All fields are required", data: null} as IResponse);
    }

    let user: IUser | null;

    user = await User.findOne({email: email});

    if(user){
        return res.status(400).json({success: false, message: "User already exists", data: null} as IResponse);
    }

    const securePassword = await bcrypt.hash(password, 10);
    if(!securePassword){
        return res.status(500).json({success: false, message: "Error while hashing password", data: null} as IResponse);
    }

    user = await User.create({name,email,phone,username, password: securePassword, role});
    return res.status(201).json({success: true, message: "User created successfully", data: user} as IResponse);

    


   }catch (error: any){

    return res.status(500).json({success: false, message: error.message, data: null} as IResponse);
   }

 }

 export const login = async (req: Request, res: Response) => {

    const{email, password} = req.body

    try{

        if(!email || !password){
            return res.status(400).json({success: false, message: "Email and password are required", data: null} as IResponse);
        }

       
        let user:IUser | null;

        user = await User.findOne({email});

        if(!user){
            return res.status(404).json({success: false, message: "User not found", data: null} as IResponse);
        }

        let comparePassword = await bcrypt.compare(password, user.password);

        if(!comparePassword){
            return res.status(401).json({success: false, message: "Invalid email or password", data: null} as IResponse);
        }

        const payload = {
            id: user._id,
            role: user.role
        }
        const token = jwt.sign(payload, process.env.JWT_SECRET as Secret,{
            expiresIn: '1h'
        });



        return res.status(200).cookie("token", token, {httpOnly: true,secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 1000,   // 1 hour, same as expiresIn
        }).json({ success: true, message: "Login successful", data: { id: user._id, email: user.email, role: user.role } } as IResponse);
    }
    catch (error: any){
        return res.status(500).json({success: false, message: error.message, data: null} as IResponse);
    }


 }

 export const logout = async (req: Request, res: Response) => {
    try{
        res.clearCookie("token");   
        return res.status(200).json({ success: true, message: "Logout successful", data: null } as IResponse);
    }

    catch (error: any){
        return res.status(500).json({success: false, message: error.message, data: null} as IResponse);
    }   

 }