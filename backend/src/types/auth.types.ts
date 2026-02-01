import { z } from "zod";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const RefreshTokenSchema = z.object({
  token: z.string().min(1, "Token is required").optional(),
});

export const SignupSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(passwordRegex, "Password must contain uppercase, lowercase, number, and special character"),
  username: z.string().min(2),
  role: z.enum(["ENGINEER", "APPROVER", "ADMIN", "OPERATIONS"]).optional().default("ENGINEER"),
});

export type Login = z.infer<typeof LoginSchema>;
export type RefreshToken = z.infer<typeof RefreshTokenSchema>;