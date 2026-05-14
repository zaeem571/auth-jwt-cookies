"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/actions/auth";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";

export default function Login() {
  const [state, formAction, isPending] = useActionState(login, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const passwordRules = [
    { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
    { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
    { label: "One number", test: (v: string) => /[0-9]/.test(v) },
  ];

  return (
    <div className="flex flex-col min-h-screen items-center justify-center">
      <form action={formAction} className="flex flex-col gap-4 w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">Login</h1>

        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Email"
          required
          className="border-2 p-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="Password"
            required
            className="border-2 p-2 w-full pr-10"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-sm"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {password.length > 0 && (
          <ul className="text-left text-sm space-y-1">
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className={
                  rule.test(password) ? "text-green-600" : "text-red-500"
                }
              >
                {rule.test(password) ? "✓" : "✗"} {rule.label}
              </li>
            ))}
          </ul>
        )}

        {state?.error && <p className="text-red-500 text-sm">{state.error}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50"
        >
          {isPending ? "Logging in..." : "Login"}
        </button>

        <Link
          href="/signup"
          className="bg-black text-white py-2 rounded hover:bg-gray-800 text-center"
        >
          New User?
        </Link>
      </form>
    </div>
  );
}
