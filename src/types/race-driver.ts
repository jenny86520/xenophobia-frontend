import type { CosmeticLook } from "@/types/cosmetic";

/**
 * What the backend sends with every Assetto Corsa row that stands for a driver (spec race-driver-display
 * 車手列的外觀來源): the equipped looks of an active member, three nulls for one wearing nothing, and
 * `member: false` (with nulls) for a driver who is no member. Older backends send none of it.
 */
export type DriverLooks = {
  member?: boolean;
  memberTitle?: CosmeticLook | null;
  frame?: CosmeticLook | null;
  helmet?: CosmeticLook | null;
};
