import { Facebook, Heart, Instagram, Mail, Youtube } from "lucide-react";
import { Link } from "react-router-dom";
import { hasContactInfo, site } from "@/config/site";

interface FooterLink {
  name: string;
  /** "#section" untuk bagian di halaman depan, "/halaman" untuk halaman lain. */
  href: string;
}

const Footer = () => {
  const footerLinks: Record<string, FooterLink[]> = {
    "Tentang Kami": [
      { name: "Profil Colo Sagu", href: "#about" },
      ...(hasContactInfo ? [{ name: "Kontak", href: "#contact" }] : []),
    ],
    Program: [
      { name: "Aksi Colo Sagu", href: "#programs" },
      { name: "Semua Program", href: "/programs" },
      { name: "Cara Donasi", href: "#donate" },
    ],
    Jelajahi: [
      { name: "Blog Colo", href: "/blog" },
      { name: "Galeri Foto", href: "/gallery" },
    ],
  };

  // Ikon sosmed/email hanya muncul kalau alamatnya diisi di config/site.ts.
  const socialLinks = [
    { icon: Facebook, href: site.social.facebook, label: "Facebook" },
    { icon: Instagram, href: site.social.instagram, label: "Instagram" },
    { icon: Youtube, href: site.social.youtube, label: "YouTube" },
    { icon: Mail, href: site.contact.email ? `mailto:${site.contact.email}` : "", label: "Email" },
  ].filter((social) => social.href.trim() !== "");

  const linkClass = "text-white/80 hover:text-white transition-colors duration-200 hover:underline";

  return (
    <footer className="bg-gradient-to-b from-forest to-forest-light text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center mb-6">
                <img
                  src="/images/logo.png"
                  alt={site.name}
                  className="h-12 w-auto filter brightness-0 invert"
                />
              </div>
              <p className="text-white/80 mb-6 leading-relaxed">
                {site.footer.description}
              </p>
              {socialLinks.length > 0 && (
                <div className="flex space-x-4">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      aria-label={social.label}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-sago transition-colors duration-200"
                    >
                      <social.icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Links Sections */}
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h4 className="text-lg font-semibold mb-6 text-sago">
                  {category}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.name}>
                      {link.href.startsWith("/") ? (
                        <Link to={link.href} className={linkClass}>
                          {link.name}
                        </Link>
                      ) : (
                        <a href={link.href} className={linkClass}>
                          {link.name}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-white/20 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center text-white/80">
              <Heart className="w-4 h-4 mr-2 text-sago" />
              <span>{site.footer.madeWith}</span>
            </div>
            <div className="text-white/80 text-sm">
              © {new Date().getFullYear()} {site.name}. Semua hak dilindungi.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
