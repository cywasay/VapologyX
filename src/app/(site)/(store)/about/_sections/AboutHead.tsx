import { DeviceArt } from "@/components/art";
import { PageHead } from "@/components/PageHead";
import { BRAND, LIME } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content-server";

export async function AboutHead() {
  const { about } = await getSiteContent();
  return <PageHead eyebrow={`About ${BRAND}`} title={about.title} text={about.text} art={<DeviceArt kind="box" color={LIME} />} />;
}
