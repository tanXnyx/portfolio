import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";

export const metadata = {
  title: "Tanmay Kumar Swain — Software & Platform Engineer",
  description:
    "Portfolio of Tanmay Kumar Swain — Platform Development Engineering Intern at Deloitte India & IEEE OAIC 2026 research author. Building resilient developer platforms, AI incident tooling, and distributed backend systems.",
  keywords: [
    "Tanmay Kumar Swain",
    "Software Engineer",
    "Platform Engineer",
    "Deloitte India",
    "React",
    "Next.js",
  ],
  authors: [{ name: "Tanmay Kumar Swain" }],
  openGraph: {
    title: "Tanmay Kumar Swain — Software & Platform Engineer",
    description:
      "Building resilient internal developer platforms, AI-assisted observability tools, and distributed backend systems.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#17142e] text-[#fef9ef]">{children}</body>
    </html>
  );
}
