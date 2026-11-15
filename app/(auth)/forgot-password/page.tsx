
'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import logo from '../../assets/Logo/logo.png'

const Page = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    try {
      // TODO: your API call to send the verification code
      router.push(`/verify-otp?email=${encodeURIComponent(email)}`)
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
          Forgot Password
        </h1>
        <p className="mt-[10px] text-center text-[13px] leading-[18px] text-[#777]">
          Enter your email and we will send a verification code.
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

          <button
            type="submit"
            disabled={loading}
            className="mt-[14px] block h-8 w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[13px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
          >
            {loading ? 'Sending...' : 'Send Verification Code'}
          </button>

          <div className="mt-3 text-center">
            <Link href="/login" className="cursor-pointer text-[13px] font-bold leading-[18px] text-[#2b7fff]">
              Back to sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Page
// // app/(auth)/forgot-password/page.tsx
// 'use client'
// import React, { useState } from 'react'
// import Link from 'next/link'
// import Image from 'next/image'
// import { useRouter } from 'next/navigation'
// import logo from '../../assets/Logo/logo.png'

// const Page = () => {
//   const router = useRouter()
//   const [email, setEmail] = useState('')
//   const [loading, setLoading] = useState(false)

//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     setLoading(true)
//     try {
//       // TODO: your API call to send the verification code
//       console.log({ email })
//       router.push('/verify-otp')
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
//           Forgot Password
//         </h1>
//         <p className="mt-[10px] text-center text-[13px] leading-[18px] text-[#777]">
//           Enter your email and we will send a verification code.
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

//           {/* Send Verification Code */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="mt-[14px] block h-8 w-full cursor-pointer rounded-lg bg-[#2b7fff] text-[13px] font-bold text-white transition hover:bg-[#1f6fee] disabled:opacity-70"
//           >
//             {loading ? 'Sending...' : 'Send Verification Code'}
//           </button>

//           {/* Back to sign in */}
//           <div className="mt-3 text-center">
//             <Link
//               href="/login"
//               className="text-[13px] font-bold leading-[18px] text-[#2b7fff]"
//             >
//               Back to sign in
//             </Link>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Page