import connectDB from "@/configs/connectDB"
import User from "@/models/User"
import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { cookies } from "next/headers"

export async function POST(req) {
    try {
        const { phone, otpCode } = await req.json()

        // OTP code & phone validation
        if (!phone || !otpCode) {
            return NextResponse.json(
                { success: false, message: "کد تایید و شماره تلفن الزامی می باشند" },
                { status: 400 }
            )
        }

        // Connect to DB
        await connectDB()

        // Find user
        const user = await User.findOne({ phone }).select("otp name role phone purchasedCourses")

        if (!user) {
            return NextResponse.json(
                { success: false, message: "کاربر یافت نشد" },
                { status: 404 }
            )
        }

        // Check otp code
        if (!otpCode || otpCode != user.otp.code) {
            return NextResponse.json(
                { success: false, message: "کد تایید اشتباه است" },
                { status: 401 }
            )
        }

        // Check expire time
        const currentTime = new Date().getTime();
        const isExpired = currentTime > user.otp.expiresAt

        if (isExpired) {
            user.opt = null;
            await user.save()

            return NextResponse.json(
                { success: false, message: "کد تایید منقضی شده است" },
                { status: 410 }
            )
        }

        // Access token & refresh token
        const accessPayload = {
            userId: user._id.toString(),
            phone: user.phone,
            role: user.role
        }

        const accessToken = jwt.sign(
            accessPayload,
            process.env.ACCESS_TOKEN_KEY,
            { expiresIn: "15m" }
        )

        const refreshToken = jwt.sign(
            accessPayload,
            process.env.REFRESH_TOKEN_KEY,
            { expiresIn: "7d" }
        )

        // Update user data
        user.refreshToken = refreshToken;
        user.otp = null;
        user.isVerified = true;
        user.lastLoginAt = new Date()

        await user.save()

        const cookieStore = await cookies()
        cookieStore.set("refreshToken", refreshToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60,
            path: "/"
        })

        cookieStore.set("accessToken", accessToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 15 * 60,
            path: "/"
        })

        return NextResponse.json(
            {
                success: true,
                message: "کد تایید درست است",
                redirectTo: user.role === "admin" ? "/admin/dashboard" : "/profile",
                user: {
                    id: user._id,
                    phone: user.phone,
                    name: user.name,
                    role: user.role,
                    purchasedCourses: user.purchasedCourses || []
                }
            },
            { status: 200 }
        )

    } catch (error) {
        console.log("ERROR -> ", error)
        return NextResponse.json(
            { success: false, message: "خطای سرور" },
            { status: 500 }
        )
    }
}