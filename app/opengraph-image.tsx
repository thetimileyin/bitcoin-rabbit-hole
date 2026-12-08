import { OG_SIZE, shareCard } from "@/lib/og";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ title: "Where do you want to fall?", body: SITE_DESCRIPTION });
}
