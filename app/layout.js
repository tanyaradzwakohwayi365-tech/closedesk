

export const metadata = {
  title: "CloseDesk — AI Proposal, Contract & Deal Closing Studio",
  description: "Turn any project idea, voice note, or sketch into a researched proposal, signed contract, and paid invoice in 60 seconds.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CloseDesk"
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg"
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0F172A"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <script src="https://tailwindcss.com"></script>
        <link rel="preconnect" href="https://googleapis.com" />
        <link rel="preconnect" href="https://gstatic.com" crossOrigin="anonymous" />
        <link href="https://googleapis.com" rel="stylesheet" />
        <style>{`
          body { font-family: 'Inter', sans-serif; background-color: #F8FAFC; color: #0F172A; }
          @keyframes pulseDot { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1.1); opacity: 1; } }
          .dot-1 { animation: pulseDot 1.2s infinite ease-in-out; }
          .dot-2 { animation: pulseDot 1.2s infinite ease-in-out 0.2s; }
          .dot-3 { animation: pulseDot 1.2s infinite ease-in-out 0.4s; }
        `}</style>
      </head>
      <body className="antialiased selection:bg-emerald-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}

 
