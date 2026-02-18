/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ExtensionLookupGroup } from "@use-stall/types";

const to_page_path = (path: string, item: any) => {
  if (!item?.id) return path;
  return `${path}?id=${item.id}`;
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "collections",
    title: "Collections",
    description: "A list of all your collections",
    data_origin: "local",
    source: "collections",
    filters: [],
    sorting: {
      key: "name",
      order: "asc",
    },
    keys: {
      id: "id",
      image: "thumbnail",
      fallback: "./assets/icon.png",
      title: { value: "{{name}}", format: "string" },
      description: {
        value: "{{description}}",
        format: "string"
      }
    },
    actions: [
      {
        id: "create-collection",
        label: "Create Collection",
        close_on_complete: true,
        reopen_on_return: true,
        always_show: true,
        run: ({ helpers }) => {
          helpers.navigate("/extensions/collections/manage-collection");
        },
      },
      {
        id: "view-collection",
        label: "View Collection",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(to_page_path("/extensions/collections/view-collection", item));
        },
      },
      {
        id: "view-collection-products",
        label: "View Linked Products",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item) return;
          helpers.navigate(
            `${to_page_path("/extensions/collections/view-collection", item)}&tab=products`,
          );
        },
      },
      {
        id: "edit-collection",
        label: "Edit Collection",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item?.id) return;
          helpers.navigate(`/extensions/collections/manage-collection?id=${item.id}`);
        },
      },
    ],
  },
];
