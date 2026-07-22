"use client"

import { motion } from "framer-motion"
import { FileText } from "lucide-react"
import Link from "next/link"

export default function EulaPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full glass-strong rounded-3xl p-8 space-y-6"
      >
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-violet-400" />
          <h1 className="text-2xl font-bold text-gradient">End User License Agreement</h1>
        </div>

        <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
          <p>Last updated: July 2026</p>

          <h2 className="text-lg font-semibold text-white mt-6">1. License Grant</h2>
          <p>This EULA grants you a non-exclusive, non-transferable, revocable license to access and use Csvibu-AI ("the Software") for personal, non-commercial purposes, subject to these terms.</p>

          <h2 className="text-lg font-semibold text-white mt-6">2. NVIDIA Cloud Compute</h2>
          <p>The Software utilizes NVIDIA Cloud Infrastructure for all AI inference workloads. This includes GPU-accelerated computing via NVIDIA NIM microservices and NVIDIA DGX Cloud. By using this Software, you acknowledge that:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>All AI model inference runs on NVIDIA GPU instances</li>
            <li>NVIDIA's infrastructure handles model serving, scaling, and load balancing</li>
            <li>Data may be processed across NVIDIA's global cloud regions</li>
            <li>NVIDIA's security and compliance frameworks apply to the underlying infrastructure</li>
          </ul>

          <h2 className="text-lg font-semibold text-white mt-6">3. Restrictions</h2>
          <p>You may not: reverse engineer, modify, distribute, sublicense, or use the Software for any illegal purpose. You may not attempt to extract underlying AI models or prompts.</p>

          <h2 className="text-lg font-semibold text-white mt-6">4. Intellectual Property</h2>
          <p>All rights, title, and interest in the Software, including AI models, UI/UX, and underlying technology, remain with Csvibu-AI. This EULA does not transfer any ownership rights.</p>

          <h2 className="text-lg font-semibold text-white mt-6">5. AI-Generated Content</h2>
          <p>AI responses are generated algorithmically and may not always be accurate. You assume all risks associated with relying on AI-generated information. The AI uses web search to provide current information but makes no guarantees about completeness or accuracy.</p>

          <h2 className="text-lg font-semibold text-white mt-6">6. Termination</h2>
          <p>This license terminates automatically if you violate any terms. Upon termination, you must cease all use of the Software.</p>

          <h2 className="text-lg font-semibold text-white mt-6">7. Warranty Disclaimer</h2>
          <p>The Software is provided "as is" without warranty of any kind. NVIDIA Cloud Infrastructure provides enterprise-grade reliability, but we do not guarantee uninterrupted service.</p>

          <h2 className="text-lg font-semibold text-white mt-6">8. Governing Law</h2>
          <p>This EULA shall be governed by applicable laws. Any disputes shall be resolved through binding arbitration.</p>

          <h2 className="text-lg font-semibold text-white mt-6">9. Contact</h2>
          <p>For questions about this EULA, contact: csvibu@csvibu-ai.com</p>
        </div>

        <div className="flex justify-between pt-4 border-t border-white/10">
          <Link href="/login" className="text-sm text-violet-400 hover:text-violet-300">Back to Login</Link>
          <Link href="/terms" className="text-sm text-violet-400 hover:text-violet-300">View Terms & Conditions</Link>
        </div>

        <p className="text-xs text-gray-600 text-center pt-2">Hosted on NVIDIA Cloud Infrastructure</p>
      </motion.div>
    </div>
  )
}
