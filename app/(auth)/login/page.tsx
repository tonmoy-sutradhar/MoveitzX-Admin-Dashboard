'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import logo from '../../assets/Logo/logo.png'

const I = {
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
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const togglePassword = () => setShowPassword((prev) => !prev)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    try {
      // TODO: your existing login logic here
      console.log({ email, password })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 font-sans">
      <div className="w-full max-w-[500px] rounded-[24px] border border-[#e2e2e2] bg-white px-8 pt-8 pb-[30px]">
        <Link href="/" className="block">
          <Image src={logo} alt="Junk Removal" priority className="mx-auto h-[38px] w-auto object-contain" />
        </Link>

        <h1 className="mt-3 text-center text-[22px] font-bold leading-[26px] text-[#1a1a1a]">
          Admin Sign In
        </h1>
        <p className="mt-[10px] text-center text-[13px] leading-[18px] text-[#777]">
          Enter your admin credentials to continue.
        </p>

        <form onSubmit={handleSubmit} className="mt-[11px]">
          <label htmlFor="email" className="block text-[11px] font-bold leading-[14px] text-[#666]">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-[5px] block h-9 w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
          />

          <label htmlFor="password" className="mt-[13px] block text-[11px] font-bold leading-[14px] text-[#666]">
            Password
          </label>
          <div className="relative mt-[5px]">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block h-9 w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 pr-10 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
            />
            <button
              type="button"
              onClick={togglePassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-700"
            >
              {showPassword ? I.eye : I.eyeOff}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-[15px] block h-8 w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[13px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="mt-3 text-center">
            <Link href="/forgot-password" className="cursor-pointer text-[13px] font-bold leading-[18px] text-[#2b7fff]">
              Forgot password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Page
// // app/(auth)/login/page.tsx
// 'use client'
// import React, { useState } from 'react'
// import Link from 'next/link'
// import Image from 'next/image'
// import logo from '../../assets/Logo/logo.png'

// const Page = () => {
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
//   const [loading, setLoading] = useState(false)

//   const togglePassword = () => setShowPassword((prev) => !prev)

//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     setLoading(true)
//     try {
//       // TODO: your existing login logic here
//       console.log({ email, password })
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 font-sans">
//       <div className="w-full max-w-[402px] rounded-[24px] border border-[#e2e2e2] bg-white px-8 pt-8 pb-[30px]">
//         {/* Logo */}
//         <Link href="/" className="block">
//           <Image
//             src={logo}
//             alt="Junk Removal"
//             priority
//             className="mx-auto h-[38px] w-auto object-contain"
//           />
//         </Link>

//         {/* Heading */}
//         <h1 className="mt-3 text-center text-[22px] font-bold leading-[26px] text-[#1a1a1a]">
//           Admin Sign In
//         </h1>
//         <p className="mt-[10px] text-center text-[13px] leading-[18px] text-[#777]">
//           Enter your admin credentials to continue.
//         </p>

//         <form onSubmit={handleSubmit} className="mt-[11px]">
//           {/* Email */}
//           <label
//             htmlFor="email"
//             className="block text-[11px] font-bold leading-[14px] text-[#666]"
//           >
//             Email
//           </label>
//           <input
//             id="email"
//             name="email"
//             type="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//             className="mt-[5px] block h-9 w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
//           />

//           {/* Password */}
//           <label
//             htmlFor="password"
//             className="mt-[13px] block text-[11px] font-bold leading-[14px] text-[#666]"
//           >
//             Password
//           </label>
//           <div className="relative mt-[5px]">
//             <input
//               id="password"
//               name="password"
//               type={showPassword ? 'text' : 'password'}
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//               className="block h-9 w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 pr-10 text-[13px] text-[#1a1a1a] outline-none transition focus:border-[#2b7fff] focus:ring-2 focus:ring-[#2b7fff]/20"
//             />
//             {/* Remove this button if you don't want the toggle (not in the design) */}
//             <button
//               type="button"
//               onClick={togglePassword}
//               aria-label={showPassword ? 'Hide password' : 'Show password'}
//               className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[13px] leading-none text-[#999]"
//             >
//               {showPassword ? '👁️' : '🙈'}
//             </button>
//           </div>

//           {/* Sign In */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="mt-[15px] block h-8 w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[13px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
//           >
//             {loading ? 'Signing in...' : 'Sign In'}
//           </button>

//           {/* Forgot password */}
//           <div className="mt-3 text-center">
//             <Link
//               href="/forgot-password"
//               className="text-[13px] font-bold leading-[18px] text-[#2b7fff]"
//             >
//               Forgot password?
//             </Link>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Page