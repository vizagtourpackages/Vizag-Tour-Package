import { pageMetadata } from "@/lib/seo";
import HowItWorksClient from "./HowItWorksClient";

export const generateMetadata = () => pageMetadata("how-it-works");

export default function HowItWorksPage() {
  return <HowItWorksClient />;
}
