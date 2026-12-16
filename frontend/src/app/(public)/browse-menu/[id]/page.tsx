import MenuItemDetails from "@/components/page/browse-menu/Menu-item-details";
import { Suspense } from "react";

const MenuItemDetailspage = () => {
  return (
    <div>
      <Suspense fallback={<div className="h-16 w-full border-b bg-white" />}>
        <MenuItemDetails />
      </Suspense>
    </div>
  );
};

export default MenuItemDetailspage;
