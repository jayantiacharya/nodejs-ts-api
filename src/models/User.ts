import mongoose, {model, Schema} from 'mongoose'

interface IUser {
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  booksAdded: string[];
  role: string;
  _id?: string;
}

const userSchema = new Schema<IUser>({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    phone: { type: String, required: true , trim: true},
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true},
    role: { type: String, enum: ['creator', 'visitor','admin'] },
    booksAdded: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book'
    }]
})


const User = model<IUser>('User', userSchema)
export {User, IUser}
