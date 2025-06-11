import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ReCAPTCHA from "react-google-recaptcha";
import xss from "xss";
import bgImage from '@/assets/bgimage.jpg';
import { Eye, EyeOff } from 'lucide-react';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "react-router-dom"; // Added useLocation

// Secure Zod Schema
const formSchema = z.object({
  email: z
    .string()
    .email({ message: "Invalid email address" })
    .transform((val) => xss(val.trim()))
    .refine((val) => !/[<>'"]/.test(val), {
      message: "Invalid characters in email",
    }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .max(64, { message: "Password must be under 64 characters" })
    .transform((val) => xss(val.trim()))
    .refine((val) => /^[\w@#$%^&+=!]*$/.test(val), {
      message: "Password contains invalid characters",
    }),
});

export default function AdminLogin() {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation(); // To check for registration success message
  const [successMessage, setSuccessMessage] = useState(
    location.state?.registered ? "Registration successful! Please login." : ""
  );

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data) => {
    if (!captchaVerified) {
      setError("Please verify CAPTCHA!");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      console.log("Login successful:", result);
      // TODO: Save token to localStorage or redirect to dashboard
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCaptcha = (value) => setCaptchaVerified(!!value);

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center relative px-4 py-8"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>

      {/* Login Card */}
      <Card className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl rounded-2xl p-6">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-white">
            Admin Login
          </CardTitle>
        </CardHeader>

        <CardContent>
          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-500/20 text-green-300 rounded-md text-center">
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 text-red-300 rounded-md text-center">
              {error}
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Field */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white font-medium">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="admin@example.com"
                        {...field}
                        className="bg-white/20 text-white placeholder-white border border-white/30 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormMessage className="text-red-300" />
                  </FormItem>
                )}
              />

              {/* Password Field with Show/Hide Toggle */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white font-medium">
                      Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          {...field}
                          className="bg-white/20 text-white placeholder-white border border-white/30 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-red-300" />
                  </FormItem>
                )}
              />

              {/* Forgot Password Link */}
              <div className="text-right">
                <Link
                  to="/admin/forgot-password"
                  className="text-indigo-300 hover:text-indigo-200 text-sm"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* CAPTCHA */}
              <div className="flex justify-center">
                <ReCAPTCHA
                  sitekey="6Ld-WVorAAAAAMPPPfhB3O8iOI9rFauReFkqdCAj"
                  onChange={handleCaptcha}
                />
              </div>

              {/* Submit Button with Loading State */}
              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-md transition-all"
                disabled={!captchaVerified || loading}
              >
                {loading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>

          {/* Create Account Link */}
          <div className="mt-6 text-center">
            <p className="text-white/70 text-sm">
              Don't have an account?{" "}
              <Link
                to="/admin/register"
                className="text-indigo-300 hover:text-indigo-200"
              >
                Create Account
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}