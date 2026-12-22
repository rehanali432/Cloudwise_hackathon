import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600"],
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
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F8FC] text-[#111827] font-sans tabular-nums selection:bg-[#2563EB]/15 selection:text-[#0B1020]">
        {children}
      </body>
    </html>
  );
}
