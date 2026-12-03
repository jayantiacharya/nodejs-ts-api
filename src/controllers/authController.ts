import { Request, Response } from 'express';
import { IResponse } from './bookController';
import { IUser, User } from '../models/User';
import bcrypt from 'bcrypt';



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

    const{email,username, password} = req.body

    try{

        if(!email && !username || !password){
            return res.status(400).json({success: false, message: "Email or username and password are required", data: null} as IResponse);
        }

        return res.status(200).json({success: true, message: "Login successful", data: {email,username,password}} as IResponse);
    }
    catch (error: any){
        return res.status(500).json({success: false, message: error.message, data: null} as IResponse);
    }


 }

 