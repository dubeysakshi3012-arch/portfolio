import { Caveat, Fraunces, Plus_Jakarta_Sans, Space_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-space-mono",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-caveat",
});

export const metadata = {
  title: "Sakshi Dubey — Portfolio",
  description: "Developer & marketing manager — custom apps, websites, portfolios, social media and ads",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${spaceMono.variable} ${caveat.variable}`}
    >
      <body suppressHydrationWarning>
        <div id="site-root" suppressHydrationWarning>
          {children}
        </div>
      </body>
    </html>
  );
}
