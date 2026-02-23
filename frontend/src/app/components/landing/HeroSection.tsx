"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, Brain, ArrowRight } from "lucide-react";

const features = [
  "AI-Powered Smart Todos",
  "Real-time Collaboration",
  "Productivity Analytics",
];

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-indigo-950 to-[#020617] text-white min-h-[90vh] flex items-center">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.2),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(168,85,247,0.2),transparent_50%)]" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-400/10 rounded-full blur-[100px]" />
        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px]" />
      </div>

      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-20">
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-lg font-bold">TaskFlow</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-indigo-200/70 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-indigo-200/70 hover:text-white transition-colors">How it Works</a>
            <Link href="/dashboard" className="text-sm text-indigo-200/70 hover:text-white transition-colors">Dashboard</Link>
            <Link href="/signin" className="text-sm text-indigo-200/70 hover:text-white transition-colors">Sign In</Link>
            <Link
              href="/signup"
              className="px-5 py-2 text-sm font-medium bg-white/10 hover:bg-white/20 rounded-lg backdrop-blur-sm border border-white/10 transition-all"
            >
              Get Started
            </Link>
          </div>
          {/* Mobile menu button */}
          <Link
            href="/signup"
            className="md:hidden px-4 py-2 text-sm font-medium bg-white/10 hover:bg-white/20 rounded-lg backdrop-blur-sm border border-white/10 transition-all"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <div className="relative z-10 container mx-auto px-6 pt-24 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-white/[0.07] px-4 py-2 rounded-full mb-8 backdrop-blur-sm border border-white/[0.08]"
          >
            <Sparkles size={14} className="text-indigo-300" />
            <span className="text-sm text-indigo-200">Next-Gen AI Task Platform</span>
          </motion.div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.05] mb-7 tracking-tight">
            Organize Smarter.
            <br />
            <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">Achieve Faster.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-indigo-200/70 mb-10 max-w-2xl mx-auto leading-relaxed">
            The AI-powered task management platform built for creators, students, and teams to plan, prioritize, and execute effortlessly.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
                className="flex items-center gap-2 bg-white/[0.06] px-4 py-2 rounded-full backdrop-blur-sm border border-white/[0.06]"
              >
                <CheckCircle2 size={14} className="text-green-400" />
                <span className="text-sm text-indigo-100/80">{f}</span>
              </motion.div>
            ))}
          </div>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-indigo-700 font-semibold shadow-2xl shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Brain size={18} />
              Get Started Free
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/signin"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-white/20 text-white hover:bg-white/10 backdrop-blur-sm transition-all duration-300 font-semibold"
            >
              Sign In
            </Link>
          </motion.div>

          {/* Trust */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="mt-12 text-sm text-indigo-300/50"
          >
            ✦ Trusted by developers & students • No credit card required
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
