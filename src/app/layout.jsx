import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ProfileProvider } from "@/components/ProfileProvider";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata = {
  title: "Concert Cost Tracker",
  description:
    "Track concerts you attended, what you spent, and how much fun you had.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f0f23",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="synthwave" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ProfileProvider>{children}</ProfileProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
