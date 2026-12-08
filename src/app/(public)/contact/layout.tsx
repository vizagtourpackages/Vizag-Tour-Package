import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("contact");

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
