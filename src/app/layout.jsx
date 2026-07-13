import { AppProviders } from "./providers";
import "./globals.css";

export const metadata = {
  title: "TaskFlow | Employee Task Management",
  description: "Organize, track, and manage employee tasks with Redux Saga and PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-900 antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
