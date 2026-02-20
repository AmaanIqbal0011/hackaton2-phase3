"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CallToAction: React.FC = () => {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 text-white">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-purple-400/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-400/15 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="relative container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight">
            Ready to boost your
            <span className="block text-indigo-200">productivity?</span>
          </h2>

          <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-indigo-100/80 leading-relaxed">
            Join thousands of users who have transformed their workflow with our AI-powered task management platform.
          </p>

          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-indigo-700 font-semibold shadow-2xl shadow-black/10 hover:shadow-black/20 transition-all duration-300 hover:-translate-y-0.5"
          >
            Create Free Account
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>

          <p className="mt-8 text-sm text-indigo-200/50">
            No credit card required • Free forever plan
          </p>
        </motion.div>

        {/* Footer */}
        <div className="mt-20 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-white/80">TaskFlow</span>
            </div>
            <p className="text-sm text-white/40">
              © {new Date().getFullYear()} TaskFlow. Built with ❤️
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
