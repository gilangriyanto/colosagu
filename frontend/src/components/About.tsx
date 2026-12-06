import { Globe, Heart, Leaf, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { InlineText } from "@/components/InlineText";
import { site } from "@/config/site";

const valueIcons = { Leaf, Users, Globe, Heart };

const About = () => {
  return (
    <section id="about" className="py-20 bg-gradient-to-b from-background to-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Tentang <span className="text-forest">Colo Sagu</span>
          </h2>
          <div className="w-24 h-1 bg-sago mx-auto mb-8"></div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Text Content */}
          <div className="space-y-6">
            {site.about.paragraphs.map((paragraph, index) => (
              <p key={index} className="text-lg text-muted-foreground leading-relaxed">
                <InlineText text={paragraph} />
              </p>
            ))}
          </div>

          {/* Visual Element */}
          <div className="relative">
            <div className="bg-gradient-to-br from-forest to-nature p-8 rounded-2xl text-white">
              <h3 className="text-2xl font-bold mb-4">{site.about.missionTitle}</h3>
              <p className="text-lg leading-relaxed">{site.about.mission}</p>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-sago rounded-full opacity-20"></div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {site.about.values.map((value) => {
            const Icon = valueIcons[value.icon];
            return (
              <Card key={value.title} className="text-center p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-0">
                  <div className="w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-forest" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default About;
