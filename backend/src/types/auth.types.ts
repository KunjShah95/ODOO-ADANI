import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const RefreshTokenSchema = z.object({
  token: z.string().min(1, "Token is required").optional(),
});

export const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().min(2),
  role: z.enum(["ENGINEER", "APPROVER", "ADMIN", "OPERATIONS"]).optional().default("ENGINEER"),
});

export type Login = z.infer<typeof LoginSchema>;
export type RefreshToken = z.infer<typeof RefreshTokenSchema>;