import BestSellers from "@/components/BestSellers";
import BookTable from "@/components/BookTable";
import Contact from "@/components/Contact";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import { getMenu } from "@/lib/data";

// the menu comes from the database, so render on every request and admin edits show up straight away
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const items = await getMenu();
  return (
    <>
      <Hero />
      <BestSellers items={items.filter((i) => i.bestseller)} />
      <BookTable />
      <Menu items={items} />
      <Gallery />
      <Contact />
    </>
  );
}
