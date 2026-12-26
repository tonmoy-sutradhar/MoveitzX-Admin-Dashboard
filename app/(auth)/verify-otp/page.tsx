// app/(auth)/verify-otp/page.tsx
'use client'

import React, { Suspense, useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import OTPInput from 'react-otp-input'
import { Poppins } from 'next/font/google'
import bg from '../../assets/Logo/Admin dashboard background.png'
import { useVerifyResetCodeMutation } from '../../redux/fetures/auth/authApi'
import { getErrorMessage } from '../../lib/apiError'
import { saveResetToken } from '../../lib/authStorage'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const OTP_LENGTH = 6 // the API sends a 6 digit code

const VerifyOtpForm = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''

  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [verifyResetCode, { isLoading: loading }] = useVerifyResetCodeMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email) {
      setError('Please go back to Forgot Password and enter your email.')
      return
    }
    if (otp.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH} digit code.`)
      return
    }
    setError('')
    try {
      const { resetToken } = await verifyResetCode({ email, code: otp }).unwrap()
      saveResetToken(resetToken)
      router.push('/update-password')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div
      className={`${poppins.className} relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4`}
    >
      {/* Background */}
      <Image src={bg} alt="" fill priority placeholder="blur" className="object-cover" />
      <div className="absolute inset-0 bg-black/40" />

      {/* Card (1px copper gradient border via wrapper) */}
      <div className="relative w-full max-w-[494px] rounded-[24px] bg-gradient-to-br from-[#c8956a] via-[#c8956a]/10 to-[#c8956a]/70 p-px">
        <div className="rounded-[23px] bg-[#09090a] px-[45px] pb-[39px] pt-[61px]">
          {/* Heading */}
          <h1 className="text-center text-[14px] font-medium leading-[16px] text-white">
            Verify your email
          </h1>
          <p className="mx-auto mt-[18px] max-w-[360px] text-center text-[13px] leading-[21px] text-[#8a8a8a]">
            We’ve sent an mail with an activation code to your Email
            <span className="ml-1.5 text-[#c8956a]">{email}</span>
          </p>

          <form onSubmit={handleSubmit}>
            {/* OTP boxes */}
            <div className="mt-[27px]">
              <OTPInput
                value={otp}
                onChange={setOtp}
                numInputs={OTP_LENGTH}
                inputType="tel"
                shouldAutoFocus
                containerStyle={{ width: '100%', justifyContent: 'space-between' }}
                renderInput={(props) => (
                  <input
                    {...props}
                    style={{}}
                    aria-label="Verification code digit"
                    className="h-[66px] w-[14%] rounded-[12px] border border-transparent bg-[#1f1f23] text-center text-[16px] font-normal text-[#9a9a9f] caret-[#c8956a] outline-none transition focus:border-[#c8956a]/60"
                  />
                )}
              />
            </div>

            {error && (
              <p role="alert" className="mt-[12px] text-center text-[11px] leading-4 text-[#e5675d]">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-[27px] block h-[42px] w-full cursor-pointer rounded-[8px] bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        </div>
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