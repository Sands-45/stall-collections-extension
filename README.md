# Stall Collections Extension

This extension provides collection lookup, collection details, and collection create/update flows in Stall Flex.

## What It Supports
- Lookup list of collections from local source (`collections`).
- View collection details.
- View linked products and linked categories.
- Create collection.
- Update collection.

## Lookup Actions
- `Create Collection`
- `View Collection`
- `View Linked Products`
- `Edit Collection`

## Routes
- `/extensions/collections/view-collection?id=<collection_id>`
- `/extensions/collections/view-collection?id=<collection_id>&tab=products`
- `/extensions/collections/view-collection?id=<collection_id>&tab=categories`
- `/extensions/collections/manage-collection`
- `/extensions/collections/manage-collection?id=<collection_id>`

## Commands
```bash
bun install
bun run dev
bun run check
bun run build
```
