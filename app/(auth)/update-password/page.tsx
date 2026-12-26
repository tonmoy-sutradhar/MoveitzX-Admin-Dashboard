// app/(auth)/update-password/page.tsx
'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Poppins } from 'next/font/google'
import bg from '../../assets/Logo/Admin dashboard background.png'
import { useResetPasswordMutation } from '../../redux/fetures/auth/authApi'
import { getErrorMessage } from '../../lib/apiError'
import { clearResetToken, getResetToken } from '../../lib/authStorage'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const Icon = {
  lock: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="4.5" y="10" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  eye: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  eyeOff: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M6.6 6.7C4 8.3 2 12 2 12s4 7 11 7c1.9 0 3.6-.5 5-1.2M17.4 17.4C19.9 15.8 22 12 22 12s-1.8-3.2-4.9-5.2M9.5 4.4C10.3 4.1 11.1 4 12 4c7 0 11 7 11 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
}

const inputClass =
  'block h-[42px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] pl-[38px] pr-11 text-[11px] text-white outline-none transition placeholder:text-[#55555b] placeholder:tracking-[6.5px] focus:border-[#c8956a]/60'

const Page = () => {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [resetPassword, { isLoading: loading }] = useResetPasswordMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError('Password must contain at least 1 letter and 1 number.')
      return
    }
    const resetToken = getResetToken()
    if (!resetToken) {
      setError('Your reset session has expired. Please request a new code.')
      return
    }
    setError('')
    try {
      await resetPassword({ resetToken, password, confirmPassword }).unwrap()
      clearResetToken()
      router.replace('/login')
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
        <div className="rounded-[23px] bg-[#09090a] px-8 pb-[35px] pt-[49px]">
          {/* Heading */}
          <h1 className="text-center text-[16px] font-medium leading-5 text-white">
            Create new Password
          </h1>
          <p className="mt-[17px] text-center text-[13px] leading-5 text-[#8a8a8a]">
            Set a secure password to access your account.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Create password */}
            <label htmlFor="password" className="mt-[23px] block text-[11px] font-normal leading-[14px] text-white">
              Create Password
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-[16px] top-1/2 -translate-y-1/2 text-[#c8956a]">
                {Icon.lock}
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                required
                minLength={8}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-[14px] top-1/2 -translate-y-1/2 cursor-pointer text-[#6f6f75] transition hover:text-[#a0a0a6]"
              >
                {showPassword ? Icon.eye : Icon.eyeOff}
              </button>
            </div>

            {/* Confirm password (label is offset 3px in the design) */}
            <label
              htmlFor="confirm-password"
              className="mt-[13px] block pl-[3px] text-[11px] font-normal leading-[14px] text-white"
            >
              Confirm Password
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-[16px] top-1/2 -translate-y-1/2 text-[#c8956a]">
                {Icon.lock}
              </span>
              <input
                id="confirm-password"
                name="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="********"
                required
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                className="absolute right-[14px] top-1/2 -translate-y-1/2 cursor-pointer text-[#6f6f75] transition hover:text-[#a0a0a6]"
              >
                {showConfirmPassword ? Icon.eye : Icon.eyeOff}
              </button>

              {/* Error sits in the gap above the button so the layout never shifts */}
              {error && (
                <p className="absolute left-0 top-full mt-[7px] text-[11px] leading-4 text-[#e5675d]">
                  {error}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-[38px] block h-[42px] w-full cursor-pointer rounded-[8px] bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Updating...' : 'Update'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Page