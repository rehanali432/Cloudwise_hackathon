import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "CloudWise — Cloud Service & Cost Advisor",
    template: "%s · CloudWise",
  },
  description:
    "Cloud service-model and deployment-model recommendation platform with monthly cost estimation and 24-hour elasticity simulation.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F8FC] text-[#111827] font-sans selection:bg-[#4F8CFF]/20 selection:text-[#0B1020]">
        {children}
      </body>
    </html>
  );
}
