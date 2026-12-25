import { useState } from "react";

function getInitials(name) {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function Avatar({ user, size = "md", className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const src = user?.avatar_url;
  const showImage = Boolean(src) && failedSrc !== src;

  const sizeClass =
    size === "lg" ? "avatar-lg" : size === "sm" ? "avatar-sm" : "";

  return (
    <span className={`avatar ${sizeClass} ${className}`.trim()}>
      {showImage ? (
        <img
          src={src}
          alt={user?.name ? `${user.name}'s profile` : "Profile"}
          className="avatar-img"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getInitials(user?.name)
      )}
    </span>
  );
}

export default Avatar;
