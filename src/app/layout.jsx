import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Delivery App",
  description: "Food and parcel delivery platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
