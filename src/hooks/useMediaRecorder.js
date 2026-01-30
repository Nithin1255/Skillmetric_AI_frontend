import { useState, useRef, useCallback, useEffect } from "react";

const useMediaRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  // 1. Force Stop Camera Function
  const stopMediaStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
      console.log("📸 Camera & Mic forcefully shut down.");
    }
  }, []);

  const startRecording = useCallback(async () => {
    // Safety: Kill old stream first
    stopMediaStream();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: "video/webm",
      });
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      console.log("🎥 Recording started...");
    } catch (err) {
      console.error("Error accessing media devices:", err);
    }
  }, [stopMediaStream]);

  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      if (
        !mediaRecorderRef.current ||
        mediaRecorderRef.current.state === "inactive"
      ) {
        resolve(null);
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        setIsRecording(false);
        console.log(
          `⏹️ Recording stopped. Size: ${(blob.size / 1024 / 1024).toFixed(
            2
          )} MB`
        );
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, []);

  // 2. Cleanup on Unmount
  useEffect(() => {
    return () => stopMediaStream();
  }, [stopMediaStream]);

  // Export 'shutdown' so we can call it manually
  return {
    isRecording,
    startRecording,
    stopRecording,
    shutdown: stopMediaStream,
  };
};

export default useMediaRecorder;
