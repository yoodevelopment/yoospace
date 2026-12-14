import * as z from "zod";

export const LoginSchema = z.object({
  email: z.email({ error: "Please enter a valid email." }).trim(),
  password: z.string().trim(),
});

export type AuthFormState = {
  success: boolean;
  message: string;
};

export const initialState: AuthFormState = {
  success: false,
  message: "",
};
