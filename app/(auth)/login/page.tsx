// src/app/(auth)/login/page.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Poppins } from 'next/font/google'
import logo from '../../assets/Logo/logo.png'
import bg from '../../assets/Logo/Admin dashboard background.png'
import { apiSlice } from '../../redux/api/apiSlice'
import { useLoginMutation } from '../../redux/fetures/auth/authApi'
import { useDispatch } from 'react-redux'
import { clearTokens, saveTokens } from '../../lib/authStorage'
import { getErrorMessage } from '../../lib/apiError'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const Icon = {
  mail: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="2.5" y="5" width="19" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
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

const Page = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const [login, { isLoading: loading }] = useLoginMutation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    clearTokens() // a leftover token must not be sent with the login request
    try {
      const { user, tokens } = await login({ email: email.trim(), password }).unwrap()
      if (user.role !== 'admin') {
        setError('This account does not have admin access.')
        return
      }
      dispatch(apiSlice.util.resetApiState()) // drop data cached for a previous admin
      saveTokens(tokens)
      router.replace('/admin/dashboard')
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
        <div className="rounded-[23px] bg-[#09090a] px-8 pb-[30px] pt-[50px]">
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
          <h1 className="mt-[26px] text-center text-[14px] font-medium leading-[16px] text-white">
            Welcome back to MoveitZ X
          </h1>
          <p className="mt-2 text-center text-[11px] leading-4 text-[#8a8a8a]">
            Please enter your email and password to continue.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <label htmlFor="email" className="mt-[22px] block text-[11px] font-normal leading-[14px] text-white">
              Email Address
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-[16px] top-1/2 -translate-y-1/2 text-[#c8956a]">
                {Icon.mail}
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

            {/* Password */}
            <label htmlFor="password" className="mt-[14px] block text-[11px] font-normal leading-[14px] text-white">
              Password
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
                placeholder="••••••••"
                required
                className="block h-[42px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] pl-[38px] pr-11 text-[11px] text-white outline-none transition placeholder:tracking-[3px] placeholder:text-[#55555b] focus:border-[#c8956a]/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-[18px] top-1/2 -translate-y-1/2 cursor-pointer text-[#6f6f75] transition hover:text-[#a0a0a6]"
              >
                {showPassword ? Icon.eye : Icon.eyeOff}
              </button>
            </div>

            {/* Forgot password */}
            <div className="mt-[15px] text-right">
              <Link href="/forgot-password" className="text-[11px] leading-4 text-[#d9d9d9]">
                Forgot <span className="text-[#c8956a]">Password?</span>
              </Link>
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
              className="mt-[24px] block h-[42px] w-full cursor-pointer rounded-[8px] bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Page