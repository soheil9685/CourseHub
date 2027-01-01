import { useEffect, useRef } from "react"

export default function OtpInputs({ otp, setOtp }) {

    const inputRefs = useRef([])

    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus()
        }
    }, [])

    function inputChangeHandler(e, index) {
        if (e.target.value.length == 1) {
            const updatedOtp = [...otp]
            updatedOtp[index] = e.target.value
            setOtp(updatedOtp)

            if (index < 4) {
                inputRefs.current[index + 1].focus()
            }
        }
    }

    function deleteHandler(e, index) {
        if (e.key == "Backspace") {
            if (otp[index] == "" && index > 0) {
                const updatedOtp = [...otp]
                updatedOtp[index - 1] = ""
                setOtp(updatedOtp)
                
                inputRefs.current[index - 1].focus()
            } else {
                const updatedOtp = [...otp]
                updatedOtp[index] = ""
                setOtp(updatedOtp)
            }
        }
    }

    return (
        <div className="flex flex-row-reverse gap-4 justify-center">
            <input
                className="bg-[#405B48] w-12 p-3 rounded-lg text-center text-[#F3F1E9] focus:global-shadow"
                type="text"
                inputMode="numeric"
                maxLength={1}
                ref={(el) => inputRefs.current[0] = el}
                onChange={(e) => inputChangeHandler(e, 0)}
                onKeyDown={(e) => deleteHandler(e, 0)}
                value={otp[0]}
            />
            <input
                className="bg-[#405B48] w-12 p-3 rounded-lg text-center text-[#F3F1E9]"
                type="text"
                inputMode="numeric"
                maxLength={1}
                ref={(el) => inputRefs.current[1] = el}
                onChange={(e) => inputChangeHandler(e, 1)}
                onKeyDown={(e) => deleteHandler(e, 1)}
                value={otp[1]}
            />
            <input
                className="bg-[#405B48] w-12 p-3 rounded-lg text-center text-[#F3F1E9]"
                type="text"
                inputMode="numeric"
                maxLength={1}
                ref={(el) => inputRefs.current[2] = el}
                onChange={(e) => inputChangeHandler(e, 2)}
                onKeyDown={(e) => deleteHandler(e, 2)}
                value={otp[2]}
            />
            <input
                className="bg-[#405B48] w-12 p-3 rounded-lg text-center text-[#F3F1E9]"
                type="text"
                inputMode="numeric"
                maxLength={1}
                ref={(el) => inputRefs.current[3] = el}
                onChange={(e) => inputChangeHandler(e, 3)}
                onKeyDown={(e) => deleteHandler(e, 3)}
                value={otp[3]}
            />
            <input
                className="bg-[#405B48] w-12 p-3 rounded-lg text-center text-[#F3F1E9]"
                type="text"
                inputMode="numeric"
                maxLength={1}
                ref={(el) => inputRefs.current[4] = el}
                onChange={(e) => inputChangeHandler(e, 4)}
                onKeyDown={(e) => deleteHandler(e, 4)}
                value={otp[4]}
            />
        </div>
    )
}