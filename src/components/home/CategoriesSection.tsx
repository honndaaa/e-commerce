import { getCategories } from "@/services/categories";
import { CategoriesSlider } from "./CategoriesSlider";

export async function CategoriesSection() {
  const response = await getCategories({ limit: 30 });
  return <CategoriesSlider categories={response.data} />;
}
