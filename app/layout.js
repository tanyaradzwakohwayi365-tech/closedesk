export const metadata = {
  title: "CloseDesk — AI Proposal, Contract & Deal Closing Studio",
  description: "Turn any project idea, voice note, or sketch into a researched proposal, signed contract, and paid invoice in 60 seconds.",
  manifest: "/manifest.json"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script src="https://cdn.tailwindcss.com"></script>
        <style>{`
          body { font-family: system-ui, -apple-system, sans-serif; background-color: #F8FAFC; color: #0F172A; }
          @keyframes pulseDot { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1.1); opacity: 1; } }
          .dot-1 { animation: pulseDot 1.2s infinite ease-in-out; }
          .dot-2 { animation: pulseDot 1.2s infinite ease-in-out 0.2s; }
          .dot-3 { animation: pulseDot 1.2s infinite ease-in-out 0.4s; }
        `}</style>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

 
