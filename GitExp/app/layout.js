import { messages } from "../lib/messages";
import "./globals.css";

export const metadata = {
  title: messages.en.title,
  description: messages.en.description,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
