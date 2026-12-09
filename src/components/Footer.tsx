import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="logo">Brew Haven</p>
          <p className="footer-note">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/#menu">Menu</Link>
          <Link href="/#gallery">Gallery</Link>
          <Link href="/#contact">Contact</Link>
          <Link href="/admin">Staff login</Link>
        </nav>
      </div>
      <p className="container footer-copy">© {new Date().getFullYear()} Brew Haven. Made with love in {site.city}.</p>
    </footer>
  );
}
