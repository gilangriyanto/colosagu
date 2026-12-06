import { BookOpen, Globe, Heart, Leaf, Sprout, Target, TreePine, Users, type LucideProps } from "lucide-react";

const icons = { Sprout, BookOpen, Users, TreePine, Leaf, Heart, Globe, Target };

/** Ikon program berdasarkan nama yang disimpan di database (default: Sprout). */
export function ProgramIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Sprout;
  return <Icon {...props} />;
}
