import { Bot } from "lucide-react";

const AIAvatar = ({ isSpeaking, size = "normal" }) => {
  // Size classes based on prop
  const containerSize = size === "large" ? "w-32 h-32" : "w-16 h-16";
  const iconSize = size === "large" ? "w-16 h-16" : "w-8 h-8";

  return (
    <div className="flex flex-col items-center justify-center transition-all duration-300">
      <div className="relative">
        {/* Pulsing Rings Animation */}
        {isSpeaking && (
          <>
            <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-20"></div>
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-pulse opacity-30 delay-75"></div>
          </>
        )}

        {/* AI Icon */}
        <div
          className={`relative z-10 ${containerSize} rounded-full flex items-center justify-center transition-colors duration-300 ${
            isSpeaking
              ? "bg-blue-600 shadow-xl shadow-blue-200"
              : "bg-gray-100 border-2 border-gray-200"
          }`}
        >
          <Bot
            className={`${iconSize} ${
              isSpeaking ? "text-white" : "text-gray-400"
            }`}
          />
        </div>
      </div>

      {/* Status Text */}
      <div
        className={`mt-4 font-medium text-blue-600 ${
          size === "large" ? "text-lg" : "text-xs"
        }`}
      >
        {isSpeaking ? "AI is Speaking..." : "AI Interviewer"}
      </div>
    </div>
  );
};

export default AIAvatar;
