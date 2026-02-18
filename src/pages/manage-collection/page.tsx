import React from "react";
import { collections, generate_offline_id, local_db } from "@use-stall/core";
import { useLiveQuery } from "dexie-react-hooks";
import type { RuntimeProps, UnifiedCollectionType } from "@use-stall/types";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const to_id_array = (input: string): string[] => {
  return input
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
};

const to_safe_id_array = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
};

const build_metadata = () => {
  const now = new Date().toISOString();
  return {
    stall_offline_id: "",
    stall_offline_created_at: now,
    stall_offline_updated_at: now,
    stall_offline_deleted_at: "",
  };
};

const ManageCollectionPage = ({ stall }: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();
  const collection_id = search_params.get("id") ?? "";
  const is_edit_mode = collection_id.length > 0;

  const existing_collection = useLiveQuery(
    () =>
      is_edit_mode ? local_db.collections.get(collection_id as never) : undefined,
    [collection_id, is_edit_mode],
  ) as UnifiedCollectionType | undefined;

  const [name, set_name] = React.useState("");
  const [description, set_description] = React.useState("");
  const [thumbnail, set_thumbnail] = React.useState("");
  const [linked_products, set_linked_products] = React.useState("");
  const [linked_categories, set_linked_categories] = React.useState("");
  const [saving, set_saving] = React.useState(false);
  const [error_message, set_error_message] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!existing_collection) return;

    set_name(existing_collection.name ?? "");
    set_description(existing_collection.description ?? "");
    set_thumbnail(existing_collection.thumbnail ?? "");
    set_linked_products(to_safe_id_array(existing_collection.linked_products).join(", "));
    set_linked_categories(to_safe_id_array(existing_collection.linked_categories).join(", "));
  }, [existing_collection]);

  const handle_submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const clean_name = name.trim();
    if (!clean_name) {
      set_error_message("Collection name is required.");
      return;
    }

    set_saving(true);
    set_error_message(null);

    try {
      const now = new Date().toISOString();
      const parsed_product_ids = to_id_array(linked_products);
      const parsed_category_ids = to_id_array(linked_categories);

      if (is_edit_mode && existing_collection) {
        await collections.update({
          sdk: stall,
          id: existing_collection.id,
          data: {
            name: clean_name,
            description: description.trim(),
            thumbnail: thumbnail.trim(),
            linked_products: parsed_product_ids,
            linked_categories: parsed_category_ids,
            lastUpdatedAt: now,
          },
        });

        navigate(`/extensions/collections/view-collection?id=${existing_collection.id}`);
        return;
      }

      const id = generate_offline_id("collections");
      const payload: UnifiedCollectionType = {
        id,
        name: clean_name,
        description: description.trim(),
        thumbnail: thumbnail.trim(),
        metadata: build_metadata(),
        linked_products: parsed_product_ids,
        linked_categories: parsed_category_ids,
        createAt: now,
        lastUpdatedAt: now,
      };

      await collections.create({
        sdk: stall,
        data: payload,
      });

      navigate(`/extensions/collections/view-collection?id=${id}`);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save collection";
      set_error_message(message);
    } finally {
      set_saving(false);
    }
  };

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="manage-collection"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-3xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <section className="mt-3 rounded-xl border border-border bg-background p-4">
          <h1 className="text-lg font-semibold">
            {is_edit_mode ? "Update Collection" : "Create Collection"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Define collection details and link products/categories.
          </p>

          <form onSubmit={handle_submit} className="mt-4 grid gap-4">
            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">Name</span>
              <input
                value={name}
                onChange={(event) => set_name(event.target.value)}
                placeholder="Collection name"
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Description
              </span>
              <textarea
                value={description}
                onChange={(event) => set_description(event.target.value)}
                placeholder="Short description"
                className="min-h-24 rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Thumbnail URL
              </span>
              <input
                value={thumbnail}
                onChange={(event) => set_thumbnail(event.target.value)}
                placeholder="https://..."
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Linked Product IDs
              </span>
              <textarea
                value={linked_products}
                onChange={(event) => set_linked_products(event.target.value)}
                placeholder="Comma-separated product ids"
                className="min-h-20 rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Linked Category IDs
              </span>
              <textarea
                value={linked_categories}
                onChange={(event) => set_linked_categories(event.target.value)}
                placeholder="Comma-separated category ids"
                className="min-h-20 rounded-md border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            {error_message && (
              <p className="text-sm text-destructive">{error_message}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-70"
            >
              {saving
                ? is_edit_mode
                  ? "Updating..."
                  : "Creating..."
                : is_edit_mode
                  ? "Update Collection"
                  : "Create Collection"}
            </button>
          </form>
        </section>
      </div>
    </motion.div>
  );
};

export default React.memo(ManageCollectionPage);
