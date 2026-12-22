import {useCallback, useEffect, useRef, useState} from "react";

// Returns [message, copy]. The message clears itself after a moment.
export function useCopy(text) {
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch (e) {
      setMessage("Couldn't copy");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2200);
  }, [text]);
  return [message, copy];
}
