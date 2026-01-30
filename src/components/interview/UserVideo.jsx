import { useEffect, useRef } from "react";
import { Camera, Mic, MicOff } from "lucide-react";

const UserVideo = ({ isCameraOn, isMicOn, isSpeaking }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (isCameraOn) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => console.error("Camera error:", err));
    }

    // Cleanup function to stop tracks when component unmounts
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCameraOn]);

  if (!isCameraOn) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-gray-200 bg-gray-900 shadow-lg w-full max-w-sm aspect-video">
      {/* Live Video Feed */}
      <video
        ref={videoRef}
        autoPlay
        muted
        className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
      />

      {/* Overlays */}
      <div className="absolute bottom-3 left-3 flex items-center space-x-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full">
        <div
          className={`w-2 h-2 rounded-full ${
            isSpeaking ? "bg-green-500 animate-pulse" : "bg-gray-400"
          }`}
        />
        <span className="text-xs font-medium text-white">
          {isSpeaking ? "Speaking" : "Listening"}
        </span>
      </div>

      <div className="absolute top-3 right-3 flex space-x-2">
        {!isMicOn && (
          <div className="p-1.5 bg-red-500/90 rounded-full text-white">
            <MicOff size={14} />
          </div>
        )}
      </div>
    </div>
  );
};

export default UserVideo;
