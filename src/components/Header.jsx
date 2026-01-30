import { Brain } from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import UserMenu from "./UserMenu";

const Header = () => {
  return (
    <motion.header
      className="bg-white shadow-sm border-b border-gray-200"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Brain className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-xl font-bold text-gray-900">Skill Metric AI</h1>
          </div>

          <div className="flex items-center space-x-4">
            <UserMenu />
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
