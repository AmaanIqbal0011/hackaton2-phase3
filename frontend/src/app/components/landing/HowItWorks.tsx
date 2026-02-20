"use client";

import React from "react";
import { motion } from "framer-motion";

const steps = [
  {
    title: "Create Account",
    description: "Sign up in under a minute with your email. It's free.",
    icon: "📝",
  },
  {
    title: "Add Tasks",
    description: "Create, organize, and prioritize using smart AI tools.",
    icon: "➕",
  },
  {
    title: "Stay Productive",
    description: "Track progress and let AI optimize your daily workflow.",
    icon: "🚀",
  },
];

const HowItWorks: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="relative py-24 sm:py-32 bg-gray-50 overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[400px] bg-indigo-100/40 blur-[140px]" />

      <div className="relative container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <span>🔄</span> How It Works
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Three simple steps to
            <span className="block text-indigo-600">get started</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-lg">
            Start managing tasks in just a few clicks
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            visible: { transition: { staggerChildren: 0.15 } },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
        >
          {steps.map((step, index) => (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.4 }}
              className="group relative"
            >
              {/* Connector line (desktop) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[calc(50%+40px)] w-[calc(100%-80px)] h-px bg-gradient-to-r from-indigo-200 to-indigo-100" />
              )}

              <div className="relative bg-white border border-gray-100 rounded-2xl p-8 text-center transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-indigo-100/50 group-hover:border-indigo-100">
                {/* Step number */}
                <div className="mx-auto mb-5 w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
                  {index + 1}
                </div>

                <div className="text-4xl mb-4">{step.icon}</div>

                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {step.title}
                </h3>

                <p className="text-gray-500 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
