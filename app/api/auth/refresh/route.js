import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken"
import connectDB from "@/configs/connectDB";
import User from "@/models/User";

export async function POST() {
    const cookieStore = await cookies();

    try {

        const refreshToken = cookieStore.get("refreshToken").value

        // Check if token exists
        if (!refreshToken) {
            return NextResponse.json(
                { success: false, message: "Refresh token is not provided" },
                { status: 401 }
            )
        }

        // Verify token
        let payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY)
        if (!payload) {
            cookieStore.delete(refreshToken, { path: "/" })
            cookieStore.delete(accessToken, { path: "/" })
            return NextResponse.json(
                { success: false, message: "Invalid or expired token" },
                { status: 401 }
            )
        }

        // Connect to DB
        await connectDB();

        const user = await User.findById(payload.userId)
        if (!user) {
            cookieStore.delete(refreshToken, { path: "/" })
            cookieStore.delete(accessToken, { path: "/" })
            return NextResponse.json(
                { success: false, message: "user not found" },
                { status: 404 }
            )
        }

        // Generate new access token
        const newAccessToken = jwt.sign(
            {
                userId: user._id.toString(),
                phone: user.phone,
                role: user.role
            },
            process.env.ACCESS_TOKEN_KEY,
            { expiresIn: "15m" }
        )

        const response = NextResponse.json(
            {
                success: true,
                message: "accessToken refreshed successfully",
                user: {
                    userId: user._id.toString(),
                    phone: user.phone,
                    role: user.role,
                }
            }
        )

        response.cookies.set("accessToken", newAccessToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60,
            path: "/"
        })

        return response;
    } catch (error) {
        cookieStore.delete(refreshToken, { path: "/" })
        cookieStore.delete(accessToken, { path: "/" })
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        )
    }
}