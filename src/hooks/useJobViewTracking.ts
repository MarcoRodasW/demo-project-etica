import { useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const STORAGE_KEY = "job_view_session_id";
const MIN_DURATION_MS = 1000;

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  let sessionId = localStorage.getItem(STORAGE_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, sessionId);
  }
  return sessionId;
}

export function useJobViewTracking(jobId: Id<"jobs"> | null) {
  const trackView = useMutation(api.jobViews.trackView);
  const startTimeRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string>("");
  const activeJobIdRef = useRef<Id<"jobs"> | null>(null);
  const isTrackingRef = useRef(false);

  const flush = () => {
    if (!isTrackingRef.current || !activeJobIdRef.current || !startTimeRef.current) return;

    const durationMs = Date.now() - startTimeRef.current;
    const durationSeconds = Math.round(durationMs / 1000);

    if (durationMs >= MIN_DURATION_MS) {
      void trackView({
        jobId: activeJobIdRef.current,
        sessionId: sessionIdRef.current,
        durationSeconds,
      });
    }

    startTimeRef.current = null;
    isTrackingRef.current = false;
  };

  useEffect(() => {
    if (jobId) {
      if (isTrackingRef.current && activeJobIdRef.current !== jobId) {
        flush();
      }
      sessionIdRef.current = getOrCreateSessionId();
      startTimeRef.current = Date.now();
      activeJobIdRef.current = jobId;
      isTrackingRef.current = true;
    } else {
      flush();
    }

    return () => {
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };

    const handleBeforeUnload = () => {
      flush();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
