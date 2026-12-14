import "./globals.css";

export const metadata = {
  title: "AnimaPrivate",
  description: "Your personal immersive reading experience"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}