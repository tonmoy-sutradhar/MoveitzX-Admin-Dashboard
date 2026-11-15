'use client'
import React, { Suspense, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import OTPInput from 'react-otp-input'
import logo from '../../assets/Logo/logo.png'

const VerifyOtpForm = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || 'admin@valettrash.com'

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (otp.length !== 6) return
    setLoading(true)
    try {
      // TODO: your API call to verify the code
      router.push('/update-password')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      // TODO: your API call to resend the code
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 font-sans">
      <div className="w-full max-w-[500px] rounded-[24px] border border-[#e2e2e2] bg-white px-8 pt-8 pb-[30px]">
        <Link href="/" className="block">
          <Image src={logo} alt="Junk Removal" priority className="mx-auto h-[38px] w-auto object-contain" />
        </Link>

        <h1 className="mt-3 text-center text-[22px] font-bold leading-[26px] text-[#1a1a1a]">
          Check Your Email
        </h1>
        <p className="mt-[10px] text-center text-[13px] leading-[18px] text-[#777]">
          Enter the 6-digit code sent to {email}
        </p>

        <form onSubmit={handleSubmit} className="mt-[11px]">
          <OTPInput
            value={otp}
            onChange={setOtp}
            numInputs={6}
            inputType="tel"
            shouldAutoFocus
            containerStyle={{ justifyContent: 'center', gap: '12px' }}
            renderInput={(props) => (
              <input
                {...props}
                style={{}}
                aria-label="Verification code digit"
                className="h-[49px] w-[46px] rounded-[10px] border border-[#cfcfcf] bg-white text-center text-[18px] font-semibold text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
              />
            )}
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-[15px] block h-8 w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[13px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>

          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="cursor-pointer text-[13px] font-bold leading-[18px] text-[#2b7fff] disabled:opacity-70"
            >
              {resending ? 'Sending...' : "Didn't get it? Resend code"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const Page = () => (
  <Suspense fallback={null}>
    <VerifyOtpForm />
  </Suspense>
)

export default Page
// // app/(auth)/verify-otp/page.tsx
// 'use client'
// import React, { useState } from 'react'
// import Link from 'next/link'
// import Image from 'next/image'
// import { useRouter, useSearchParams } from 'next/navigation'
// import OTPInput from 'react-otp-input'
// import logo from '../../assets/Logo/logo.png'

// const Page = () => {
//   const router = useRouter()
//   const searchParams = useSearchParams()
//   const email = searchParams.get('email') || 'admin@valettrash.com'

//   const [otp, setOtp] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [resending, setResending] = useState(false)

//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     if (otp.length !== 6) return
//     setLoading(true)
//     try {
//       // TODO: your API call to verify the code
//       console.log({ email, otp })
//       router.push('/update-password')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleResend = async () => {
//     setResending(true)
//     try {
//       // TODO: your API call to resend the code
//       console.log('resend', email)
//     } finally {
//       setResending(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 font-sans">
//       <div className="w-full max-w-[369px] rounded-[24px] border border-[#e2e2e2] bg-white px-7 pt-[26px] pb-[30px]">
//         {/* Logo */}
//         <Link href="/" className="block">
//           <Image
//             src={logo}
//             alt="Junk Removal"
//             priority
//             className="mx-auto h-[34px] w-auto object-contain"
//           />
//         </Link>

//         {/* Heading */}
//         <h1 className="mt-3 text-center text-[20px] font-bold leading-[24px] text-[#1a1a1a]">
//           Check Your Email
//         </h1>
//         <p className="mt-[9px] text-center text-[12px] leading-[16px] text-[#777]">
//           Enter the 6-digit code sent to {email}
//         </p>

//         <form onSubmit={handleSubmit} className="mt-[10px]">
//           {/* OTP boxes */}
//           <OTPInput
//             value={otp}
//             onChange={setOtp}
//             numInputs={6}
//             inputType="tel"
//             shouldAutoFocus
//             containerStyle={{ justifyContent: 'center', gap: '8px' }}
//             renderInput={(props) => (
//               <input
//                 {...props}
//                 style={{}}
//                 aria-label="Verification code digit"
//                 className="h-[49px] w-[42px] rounded-[10px] border border-[#cfcfcf] bg-white text-center text-[18px] font-semibold text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
//               />
//             )}
//           />

//           {/* Verify Code */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="mt-[12px] block h-[29px] w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[12px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
//           >
//             {loading ? 'Verifying...' : 'Verify Code'}
//           </button>

//           {/* Resend */}
//           <div className="mt-[12px] text-center">
//             <button
//               type="button"
//               onClick={handleResend}
//               disabled={resending}
//               className="cursor-pointer text-[12px] font-bold leading-[16px] text-[#2b7fff] disabled:opacity-70"
//             >
//               {resending ? 'Sending...' : "Didn't get it? Resend code"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Page