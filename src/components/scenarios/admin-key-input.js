"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui";

/**
 * Password-masked admin key input that suppresses browser password-manager
 * autofill and lets users toggle visibility to verify pasted keys.
 */
export function AdminKeyInput({
  id,
  value,
  onChange,
  placeholder = "Enter server admin key",
  ariaLabel = "Server admin key",
  className,
  inputClassName,
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={cn("relative", className)}>
      <Input
        id={id}
        name={id || "cloudwise-server-admin-key"}
        type={revealed ? "text" : "password"}
        autoComplete="new-password"
        data-lpignore="true"
        data-1p-ignore="true"
        spellCheck={false}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn("pr-9", inputClassName)}
      />
      <button
        type="button"
        onClick={() => setRevealed((prev) => !prev)}
        aria-label={revealed ? "Hide admin key" : "Show admin key"}
        className="absolute inset-y-0 right-0 flex items-center px-2.5 text-[#64748B] hover:text-[#111827] cursor-pointer"
      >
        {revealed ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
