import "./globals.css";

export const metadata = {
  title: "Mess Vote",
  description: "Vote on your mess menu every week",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-orange-50 text-zinc-900">{children}</body>
    </html>
  );
}
