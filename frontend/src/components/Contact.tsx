import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { hasContactInfo, site } from "@/config/site";

/**
 * Section "Hubungi Kami". Isinya diambil dari config/site.ts.
 * Kartu yang datanya kosong tidak ditampilkan; kalau semuanya kosong,
 * section ini tidak dirender sama sekali.
 */
const Contact = () => {
  if (!hasContactInfo) return null;

  const { contact } = site;
  const contactInfo = [
    { icon: MapPin, title: "Lokasi", details: contact.address, subtitle: contact.addressNote },
    { icon: Phone, title: "Telepon", details: contact.phone, subtitle: contact.phoneNote },
    { icon: Mail, title: "Email", details: contact.email, subtitle: contact.emailNote },
    { icon: Clock, title: "Jam Operasional", details: contact.hours, subtitle: contact.hoursNote },
  ].filter((info) => info.details.trim() !== "");

  const hasMap = contact.mapEmbedUrl.trim() !== "";

  return (
    <section id="contact" className="py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Hubungi <span className="text-forest">Kami</span>
          </h2>
          <div className="w-24 h-1 bg-sago mx-auto mb-8"></div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Mari bergabung dalam misi membangun ketahanan pangan Papua yang
            berkelanjutan
          </p>
        </div>

        <div className={`grid gap-12 ${contactInfo.length > 0 && hasMap ? "lg:grid-cols-2" : "max-w-3xl mx-auto"}`}>
          {/* Contact Information */}
          {contactInfo.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-8">
                Informasi Kontak
              </h3>

              <div className="grid gap-6 mb-8">
                {contactInfo.map((info) => (
                  <Card
                    key={info.title}
                    className="hover:shadow-lg transition-all duration-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-forest/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <info.icon className="w-6 h-6 text-forest" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground mb-1">
                            {info.title}
                          </h4>
                          <p className="text-lg text-forest font-medium mb-1">
                            {info.details}
                          </p>
                          {info.subtitle && (
                            <p className="text-sm text-muted-foreground">
                              {info.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Map */}
          {hasMap && (
            <div>
              <p className="text-2xl font-bold mb-4">Peta Lokasi Colo Sagu</p>
              <Card className="overflow-hidden">
                <div className="w-full h-[400px]">
                  <iframe
                    title="Peta lokasi Colo Sagu"
                    src={contact.mapEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Contact;
