import React from "react";
import { motion } from "framer-motion";
import { host } from "@use-stall/extensions/host";
import type {
  RuntimeProps,
  UnifiedCategoryType,
  UnifiedCollectionType,
  UnifiedInventoryItemType,
  UnifiedProductType,
  UnifiedVariantsType,
} from "@use-stall/types";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  capitalize_words,
  format_currency,
  product_price,
  safe_to_string,
  sum_stock,
  to_string_array,
} from "./utils";

const { db, session, useLiveQuery } = host;

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const get_initial_tab = (tab_query: string | null) => {
  if (tab_query === "products") return "products";
  if (tab_query === "categories") return "categories";
  return "overview";
};

const ViewCollectionPage = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();

  const collection_id = search_params.get("id") ?? "";
  const tab_query = search_params.get("tab");
  const [active_tab, set_active_tab] = React.useState<string>(() =>
    get_initial_tab(tab_query),
  );

  React.useEffect(() => {
    set_active_tab(get_initial_tab(tab_query));
  }, [tab_query]);

  const collection = useLiveQuery(
    () => db.collections.get(collection_id),
    [collection_id],
  ) as UnifiedCollectionType | undefined;

  const linked_product_ids = React.useMemo(
    () => to_string_array(collection?.linked_products),
    [collection?.linked_products],
  );

  const linked_products = useLiveQuery(
    async () => {
      if (linked_product_ids.length > 0) {
        return (await db.products
          .where("id")
          .anyOf(linked_product_ids)
          .toArray()) as UnifiedProductType[];
      }

      const all_products = (await db.products.toArray()) as UnifiedProductType[];
      return all_products.filter((product) =>
        to_string_array(product.collections).includes(collection_id),
      );
    },
    [collection_id, linked_product_ids.join(",")],
    [],
  ) as UnifiedProductType[];

  const product_ids = linked_products.map((product) => product.id);

  const variants = useLiveQuery(
    () => {
      if (!product_ids.length) return Promise.resolve([]);
      return db.variants.where("product_id").anyOf(product_ids).toArray();
    },
    [product_ids.join(",")],
    [],
  ) as UnifiedVariantsType[];

  const levels = useLiveQuery(
    () => {
      if (!product_ids.length) return Promise.resolve([]);
      return db.inventory_levels.where("product_id").anyOf(product_ids).toArray();
    },
    [product_ids.join(",")],
    [],
  ) as UnifiedInventoryItemType[];

  const location = session.location()?.id ?? "";
  const currency = session.currency() || base_currency || "USD";

  const linked_category_ids = React.useMemo(
    () => to_string_array(collection?.linked_categories),
    [collection?.linked_categories],
  );

  const linked_categories = useLiveQuery(
    async () => {
      if (!linked_category_ids.length) return [];
      return (await db.categories
        .where("id")
        .anyOf(linked_category_ids)
        .toArray()) as UnifiedCategoryType[];
    },
    [linked_category_ids.join(",")],
    [],
  ) as UnifiedCategoryType[];

  if (!collection_id) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">
          Missing collection id in route. Open a collection from Lookup.
        </p>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">Loading collection details...</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="view-collection"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-4xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <div className="mt-3 grid gap-4">
          <section className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-start gap-4">
              {collection.thumbnail ? (
                <img
                  src={collection.thumbnail}
                  alt={collection.name}
                  className="h-20 w-20 shrink-0 rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="h-20 w-20 shrink-0 rounded-lg border border-border bg-muted flex items-center justify-center text-xs text-muted-foreground">
                  No image
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold break-words">{collection.name}</h1>
                <p className="mt-1 text-sm text-muted-foreground break-words">
                  {collection.description || "No description provided"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-border px-2 py-1">
                    Linked Products: {linked_products.length}
                  </span>
                  <span className="rounded-md border border-border px-2 py-1">
                    Linked Categories: {linked_categories.length}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => set_active_tab("overview")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "overview"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("products")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "products"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Linked Products
              </button>
              <button
                type="button"
                onClick={() => set_active_tab("categories")}
                className={`h-8 rounded-md px-3 text-xs font-medium ${
                  active_tab === "categories"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                Linked Categories
              </button>
            </div>

            {active_tab === "overview" && (
              <div className="grid gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Collection ID</span>
                  <span className="font-medium break-all">{collection.id}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{collection.name}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Description</span>
                  <span className="font-medium text-right">
                    {safe_to_string(collection.description)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">{safe_to_string(collection.updated_at)}</span>
                </div>
              </div>
            )}

            {active_tab === "products" && (
              <div className="grid gap-2">
                {linked_products.length > 0 ? (
                  linked_products.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-md border border-border p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold break-words">{product.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format_currency(
                            product_price(
                              variants.filter((variant) => variant.product_id === product.id),
                              location,
                            )?.price,
                            currency,
                          )}
                        </p>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
                        <span>Brand: {safe_to_string(product.brand)}</span>
                        <span>Type: {capitalize_words(product.type)}</span>
                        <span>Status: {capitalize_words(product.status)}</span>
                        <span>In Stock: {sum_stock(levels.filter((level) => level.product_id === product.id))}</span>
                      </div>

                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/extensions/products/view-product?id=${product.id}`)
                          }
                          className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                        >
                          View Product
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No products linked to this collection.
                  </p>
                )}
              </div>
            )}

            {active_tab === "categories" && (
              <div className="grid gap-2">
                {linked_categories.length > 0 ? (
                  linked_categories.map((category) => (
                    <div
                      key={category.id}
                      className="rounded-md border border-border p-3 text-sm"
                    >
                      <p className="font-semibold break-words">{category.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground break-words">
                        {safe_to_string(category.description)}
                      </p>

                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/extensions/categories/view-category?id=${category.id}`)
                          }
                          className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                        >
                          View Category
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No categories linked to this collection.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(ViewCollectionPage);
