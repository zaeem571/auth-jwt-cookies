"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/app/lib/db";
import User from "@/app/models/User";
import { createSession, deleteSession } from "@/app/lib/session";
import { headers } from "next/headers";
import { checkRateLimit } from "@/app/lib/rateLimit";

type ActionState = { error?: string } | null;

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function signup(state: ActionState, formData: FormData) {
  const result = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { name, email, password } = result.data;

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) return { error: "Email already in use" };

  const passwordHash = await bcrypt.hash(password, 12); // increased from 10 to 12
  const user = await User.create({ name, email, passwordHash });

  await createSession(user._id.toString());
  redirect("/dashboard");
}

export async function login(state: ActionState, formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";
  const { limited } = await checkRateLimit(ip);
  if (limited) return { error: "Too many attempts. Try again in 15 minutes." };

  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { email, password } = result.data;

  await connectDB();

  const DUMMY_HASH =
    "$2a$12$zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz.";
  const MAX_ATTEMPTS = 5;
  const LOCK_DURATION_MS = 15 * 60 * 1000;

  const user = await User.findOne({ email });

  // Always run bcrypt to prevent timing-based email enumeration
  const passwordToCompare = user ? user.passwordHash : DUMMY_HASH;
  const valid = await bcrypt.compare(password, passwordToCompare);

  if (!user || !valid) {
    if (user) {
      const attempts = user.failedLoginAttempts + 1;
      if (attempts >= MAX_ATTEMPTS) {
        await User.updateOne(
          { _id: user._id },
          {
            failedLoginAttempts: attempts,
            lockUntil: new Date(Date.now() + LOCK_DURATION_MS),
          },
        );
      } else {
        await User.updateOne(
          { _id: user._id },
          { failedLoginAttempts: attempts },
        );
      }
    }
    return { error: "Invalid email or password" };
  }

  // Check account lockout after verifying password so the message doesn't reveal account existence
  if (user.lockUntil && user.lockUntil > new Date()) {
    const minutesLeft = Math.ceil(
      (user.lockUntil.getTime() - Date.now()) / 60000,
    );
    return {
      error: `Account locked. Try again in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}.`,
    };
  }

  // Successful login — reset lockout counters
  await User.updateOne(
    { _id: user._id },
    { failedLoginAttempts: 0, lockUntil: null },
  );

  await createSession(user._id.toString());
  redirect("/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
