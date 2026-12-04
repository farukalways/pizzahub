import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pirzahab | Food delivery",
  description:
    "Order biryani, burgers, pizza and more from top-rated local vendors.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col" cz-shortcut-listen="true">
        {children}
      </body>
    </html>
  );
}
