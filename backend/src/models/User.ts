import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string; // Kept as optional to match schema usage
  createdAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Better practice: don't include password in queries by default
    },
  },
  { timestamps: true }
);

// Hash password before saving
// CHANGED: Fixed variable name to UserSchema
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  // FIX for TS2322 & TS2769:
  // Use a local variable to satisfy TypeScript that the value is definitely a string
  const password = this.password; 
  
  if (!password) {
    return next(new Error('Password is required'));
  }

  const looksHashed =
    password.startsWith('$2a$') ||
    password.startsWith('$2b$') ||
    password.startsWith('$2y$');

  if (looksHashed) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    // Explicitly casting or ensuring it's a string
    this.password = await bcrypt.hash(password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  // Ensure this.password exists before comparing
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

// Never return password in JSON responses
UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

export default mongoose.model<IUser>('User', UserSchema);