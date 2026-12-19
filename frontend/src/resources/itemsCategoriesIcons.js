import { useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";

// Use the react icons name here
const itemIconsCategories = [
  {
    id: "default-icons",
    icons: ["MdDryCleaning", "GiHanger", "PiCoatHanger", "PiCoatHangerBold", "PiCoatHangerDuotone", "PiCoatHangerFill", "PiCoatHangerLight",
      "BiBasket", "BsBasket", "BsBasket2", "BsBasket2Fill", "BsBasket3Fill", "MdIron", "MdOutlineIron", "TbIroning2",
      "GiClothes", "GiClothesline", "GiLoincloth", "GiRolledCloth", "TbClothesRack", "GiClothespin",
      "PiShirtFoldedFill", "FaTshirt", "GiDress", "GiAmpleDress", "GiTankTop", "TbJacket", "GiLabCoat", "FaUserTie", "TbTie",
      "IoIosBowtie", "PiHoodieLight", "FaVest", "PiPantsLight", "GiShorts", "GiUnderwearShorts", "GiSkirt", "GiWinterHat", "FaRedhat", "GiBilledCap",
      "FaGraduationCap", "GiWinterGloves", "GiRobe", "MdCurtains", "BiSolidBlanket", "GiPillow", "FaShoppingBag", "MdShoppingBag", "BsBackpack3", "GiBelt",
      "GiRunningShoe", "PiBoot", "GiLeatherBoot", "GiTowel"
    ],
  },
  {
    id: "shirt",
    translationKeys: ["dccove.item.icon.search.shirt.singular.label", "dccove.item.icon.search.shirt.plural.label"],
    icons: ["PiShirtFolded", "PiShirtFoldedDuotone", "PiShirtFoldedFill", "PiShirtFoldedLight", "PiShirtFoldedThin", "RiShirtFill", "RiShirtLine", "GiPoloShirt"]
  },
  {
    id: "tshirt",
    translationKeys: ["dccove.item.icon.search.tshirt.singular.label", "dccove.item.icon.search.tshirt.plural.label",
      "dccove.item.icon.search.polo.singular.label", "dccove.item.icon.search.polo.plural.label"
    ],
    icons: ["PiTShirt", "PiTShirtBold", "PiTShirtDuotone", "PiTShirtFill", "PiTShirtLight", "PiTShirtThin", "FaTshirt", "FaShirt", "IoMdShirt", "IoShirt", "IoShirtOutline",
      "IoIosShirt", "LuShirt", "TbShirtSport", "GiPoloShirt", "GiTShirt", "RiTShirt2Fill", "RiTShirt2Line", "RiTShirtFill", "RiTShirtLine", "BiSolidTShirt", "TbShirt", "TbShirtFilled"]
  },
  {
    id: "dress",
    translationKeys: ["dccove.item.icon.search.dress.singular.label", "dccove.item.icon.search.dress.plural.label",
      "dccove.item.icon.search.tunic.singular.label", "dccove.item.icon.search.tunic.plural.label"
    ],
    icons: ["GiDress", "GiLargeDress", "PiDress", "PiDressBold", "PiDressDuotone", "PiDressFill", "PiDressLight", "PiDressThin", "GiAmpleDress", "GiTravelDress"]
  },
  {
    id: "gown",
    translationKeys: ["dccove.item.icon.search.gown.singular.label", "dccove.item.icon.search.gown.plural.label",
      "dccove.item.icon.search.wedding.dress.singular.label", "dccove.item.icon.search.wedding.dress.plural.label"
    ],
    icons: ["GiAmpleDress", "GiLargeDress", "GiDress"]
  },
  {
    id: "top",
    translationKeys: [
      "dccove.item.icon.search.top.singular.label", "dccove.item.icon.search.top.plural.label",
      "dccove.item.icon.search.tanktop.singular.label", "dccove.item.icon.search.tanktop.plural.label",
    ],
    icons: ["GiTankTop", "GiSleevelessTop"]
  },
  {
    id: "jacket",
    translationKeys: ["dccove.item.icon.search.jacket.singular.label", "dccove.item.icon.search.jacket.plural.label"],
    icons: ["TbJacket", "GiSleevelessJacket", "GiMonclerJacket"]
  },
  {
    id: "coat",
    translationKeys: ["dccove.item.icon.search.coat.singular.label", "dccove.item.icon.search.coat.plural.label"],
    icons: ["GiLabCoat", "GiPirateCoat"]
  },
  {
    id: "suit",
    translationKeys: ["dccove.item.icon.search.suit.singular.label", "dccove.item.icon.search.suit.plural.label",
      "dccove.item.icon.search.tuxedo.singular.label", "dccove.item.icon.search.tuxedo.plural.label",
      "dccove.item.icon.search.blazer.singular.label", "dccove.item.icon.search.blazer.plural.label"
    ],
    icons: ["FaUserTie", "FaUserTie", "ImUserTie"]
  },
  {
    id: "tie",
    translationKeys: ["dccove.item.icon.search.tie.singular.label", "dccove.item.icon.search.tie.plural.label"],
    icons: ["FaBlackTie", "GiTie", "TbTie", "LiaBlackTie"]
  },
  {
    id: "bow-tie",
    translationKeys: ["dccove.item.icon.search.bow.tie.singular.label", "dccove.item.icon.search.bow.tie.plural.label"],
    icons: ["IoIosBowtie", "IoMdBowtie", "GiBowTie", "GiBowTieRibbon"]
  },
  {
    id: "hoodie",
    translationKeys: ["dccove.item.icon.search.hoodie.singular.label", "dccove.item.icon.search.hoodie.plural.label"],
    icons: ["PiHoodie", "PiHoodieBold", "PiHoodieDuotone", "PiHoodieFill", "PiHoodieLight", "PiHoodieThin", "GiHoodie"]
  },
  {
    id: "vest",
    translationKeys: ["dccove.item.icon.search.vest.singular.label", "dccove.item.icon.search.vest.plural.label"],
    icons: ["FaVest", "FaVestPatches", "GiKevlarVest", "GiLeatherVest", "GiArmorVest"]
  },
  {
    id: "pants",
    translationKeys: ["dccove.item.icon.search.pant.singular.label", "dccove.item.icon.search.pant.plural.label",
      "dccove.item.icon.search.trouser.singular.label", "dccove.item.icon.search.trouser.plural.label",
      "dccove.item.icon.search.jean.singular.label", "dccove.item.icon.search.jean.plural.label"
    ],
    icons: ["PiPants", "PiPantsBold", "PiPantsDuotone", "PiPantsFill", "PiPantsLight", "PiPantsThin", "GiTrousers"]
  },
  {
    id: "short",
    translationKeys: ["dccove.item.icon.search.short.singular.label", "dccove.item.icon.search.short.plural.label"],
    icons: ["GiShorts"]
  },
  {
    id: "underwear",
    translationKeys: ["dccove.item.icon.search.underwear.singular.label", "dccove.item.icon.search.underwear.plural.label"],
    icons: ["GiUnderwearShorts", "GiUnderwear"]
  },
  {
    id: "skirt",
    translationKeys: ["dccove.item.icon.search.skirt.singular.label", "dccove.item.icon.search.skirt.plural.label"],
    icons: ["GiSkirt", "GiMetalSkirt"]
  },
  {
    id: "hat",
    translationKeys: ["dccove.item.icon.search.hat.singular.label", "dccove.item.icon.search.hat.plural.label",
      "dccove.item.icon.search.toque.singular.label", "dccove.item.icon.search.toque.plural.label",
    ],
    icons: ["GiWinterHat", "FaHatCowboy", "FaHatCowboySide", "FaHatWizard", "FaPiedPiperHat", "FaRedhat", "GiCaptainHatProfile", "GiCorkHat", "GiFlowerHat", "GiOutbackHat", "FaHardHat"]
  },
  {
    id: "cap",
    translationKeys: ["dccove.item.icon.search.cap.singular.label", "dccove.item.icon.search.cap.plural.label"],
    icons: ["GiBilledCap", "PiBaseballCap", "PiBaseballCapBold", "PiBaseballCapFill", "PiBaseballCapDuotone",
      "PiBaseballCapLight", "PiBaseballCapThin", "FaGraduationCap", "PiGraduationCap", "PiGraduationCapFill", "PiGraduationCapLight"]
  },
  {
    id: "glove",
    translationKeys: ["dccove.item.icon.search.glove.singular.label", "dccove.item.icon.search.glove.plural.label"],
    icons: ["GiGloves", "GiWinterGloves", "PiBoxingGlove", "PiBoxingGloveBold", "PiBoxingGloveDuotone", "PiBoxingGloveFill", "PiBoxingGloveLight", "PiBoxingGloveThin", "GiBaseballGlove"]
  },
  {
    id: "curtain",
    translationKeys: ["dccove.item.icon.search.curtain.singular.label", "dccove.item.icon.search.curtain.plural.label",
      "dccove.item.icon.search.drape.singular.label", "dccove.item.icon.search.drape.plural.label",
      "dccove.item.icon.search.blind.singular.label", "dccove.item.icon.search.blind.plural.label"
    ],
    icons: ["MdCurtains", "MdCurtainsClosed", "MdOutlineCurtains", "MdOutlineCurtainsClosed", "GiTheaterCurtains"]
  },
  {
    id: "blanket",
    translationKeys: ["dccove.item.icon.search.blanket.singular.label", "dccove.item.icon.search.blanket.plural.label",
      "dccove.item.icon.search.duvet.singular.label", "dccove.item.icon.search.duvet.plural.label",
      "dccove.item.icon.search.quilt.singular.label", "dccove.item.icon.search.quilt.plural.label",
      "dccove.item.icon.search.comforter.singular.label", "dccove.item.icon.search.comforter.plural.label"
    ],
    icons: ["BiBlanket", "BiSolidBlanket"]
  },
  {
    id: "pillow",
    translationKeys: ["dccove.item.icon.search.pillow.singular.label", "dccove.item.icon.search.pillow.plural.label"],
    icons: ["GiPillow", "TbPillow"]
  },
  {
    id: "sleeping-bag",
    translationKeys: ["dccove.item.icon.search.sleeping.bag.singular.label", "dccove.item.icon.search.sleeping.bag.plural.label"],
    icons: ["GiSleepingBag"]
  },
  {
    id: "rug",
    translationKeys: ["dccove.item.icon.search.rug.singular.label", "dccove.item.icon.search.rug.plural.label",
      "dccove.item.icon.search.carpet.singular.label", "dccove.item.icon.search.carpet.plural.label"
    ],
    icons: ["FaRug", "PiRug", "PiRugBold", "PiRugDuotone", "PiRugFill", "PiRugLight", "PiRugThin"]
  },
  {
    id: "robe",
    translationKeys: ["dccove.item.icon.search.robe.singular.label", "dccove.item.icon.search.robe.plural.label"],
    icons: ["GiRobe"]
  },
  {
    id: "flag",
    translationKeys: ["dccove.item.icon.search.flag.singular.label", "dccove.item.icon.search.flag.plural.label"],
    icons: ["FaFlag", "FaFlagCheckered", "FaFlagUsa", "FaFontAwesomeFlag", "FaRegFlag", "IoFlagSharp"]
  },
  {
    id: "bag",
    translationKeys: ["dccove.item.icon.search.bag.singular.label", "dccove.item.icon.search.bag.plural.label",
      "dccove.item.icon.search.handbag.singular.label", "dccove.item.icon.search.handbag.plural.label",
      "dccove.item.icon.search.purse.singular.label", "dccove.item.icon.search.purse.plural.label"
    ],
    icons: ["FaShoppingBag", "FaBagShopping", "IoBag", "IoBagHandle", "IoBagHandleOutline", "IoBagHandleSharp", "IoBagOutline", "IoBagSharp", "MdOutlineShoppingBag",
      "MdShoppingBag", "GiBeachBag", "GiGymBag", "GiHandBag", "BsFillHandbagFill", "BsHandbag", "BsHandbagFill"
    ]
  },
  {
    id: "backpack",
    translationKeys: ["dccove.item.icon.search.backpack.singular.label", "dccove.item.icon.search.backpack.plural.label",
      "dccove.item.icon.search.knapsack.singular.label", "dccove.item.icon.search.knapsack.plural.label"
    ],
    icons: ["MdBackpack", "MdOutlineBackpack", "LuBackpack", "GiBackpack", "GiLightBackpack", "BsBackpack", "BsBackpack2", "BsBackpack2Fill", "BsBackpack3",
      "BsBackpack3Fill", "BsBackpack4", "BsBackpack4Fill", "BsBackpackFill", "BsFillBackpackFill", "PiBackpack", "PiBackpackBold", "PiBackpackDuotone",
      "PiBackpackFill", "PiBackpackLight", "PiBackpackThin"
    ]
  },
  {
    id: "belt",
    translationKeys: ["dccove.item.icon.search.belt.singular.label", "dccove.item.icon.search.belt.plural.label"],
    icons: ["GiBelt", "GiBeltArmor", "GiBeltBuckles", "GiBlackBelt", "PiBelt", "PiBeltBold", "PiBeltDuotone", "PiBeltFill", "PiBeltLight", "PiBeltThin"]
  },
  {
    id: "shoe",
    translationKeys: ["dccove.item.icon.search.shoe.singular.label", "dccove.item.icon.search.shoe.plural.label"],
    icons: ["GiConverseShoe", "GiRunningShoe", "GiSonicShoes", "TbShoe"]
  },
  {
    id: "boot",
    translationKeys: ["dccove.item.icon.search.boot.singular.label", "dccove.item.icon.search.boot.plural.label"],
    icons: ["GiBoots", "GiChelseaBoot", "GiCowboyBoot", "GiFurBoot", "GiLeatherBoot", "GiRubberBoot", "GiSkiBoot", "GiSteeltoeBoots", "GiTabiBoot", "PiBoot",
      "PiBootBold", "PiBootDuotone", "PiBootFill", "PiBootLight", "PiBootThin"
    ]
  },
  {
    id: "towel",
    translationKeys: ["dccove.item.icon.search.towel.singular.label", "dccove.item.icon.search.towel.plural.label"],
    icons: ["GiTowel", "PiTowel", "PiTowelBold", "PiTowelDuotone", "PiTowelFill", "PiTowelLight", "PiTowelThin"]
  },
  
];

export function useItemIconsSearch() {
  const { t, i18n } = useTranslation();

  const { lookup, defaultIcons } = useMemo(() => {
    const map = new Map();
    let defaults = [];
    itemIconsCategories.forEach((category) => {
      if (category.id === "default-icons") {
        defaults = category.icons;
      }
      (category.translationKeys || []).forEach((key) => {
        const translated = t(key, { lng: i18n.language })
          .toLocaleLowerCase(i18n.language)
          .trim();
        const existing = map.get(translated) || [];
        map.set(translated, [...existing, ...category.icons]);
      });
    });
    return {
      lookup: map,
      defaultIcons: defaults,
    };
  }, [i18n.language, t]);

  const getIconsForSearchTerm = useCallback((searchTerm = "") => {
    if (!searchTerm.trim()) {
      return defaultIcons;
    }
    const foundIcons = new Set();
    const terms = searchTerm.toLocaleLowerCase(i18n.language).trim().split(/\s+/);
    terms.forEach((term) => {
      for (const [key, icons] of lookup.entries()) {
        if (key.startsWith(term)) {
          icons.forEach((icon) => foundIcons.add(icon));
        }
      }
    });
    return foundIcons.size > 0 ? [...foundIcons] : defaultIcons;
  }, [lookup, defaultIcons]);

  return getIconsForSearchTerm;
}