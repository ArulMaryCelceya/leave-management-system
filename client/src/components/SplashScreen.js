import React from "react";
import { motion } from "framer-motion";

export default function SplashScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-blue-700 via-brand-blue-600 to-brand-green-600 text-white">
      <div className="w-full max-w-xl px-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl font-extrabold tracking-tight"
        >
          College Leave Management System
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.6 }}
          className="mt-3 text-white/85"
        >
          Loading dashboard…
        </motion.p>

        <div className="mt-8 mx-auto h-2 w-64 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-white/0 via-white/70 to-white/0 bg-[length:700px_100%] animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

