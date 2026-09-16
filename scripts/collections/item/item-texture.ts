import itemNumericalIds from "./item-numerical-ids.json";
import itemOverrides from "./item-overrides";
import type { ItemTypes } from "@minecraft/server";
import { UNKNOWN_TEXTURE } from "../../ui/shared-textures";

type ItemIdWithKnownNumericalId = keyof typeof itemNumericalIds;
type ItemIdWithOverride = keyof typeof itemOverrides;

export const VANILLA_MAX_ID_WITHOUT_MODIFICATION = 851;
export const MAX_CUSTOM_ITEM_SHIFT = 2418 - VANILLA_MAX_ID_WITHOUT_MODIFICATION;

/**
 * translates an item id string to a renderable value
 * @param itemId the `minecraft:some_id` id string
 * @param enchanted whether the item should show as enchanted (sets the 32768 bit flag)
 * @param customItemCount number of custom items registered before this add-on's items
 * @returns
 *   - the unknown texture value if the item id namespace is not 'minecraft:'
 *   - the texture path if there is a texture override defined for the item id
 *   - the internal runtime numeric ID
 */
export function getItemTexture(itemId: string, enchanted = false, customItemCount = NaN): string | number {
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

  if (baseItemId in itemNumericalIds) {
    const id = itemNumericalIds[baseItemId as ItemIdWithKnownNumericalId];
    if (id > VANILLA_MAX_ID_WITHOUT_MODIFICATION && isNaN(customItemCount)) {
      throw new Error(
        `Cannot compute a runtime numeric ID for ${itemId}(${id}) without knowing how many custom items exist.`
      );
    }

    return (
      (id + (id <= VANILLA_MAX_ID_WITHOUT_MODIFICATION ? 0 : Math.min(customItemCount, MAX_CUSTOM_ITEM_SHIFT))) *
        65536 +
      (enchanted ? 32768 : 0)
    );
  }

  return UNKNOWN_TEXTURE;
}