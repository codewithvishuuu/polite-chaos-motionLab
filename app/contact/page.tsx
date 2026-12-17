import type { Metadata } from "next";
import { ContactPlayground } from "@/components/contact/ContactPlayground";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Things in motion stay interesting. Tell Polite Chaos about your motion worlds, dream engineering, and strange branding projects.",
};

export default function ContactPage() {
  return <ContactPlayground />;
}
