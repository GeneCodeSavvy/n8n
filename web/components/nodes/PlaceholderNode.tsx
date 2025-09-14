import { useSheetStore } from "@/store/sheetStore";

export const PlaceholderNode = () => {
  const { openSheet } = useSheetStore();

  return (
    <div
      className="h-25  text-white text-lg flex items-center px-2 text-center w-25 bg-transparent border border-white border-dashed cursor-pointer"
      onClick={() => openSheet()}
    >
      Add first Node
    </div>
  );
};
