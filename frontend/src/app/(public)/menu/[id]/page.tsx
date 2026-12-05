import ItemDetails from "@/components/page/menu/ItemDetails";

export default async function MenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ItemDetails id={id} />;
}
