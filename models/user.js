import { model , models , Schema } from "mongoose";

const userSchema = new Schema({
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        default: null,
        lowercase: true,
        trim: true
    },
    name: {
        type: String,
        trim: true,
        default: "",
        maxLength: 50
    },
    role: {
        type: String,
        enum: ["admin" , "user"],
        default: "user"
    },
    otp: {
        code: {
            type: String
        },
        expiresAt : {
            type: Date
        }
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    purchasedCourses: [
        {
            type: Schema.Types.ObjectId,
            ref: "Courses",
            default: []
        },
    ],
    lastLoginAt: {
        type: Date
    },
    refreshToken: {
        type: String,
        required: true
    },
} , {timestamps: true})

export default models.User || model("User" , userSchema)