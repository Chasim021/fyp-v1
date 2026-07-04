import { motion } from "framer-motion";

export default function AppShell({ children, nav }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {nav}
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto w-full relative">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
