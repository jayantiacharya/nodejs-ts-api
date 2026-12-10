import { Request, Response } from 'express';
import { Book } from '../models/Book';
import { ROLES } from '../utils/roles';

export interface IResponse {
    success: boolean;
    message: string;
    data?: any;
}

export const getBooks = async (req: Request, res: Response) => {
    try {
        const books = await Book.find();
        return res.status(200).json({ success: true, message: "Books found", data: books } as IResponse);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error" } as IResponse);
    }
};

export const addBook = async (req: Request, res: Response) => {

    if (![ROLES.creator, ROLES.admin].includes(req.role as string)) {
        return res.status(403).json({ success: false, message: "Forbidden" } as IResponse);
    }

    const { name, author, publishYear, description } = req.body;

    try {
        const book = await Book.create({ author, description, name, publishYear });
        return res.status(201).json({ success: true, message: "Book added successfully", data: book } as IResponse);
    } catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error adding book" } as IResponse);
    }
};

export const updateBook = async (req: Request, res: Response) => {

    if (![ROLES.admin].includes(req.role as string)) {
        return res.status(403).json({ success: false, message: "Forbidden" } as IResponse);
    }

    const { id } = req.params;
    const { name, author, publishYear, description } = req.body;

    try {
        const book = await Book.findByIdAndUpdate(
            id,
            { name, author, publishYear, description },
            { new: true, runValidators: true }
        );
        if (!book) {
            return res.status(404).json({ success: false, message: "Book not found" } as IResponse);
        }
        return res.status(200).json({ success: true, message: "Book updated successfully", data: book } as IResponse);
    } catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error updating book" } as IResponse);
    }
};

export const deleteBook = async (req: Request, res: Response) => {

    if (![ROLES.creator, ROLES.admin].includes(req.role as string)) {
        return res.status(403).json({ success: false, message: "Forbidden" } as IResponse);
    }

    const { id } = req.params;

    try {
        const book = await Book.findByIdAndDelete(id);
        if (!book) {
            return res.status(404).json({ success: false, message: "Book not found" } as IResponse);
        }
        return res.status(200).json({ success: true, message: "Book deleted successfully", data: book } as IResponse);
    } catch (error: any) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error deleting book" } as IResponse);
    }
};