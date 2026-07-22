"use client"

import { motion } from "framer-motion"
import { Shield } from "lucide-react"
import Link from "next/link"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full glass-strong rounded-3xl p-8 space-y-6"
      >
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-violet-400" />
          <h1 className="text-2xl font-bold text-gradient">Terms & Conditions</h1>
        </div>

        <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
          <p>Last updated: July 2026</p>

          <h2 className="text-lg font-semibold text-white mt-6">1. Acceptance of Terms</h2>
          <p>By accessing Csvibu-AI ("the Service"), you agree to these Terms & Conditions. If you disagree, do not use the Service.</p>

          <h2 className="text-lg font-semibold text-white mt-6">2. Service Description</h2>
          <p>Csvibu-AI is an AI-powered conversational platform that provides real-time, web-search-enhanced responses. The Service is hosted on NVIDIA Cloud Infrastructure, ensuring high-performance GPU-accelerated inference and enterprise-grade reliability.</p>

          <h2 className="text-lg font-semibold text-white mt-6">3. NVIDIA Cloud Hosting</h2>
          <p>All AI inference and data processing for Csvibu-AI is powered by NVIDIA Cloud Infrastructure. This includes but is not limited to: NVIDIA NIM microservices for LLM inference, GPU-accelerated compute nodes, and enterprise-grade security protocols. We leverage NVIDIA's global cloud network to deliver low-latency, high-throughput AI responses.</p>

          <h2 className="text-lg font-semibold text-white mt-6">4. User Responsibilities</h2>
          <p>You agree not to misuse the Service for any illegal activities, harassment, or attempting to bypass safety measures. You are responsible for maintaining the confidentiality of your account.</p>

          <h2 className="text-lg font-semibold text-white mt-6">5. Data Processing</h2>
          <p>Conversations are processed via NVIDIA Cloud GPU instances and stored securely. We do not sell your data. Chat history is stored to provide continuity of service.</p>

          <h2 className="text-lg font-semibold text-white mt-6">6. Limitation of Liability</h2>
          <p>The Service is provided "as is." AI responses may contain errors or inaccuracies. We are not liable for decisions made based on AI-generated content.</p>

          <h2 className="text-lg font-semibold text-white mt-6">7. Changes</h2>
          <p>We reserve the right to modify these terms at any time. Users will be notified of material changes.</p>
        </div>

        <div className="flex justify-between pt-4 border-t border-white/10">
          <Link href="/login" className="text-sm text-violet-400 hover:text-violet-300">Back to Login</Link>
          <Link href="/eula" className="text-sm text-violet-400 hover:text-violet-300">View EULA</Link>
        </div>

        <p className="text-xs text-gray-600 text-center pt-2">Hosted on NVIDIA Cloud Infrastructure</p>
      </motion.div>
    </div>
  )
}
