import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PizzaHub - Fresh Wood-Fired Pizza Delivery",
  description: "Order fresh pizzas from top local restaurants",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className="bg-[#FAFAFA] text-[#18181B] antialiased"
        cz-shortcut-listen="true"
      >
        {children}
      </body>
    </html>
  );
}
