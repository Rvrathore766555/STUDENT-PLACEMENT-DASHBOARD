import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ReCAPTCHA from "react-google-recaptcha";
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

// Form validation schema
const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

/**
 * GoogleSSO Component:
 * - Google Identity SDK load karega
 * - Button render karega
 * - Login hone par callback call karega jisme aap user credential le sakte hain
 */
function GoogleSSO({ clientId, onCredentialResponse }) {
  const divRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return; // SSR safe

    const existingScript = document.getElementById("google-identity-script");
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.id = "google-identity-script";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);

      script.onload = () => {
        if (window.google && window.google.accounts && window.google.accounts.id) {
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
    } else {
      if (window.google && window.google.accounts && window.google.accounts.id) {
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
    }
  }, [clientId, onCredentialResponse]);

  return <div ref={divRef} className="flex justify-center mt-6"></div>;
}

export default function AdminLogin() {
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data) => {
    if (!captchaVerified) {
      alert("Please verify CAPTCHA!");
      return;
    }
    console.log("Form Data:", data);
    if (googleUser) {
      console.log("Google User Credential:", googleUser);
      // TODO: Send googleUser.credential token to backend for verification and login
    }
    // TODO: Normal email/password backend login flow if captcha and form valid
  };

  const handleCaptcha = (value) => {
    setCaptchaVerified(!!value);
  };

  // Google SSO callback
  const handleGoogleCredentialResponse = (response) => {
    console.log("Google Credential Response:", response); // response.credential contains JWT token
    setGoogleUser(response);
    // yahan aap backend call karke user authenticate kar sakte hain
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <Card className="w-full max-w-md shadow-md rounded-lg border border-gray-100">
        <CardHeader>
          <CardTitle className="text-4xl font-bold text-center text-gray-900 pb-6">
            Admin Login
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-semibold">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your email"
                        {...field}
                        className="border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-semibold">
                      Password
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        {...field}
                        className="border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-center">
                <ReCAPTCHA
                  sitekey="6Ld-WVorAAAAAMPPPfhB3O8iOI9rFauReFkqdCAj" // Aapka reCAPTCHA site key
                  onChange={handleCaptcha}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200 text-white font-semibold py-3 rounded-md"
                disabled={!captchaVerified}
              >
                Login
              </Button>
            </form>
          </Form>

          <div className="my-10 text-center text-gray-600 font-medium">Or continue with</div>

          {/* Google SSO button */}
          <GoogleSSO
            clientId="624036612696-j55uv85tncbt3lt4ggonj526upm8ke3u.apps.googleusercontent.com" // Yahan apni actual Google OAuth Client ID daalein
            onCredentialResponse={handleGoogleCredentialResponse}
          />
        </CardContent>
      </Card>
    </div>
  );
}
