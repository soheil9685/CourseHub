import connectDB from "@/configs/connectDB"
import { NextResponse } from "next/server"
import User from "@/models/User"

export async function POST(req) {
    try {
        const { phone } = await req.json()

        console.log(phone)

        // Phone validation
        if (!phone) {
            return NextResponse.json(
                { success: false, message: "Phone number is required" },
                { status: 400 }
            )
        }

        if (!/^09\d{9}$/.test(phone)) {
            return NextResponse.json(
                { success: false, message: "Invalid phone number format" },
                { status: 400 }
            )
        }

        // Connect to DB
        await connectDB();

        // Prevent spam
        const user = await User.findOne({ phone })
        if (user && user.otp.expiresAt > new Date()) {
            return NextResponse.json(
                { success: false, message: "OTP code has sent. Please wait before requesting again." },
                { status: 429 }
            )
        }

        // Generate OTP
        const otpCode = Math.floor(Math.random() * 9000) + 10000;
        const expiresAt = new Date().getTime() + 120 * 1000

        // Send OTP
        const res = await fetch("https://api.iranpayamak.com/ws/v1/sms/pattern", {
            method: "POST",
            body: JSON.stringify({
                "code": process.env.IPPANEL_PATTERN,
                "attributes": {
                    "code": otpCode
                },
                "recipient": phone,
                "line_number": process.env.LINE_NUMBER,
                "number_format": "english"
            }),
            headers: {
                "Api-Key": process.env.IPPANEL_API_KEY,
                "Content-Type": "application/json"
            }
        })

        if (res.status === 200) {
            // Save OTP in DB
            if (user) {
                user.otp.code = otpCode;
                user.otp.expiresAt = new Date(expiresAt)
                await user.save()
            } else {
                await User.create({
                    phone,
                    otp: { code: otpCode, expiresAt: new Date(expiresAt) }
                })
            }

            return NextResponse.json(
                { success: true, message: "OTP code sent" },
                { status: 200 }
            )
        } else {
            return NextResponse.json(
                { success: false, message: "Faild to send OTP" },
                { status: 500 }
            )
        }


    } catch (error) {
        console.log("ERROR -> ", error)
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        )
    }
}