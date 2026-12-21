"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  minLength?: number;
};

export default function PasswordField({
  value,
  onChange,
  autoComplete,
  placeholder = "Enter your password",
  minLength,
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor="password" className="mb-2 block text-[13px] font-semibold text-[#292333]">
        Password
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#aaa4b5]" />
        <input
          id="password"
          required
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-[54px] w-full rounded-xl border border-[#e9e5ef] bg-[#fcfbfd] pl-11 pr-12 text-[14px] text-[#211a32] outline-none transition placeholder:text-[#aaa4b5] hover:border-[#d7cfea] focus:border-[#8065d2] focus:bg-white focus:ring-4 focus:ring-[#6b50c9]/[0.08]"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8e879b] transition hover:bg-[#f2eff8] hover:text-[#6b50c9]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
