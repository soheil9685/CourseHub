import connectDB from "@/configs/connectDB"
import { NextResponse } from "next/server"
import User from "@/models/User"

export async function POST(req) {
    try {
        const { phone } = await req.json()

        // Phone validation
        if (!phone) {
            return NextResponse.json(
                { success: false, message: "شماره تلفن الزامی می باشد" },
                { status: 400 }
            )
        }

        if (!/^09\d{9}$/.test(phone)) {
            return NextResponse.json(
                { success: false, message: "فرمت شماره تلفن اشتباه است" },
                { status: 400 }
            )
        }

        // Connect to DB
        await connectDB();

        // Prevent spam
        const user = await User.findOne({ phone })
        if (user && user.otp.expiresAt > new Date()) {
            return NextResponse.json(
                { success: false, message: "کد تایید ارسال شده است. لطفا منتظر بمانید" },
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
                { success: true, message: "کد تایید ارسال شد" },
                { status: 200 }
            )
        } else {
            return NextResponse.json(
                { success: false, message: "خطا در ارسال کد تایید" },
                { status: 500 }
            )
        }


    } catch (error) {
        console.log("ERROR -> ", error)
        return NextResponse.json(
            { success: false, message: "خطای سرور" },
            { status: 500 }
        )
    }
}