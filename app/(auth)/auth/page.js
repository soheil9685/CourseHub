"use client"
import OtpInputs from "@/components/OtpInputs/OtpInputs"
import { ArrowLeft, LoaderCircle } from "lucide-react"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function AuthPage() {

    // States
    const [phone, setPhone] = useState("")
    const [isCodeSent, setIsCodeSent] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [timer, setTimer] = useState(120)
    const [otp, setOtp] = useState(["", "", "", "", ""])
    const [isResendDisabled, setIsResendDisabled] = useState(true)

    // Send OTP function
    async function sendCodeHandler() {

        setIsLoading(true)

        try {
            // Send request
            const res = await fetch("/api/auth/sms/send", {
                method: "POST",
                body: JSON.stringify({ phone }),
                headers: {
                    "Content-Type": "application/json"
                }
            })

            const data = await res.json()

            if (data.success) {
                setIsCodeSent(true);
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error("خطای سرور")
            console.log(error)
        }

        setIsLoading(false)
    }

    // Phone validation for submit button
    function validPhone(phone) {
        if (/^09\d{9}$/.test(phone)) {
            return true
        }
        return false
    }

    // Previous button
    function backBtnHandler() {
        setTimer(120)
        setOtp(["", "", "", "", ""])
        setIsCodeSent(false)
        setPhone("")
    }

    // Check for inputs are filled
    const isOtpCompleted = otp.every(input => input !== "")

    // Timer
    useEffect(() => {
        let interval;
        if (isCodeSent && timer) {
            interval = setInterval(() => {
                setTimer(timer - 1)
            }, 1000)
        } else if (timer == 0) {
            setIsResendDisabled(false)
        }

        return () => clearInterval(interval)
    }, [isCodeSent, timer])

    // Resend OTP code
    async function resendOtpHandler() {
        try {
            // Send request
            const res = await fetch("/api/auth/sms/send", {
                method: "POST",
                body: JSON.stringify({ phone }),
                headers: {
                    "Content-Type": "application/json"
                }
            })

            const data = await res.json()

            if (data.success) {
                toast.success(data.message)
                setTimer(120)
                setIsResendDisabled(true)
                setOtp(["", "", "", "", ""])
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error("خطای سرور")
            console.log(error)
        }
    }

    // Verify OTP cpde
    async function verifyOtpHandler() {

        setIsLoading(true)

        const otpCode = otp.join("")
        console.log(otpCode)

        try {
            const res = await fetch("/api/auth/sms/verify", {
                method: "POST",
                body: JSON.stringify({
                    phone,
                    otpCode
                }),
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include"
            })

            const data = await res.json()

            if (data.success) {
                toast.success(data.message)
                // Redirect
                window.location.href = data.redirectTo
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error("خطای سرور")
        }

        setIsLoading(false)
    }

    return (
        <section className="h-screen flex justify-center items-center">
            <div className="flex flex-col gap-3 w-90 bg-[#DCE5D8] py-10 px-5 rounded-lg">
                {!isCodeSent && (
                    <>
                        <h2 className="text-center text-3xl font-bold mb-5">کورس هاب</h2>
                        <h3 className="text-xl">ورود | ثبت نام</h3>
                        <p className="text-sm text-[#73796F]">شماره موبایل خود را وارد کنید</p>
                        <input
                            className="py-3 px-5 rounded bg-[#405B48] text-[#F3F1E9] mb-5"
                            type="text"
                            placeholder="شماره موبایل"
                            onChange={(e) => setPhone(e.target.value)}
                            value={phone}
                        />
                        {isLoading ? (
                            <LoaderCircle className="m-auto" color="#405B48" />
                        ) : (
                            <button
                                className="py-3 px-5 flex justify-center rounded bg-[#405B48] text-[#F3F1E9] hover:bg-[#78917A] cursor-pointer duration-300 disabled:cursor-not-allowed disabled:bg-[#78917A]"
                                onClick={sendCodeHandler}
                                disabled={!validPhone(phone)}
                            >
                                ورود
                            </button>
                        )}
                    </>
                )}
                {isCodeSent && (
                    <>
                        <h2 className="text-center text-3xl font-bold mb-5">کورس هاب</h2>
                        <div onClick={backBtnHandler} className="flex justify-end cursor-pointer">
                            <ArrowLeft color="#000" />
                        </div>
                        <p className="text-sm text-[#73796F]">کد تایید برای شماره {phone} ارسال شد</p>
                        <h3 className="text-xl">کد تایید را وارد کنید</h3>
                        <OtpInputs otp={otp} setOtp={setOtp} />
                        {isLoading ? (
                            <LoaderCircle className="m-auto" color="#405B48" />
                        ) : (
                            <button
                                className="py-3 px-5 my-4 flex justify-center rounded bg-[#405B48] text-[#F3F1E9] hover:bg-[#78917A] cursor-pointer duration-300 disabled:cursor-not-allowed disabled:bg-[#78917A]"
                                onClick={verifyOtpHandler}
                                disabled={!isOtpCompleted}
                            >
                                تایید و ورود
                            </button>
                        )}
                        {
                            isResendDisabled ? (
                                <p className="text-sm text-[#73796F] text-center">ارسال مجدد کد تایید تا {timer} ثانیه دیگر</p>
                            ) : (
                                <p
                                    className="text-sm text-[#73796F] text-center cursor-pointer"
                                    onClick={resendOtpHandler}
                                >
                                    ارسال مجدد کد تایید
                                </p>
                            )
                        }

                    </>
                )}
            </div>
        </section>
    )
}