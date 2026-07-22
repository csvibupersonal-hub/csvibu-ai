"use client"

import { useEffect, useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import toast from "react-hot-toast"
import { Mail, Loader2, Bot, ArrowRight, User } from "lucide-react"
import { auth } from "@/lib/firebase"
import {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let storedEmail = window.localStorage.getItem("emailForSignIn")
      if (!storedEmail) {
        storedEmail = window.prompt("Enter your email again for confirmation:")
      }
      if (storedEmail) {
        setLoading(true)
        signInWithEmailLink(auth, storedEmail, window.location.href)
          .then(async () => {
            window.localStorage.removeItem("emailForSignIn")
            await fetch("/api/auth/firebase-callback", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: storedEmail }),
            })
            await signIn("firebase", { email: storedEmail, redirect: false })
            window.location.href = "/select-persona"
          })
          .catch(() => {
            toast.error("Link expired or invalid. Request a new one.")
            setLoading(false)
          })
      }
    }
  }, [router])

  const sendMagicLink = async () => {
    if (!email.includes("@")) { toast.error("Enter a valid email"); return }
    setLoading(true)
    try {
      const actionCodeSettings = {
        url: window.location.origin + "/login",
        handleCodeInApp: true,
      }
      await sendSignInLinkToEmail(auth, email, actionCodeSettings)
      window.localStorage.setItem("emailForSignIn", email)
      setSent(true)
      toast.success("Magic link sent! Check your inbox.")
    } catch (e: any) {
      toast.error(e.message || "Failed to send link")
    }
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-10 w-full max-w-md"
    >
      <div className="glass-strong rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-500/20 mb-3"
          >
            <Bot className="w-7 h-7 text-violet-400" />
          </motion.div>
          <h1 className="text-2xl font-bold text-gradient">Csvibu-AI</h1>
          <p className="text-sm text-gray-400">Powered by NVIDIA Cloud Infrastructure</p>
        </div>

        <div className="space-y-4">
          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-3 py-4"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-emerald-400" />
              </div>
              <p className="text-white font-medium">Check your email</p>
              <p className="text-sm text-gray-400">
                A magic link was sent to <span className="text-white">{email}</span>
              </p>
              <button
                onClick={() => { setSent(false); setLoading(false) }}
                className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
              >
                Use a different email
              </button>
            </motion.div>
          ) : (
            <>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMagicLink()}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl 
                            text-white placeholder:text-gray-500 focus:outline-none focus:border-violet-500/50 
                            focus:ring-2 focus:ring-violet-500/20 transition-all"
                />
              </div>
              <button
                onClick={sendMagicLink}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 
                          text-white font-medium flex items-center justify-center gap-2
                          hover:from-violet-500 hover:to-indigo-500 transition-all duration-200
                          disabled:opacity-50 shadow-lg shadow-violet-500/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Magic Link <ArrowRight className="w-4 h-4" /></>}
              </button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
                <div className="relative flex justify-center"><span className="px-3 text-xs text-gray-500 bg-[#12121a]">or</span></div>
              </div>
              <button
                onClick={() => { window.localStorage.setItem("csvibu-guest", "true"); window.location.href = "/chat" }}
                className="w-full py-3 rounded-xl border border-white/10 text-gray-300 font-medium 
                          flex items-center justify-center gap-2 hover:bg-white/5 transition-all"
              >
                <User className="w-4 h-4" />
                Continue without login
              </button>
            </>
          )}
        </div>

        <div className="text-center text-xs text-gray-500 space-y-1 pt-4 border-t border-white/5">
          <p>
            By continuing, you agree to our{" "}
            <a href="/terms" className="text-violet-400 hover:text-violet-300">Terms & Conditions</a>{" "}
            and{" "}
            <a href="/eula" className="text-violet-400 hover:text-violet-300">EULA</a>
          </p>
          <p className="text-gray-600">Hosted on NVIDIA Cloud Infrastructure</p>
        </div>
      </div>
    </motion.div>
  )
}
