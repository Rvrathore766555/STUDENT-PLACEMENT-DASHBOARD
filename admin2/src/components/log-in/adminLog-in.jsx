import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ReCAPTCHA from "react-google-recaptcha";
import xss from "xss";
import bgImage from '@/assets/bgimage.jpg';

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

// Google SSO Renderer
function GoogleSSO({ clientId, onCredentialResponse }) {
  const divRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const scriptId = "google-identity-script";

    const loadScript = () => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.id = scriptId;
      script.async = true;
      script.defer = true;
      script.onload = () => initButton();
      document.body.appendChild(script);
    };

    const initButton = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: onCredentialResponse,
        });
        window.google.accounts.id.renderButton(divRef.current, {
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width: 280,
        });
      }
    };

    const existingScript = document.getElementById(scriptId);
    existingScript ? initButton() : loadScript();
  }, [clientId, onCredentialResponse]);

  return <div ref={divRef} className="flex justify-center mt-6" />;
}

export default function AdminLogin() {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data) => {
    if (!captchaVerified) {
      alert("Please verify CAPTCHA!");
      return;
    }
    console.log("Sanitized Form Data:", data);
    if (googleUser) {
      console.log("Google User Credential:", googleUser);
    }
    // TODO: Secure backend authentication
  };

  const handleCaptcha = (value) => setCaptchaVerified(!!value);
  const handleGoogleCredentialResponse = (response) => {
    console.log("Google Credential Response:", response);
    setGoogleUser(response);
  };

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

              {/* Password Field */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white font-medium">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                        className="bg-white/20 text-white placeholder-white border border-white/30 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormMessage className="text-red-300" />
                  </FormItem>
                )}
              />

              {/* CAPTCHA */}
              <div className="flex justify-center">
                <ReCAPTCHA
                  sitekey="6Ld-WVorAAAAAMPPPfhB3O8iOI9rFauReFkqdCAj"
                  onChange={handleCaptcha}
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-md transition-all"
                disabled={!captchaVerified}
              >
                Login
              </Button>
            </form>
          </Form>

          {/* OR Divider */}
          <div className="my-8 text-center text-white/70 font-medium">
            ── OR CONTINUE WITH ──
          </div>

          {/* Google SSO */}
          <GoogleSSO
            clientId="624036612696-j55uv85tncbt3lt4ggonj526upm8ke3u.apps.googleusercontent.com"
            onCredentialResponse={handleGoogleCredentialResponse}
          />
        </CardContent>
      </Card>
    </div>
  );
}
