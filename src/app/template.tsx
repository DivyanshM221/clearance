"use client";

import { motion } from "motion/react";

/** Each navigation arrives like pulling into a new station: a soft fade and focus. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="flex flex-1 flex-col"
      // opacity only: a lingering transform/filter here would break position:fixed drawers inside pages
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
