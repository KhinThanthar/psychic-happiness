import {
  Utensils,
  Building2,
  MapPin,
  Briefcase,
  Package,
  PawPrint,
  Shuffle,
} from "lucide-react";
export const categoryOptions = [
  { id: "food", label: "Food", icon: Utensils },
  { id: "city", label: "City", icon: Building2 },
  { id: "place", label: "Place", icon: MapPin },
  { id: "job", label: "Job", icon: Briefcase },
  { id: "thing", label: "Thing", icon: Package },
  { id: "animal", label: "Animal", icon: PawPrint },
  { id: "random", label: "Random", icon: Shuffle },
] as const;
