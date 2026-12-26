// app/(auth)/forgot-password/page.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Poppins } from 'next/font/google'
import logo from '../../assets/Logo/logo.png'
import bg from '../../assets/Logo/Admin dashboard background.png'
import { useForgotPasswordMutation } from '../../redux/fetures/auth/authApi'
import { getErrorMessage } from '../../lib/apiError'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const MailIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
    <rect x="2.5" y="5" width="19" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Page = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [forgotPassword, { isLoading: loading }] = useForgotPasswordMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    try {
      await forgotPassword({ email: email.trim() }).unwrap()
      router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`)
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
        <div className="rounded-[23px] bg-[#09090a] px-8 pb-[75px] pt-[39px]">
          {/* Logo */}
          <Link href="/" className="block">
            <Image
              src={logo}
              alt="MoveitZ X"
              priority
              className="mx-auto h-[68px] w-auto object-contain"
            />
          </Link>

          {/* Heading */}
          <h1 className="mt-[27px] text-center text-[14px] font-medium leading-[16px] text-white">
            Forgot Password?
          </h1>
          <p className="mt-2 text-center text-[11px] leading-4 text-[#8a8a8a]">
            Write your email to access your account.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <label htmlFor="email" className="mt-[21px] block text-[11px] font-normal leading-[14px] text-white">
              Email Address
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-[16px] top-1/2 -translate-y-1/2 text-[#c8956a]">
                {MailIcon}
              </span>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your Gmail"
                required
                className="block h-[42px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] pl-[38px] pr-4 text-[11px] text-white outline-none transition placeholder:text-[#6f6f75] focus:border-[#c8956a]/60"
              />
            </div>

            {error && (
              <p role="alert" className="mt-[12px] text-[11px] leading-4 text-[#e5675d]">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-[38px] block h-[42px] w-full cursor-pointer rounded-[8px] bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Sending...' : 'Send Code'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Page