import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Meterline – LLM Cost Optimizer",
  description:
    "Understand and reduce AI API expenses across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and open-weight models.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}