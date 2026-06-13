import "./globals.css";

export const metadata = {
  title: "KAKOE Health — Precision Health Protocol",
  description: "Clinical intelligence dashboard rendered from the KAKOE Health Engine.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
