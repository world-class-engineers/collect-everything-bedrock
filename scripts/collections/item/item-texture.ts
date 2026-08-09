import itemNumericalIds from "./item-numerical-ids.json";
import itemNumericalIdsToggle from "./item-numerical-ids.toggle.json";
import itemOverrides from "./item-overrides";
import type { ItemTypes } from "@minecraft/server";
import { UNKNOWN_TEXTURE } from "../../ui/shared-textures";

type ItemIdWithKnownNumericalId = keyof typeof itemNumericalIds;
type ItemIdWithKnownNumericalIdToggle = keyof typeof itemNumericalIdsToggle;
type ItemIdWithOverride = keyof typeof itemOverrides;

export const VANILLA_MAX_ID_WITHOUT_MODIFICATION = 849;

// Experimental-toggle-only vanilla items. When fully enabled (both registered),
// they occupy slots 850 and 851 and push every subsequent vanilla ID up by 2.
// `item-numerical-ids.toggle.json` already accounts for this; the vanilla json
// does not contain these items.
export const EXPERIMENTAL_TOGGLE_ITEMS = ["minecraft:red_shrub", "minecraft:shelf_mushroom"] as const;

/**
 * Probes `ItemTypes` to determine whether the experimental toggle items are
 * present. Returns:
 *   - `fullyEnabled`: true iff both `red_shrub` and `shelf_mushroom` are
 *     registered. When true, the toggle id mapping should be used.
 *   - `count`: number of these items currently registered. When
 *     `fullyEnabled` is false and `count > 0`, vanilla items with json id
 *     >= 850 must be shifted up by `count` to reach their actual runtime slot.
 */
export function detectExperimentalItemState(itemTypes: typeof ItemTypes): {
  fullyEnabled: boolean;
  count: number;
} {
  const allIds = new Set(itemTypes.getAll().map((it) => it.id));
  let count = 0;
  for (const id of EXPERIMENTAL_TOGGLE_ITEMS) {
    if (allIds.has(id)) count++;
  }
  return { fullyEnabled: count === EXPERIMENTAL_TOGGLE_ITEMS.length, count };
}

/**
 * translates an item id string to a renderable value
 * @param itemId the `minecraft:some_id` id string
 * @param enchanted whether the item should show as enchanted (only used with a resolved numeric ID)
 * @param customItemCount number of custom items registered before this add-on's items
 * @param experimentalItemShift count of experimental-toggle vanilla items registered (red_shrub, shelf_mushroom); each one shifts vanilla ids >= 850 up by one. Should be 0 when `experimentalToggleEnabled` is true.
 * @param experimentalToggleEnabled true iff both experimental toggle items are registered; when true the toggle id mapping is consulted (which has the ids already shifted).
 * @returns
 *   - the unknown texture value if the item id namespace is not 'minecraft:'
 *   - the texture path if there is a texture override defined for the item id
 *   - the internal runtime numeric ID
 */
export function getItemTexture(
  itemId: string,
  enchanted = false,
  customItemCount = NaN,
  experimentalItemShift = 0,
  experimentalToggleEnabled = false
): string | number {
  const baseItemId = itemId.split("+")[0];
  if (!baseItemId.startsWith("minecraft:")) {
    return UNKNOWN_TEXTURE;
  }

  if (baseItemId in itemOverrides) {
    const overrideData = itemOverrides[baseItemId as ItemIdWithOverride];
    if (overrideData.texture) {
      return overrideData.texture;
    }
  }

  if (experimentalToggleEnabled && baseItemId in itemNumericalIdsToggle) {
    const jsonId = itemNumericalIdsToggle[baseItemId as ItemIdWithKnownNumericalIdToggle];
    return encode(jsonId, enchanted, customItemCount);
  }

  if (baseItemId in itemNumericalIds) {
    const jsonId = itemNumericalIds[baseItemId as ItemIdWithKnownNumericalId];
    const id = jsonId + (jsonId > VANILLA_MAX_ID_WITHOUT_MODIFICATION ? experimentalItemShift : 0);
    return encode(id, enchanted, customItemCount);
  }

  return UNKNOWN_TEXTURE;
}

function encode(id: number, enchanted: boolean, customItemCount: number): number {
  if (id > VANILLA_MAX_ID_WITHOUT_MODIFICATION && isNaN(customItemCount)) {
    throw new Error(`Cannot compute a runtime numeric ID for id ${id} without knowing how many custom items exist.`);
  }

  return (
    (id + (id <= VANILLA_MAX_ID_WITHOUT_MODIFICATION ? 0 : customItemCount)) *
      // these numbers were discovered by pure trial-and-error, and may change in future versions. Yuck.
      65536 +
    (enchanted ? 32768 : 0)
  );
}
