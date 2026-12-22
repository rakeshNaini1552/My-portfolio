import React, {useEffect} from "react";

// Stays in view while a skill is lit, since the tiles it lights are further off.
export default function SkillBar({skill, onClear}) {
  useEffect(() => {
    if (!skill) return undefined;
    const onKey = e => e.key === "Escape" && onClear();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skill, onClear]);

  return (
    <div className={skill ? "skillbar is-on" : "skillbar"} role="status">
      {skill && (
        <>
          <span>
            Showing where I used <strong>{skill}</strong>
          </span>
          <button type="button" onClick={onClear}>
            Clear
          </button>
        </>
      )}
    </div>
  );
}
