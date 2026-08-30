import { getSettings } from "@/lib/settings";
import { getCategories } from "@/lib/products";
import { getServiceCategories } from "@/lib/services";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { QuoteDrawer } from "@/components/quote-drawer";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, productCategories, serviceCategories] = await Promise.all([
    getSettings(),
    getCategories(),
    getServiceCategories(),
  ]);

  const productLinks = productCategories
    .filter((c) => c._count.products > 0)
    .map((c) => ({ label: c.name, href: `/productos?categoria=${c.slug}` }));

  const serviceLinks = serviceCategories
    .filter((c) => c._count.services > 0)
    .map((c) => ({ label: c.name, href: `/servicios?categoria=${c.slug}` }));

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar storeName={settings.storeName} />
      <main className="flex-1">{children}</main>
      <Footer
        settings={settings}
        productCategories={productLinks}
        serviceCategories={serviceLinks}
      />
      <QuoteDrawer />
    </div>
  );
}