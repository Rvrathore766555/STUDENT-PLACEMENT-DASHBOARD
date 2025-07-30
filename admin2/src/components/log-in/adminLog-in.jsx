import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ReCAPTCHA from "react-google-recaptcha";
import xss from "xss";
import bgImage from "@/assets/bgimage.jpg";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate, Link, useLocation } from "react-router-dom";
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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // From .env
const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY; // Add this to your .env

export default function AdminLogin({ setIsLoggedIn }) {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState(
    location.state?.registered ? "Registration successful! Please login." : ""
  );

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    if (!captchaVerified) {
      setError("Please verify CAPTCHA!");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/roles/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      setIsLoggedIn(true);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCaptcha = (value) => setCaptchaVerified(!!value);

  return (
    // ... Keep your current JSX (UI) code ...
    // Replace this in your ReCAPTCHA component:
    <ReCAPTCHA
      sitekey={RECAPTCHA_SITE_KEY}
      onChange={handleCaptcha}
    />
    // ...
  );
}
