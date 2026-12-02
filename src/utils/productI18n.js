// Локализация каталога товаров SAVIO (uz латиница, en, ru)
const CATEGORIES_I18N = {
  "Электроника": { uz: "Elektronika", en: "Electronics" },
  "Аксессуары": { uz: "Aksessuarlar", en: "Accessories" },
  "Одежда": { uz: "Kiyim-kechak", en: "Apparel" },
  "Дом": { uz: "Uy uchun", en: "Home" },
};

const PRODUCTS_I18N = {
  1: {
    uz: {
      title: "Simsiz quloqchinlar",
      description: "38 dB gacha faol shovqinni bekor qiluvchi, xotira effektli yumshoq yostiqchalar va 36 soatgacha avtonom ishlashga ega SAVIO Studio to'liq o'lchamli simsiz quloqchinlari.",
    },
    en: {
      title: "Wireless Headphones",
      description: "SAVIO Studio over-ear wireless headphones with up to 38 dB active noise cancellation, memory-foam ear cushions, and up to 36 hours of battery life.",
    },
  },
  2: {
    uz: {
      title: "Portativ akkumulyator 10 000 mA·soat",
      description: "Power Delivery 22.5 Vt qo'llab-quvvatlovchi mat alyuminiy korpusdagi ixcham tashqi akkumulyator. Bir vaqtda ikki qurilmani zaryadlash va aniq LED-indikator.",
    },
    en: {
      title: "Power Bank 10,000 mAh",
      description: "Compact matte aluminum power bank supporting 22.5W Power Delivery. Simultaneous dual-device charging with LED battery indicator.",
    },
  },
  3: {
    uz: {
      title: "Shahar ryukzagi",
      description: "Namlikka chidamli Oxford 900D matodan tayyorlangan 20 litrli minimalistik shahar ryukzagi. 16 dyuymgacha noutbuk uchun yumshoq bo'lim va yashirin cho'ntak.",
    },
    en: {
      title: "Urban Backpack",
      description: "Minimalist 20L city backpack made from water-resistant Oxford 900D fabric. Padded 16-inch laptop compartment and hidden back pocket.",
    },
  },
  4: {
    uz: {
      title: "Suv idishi 750 ml",
      description: "Ikki devorli vakuumli zanglamaydigan po'latdan yasalgan termo-idish. Ichimliklarni 24 soatgacha sovuq va 12 soatgacha issiq saqlaydi.",
    },
    en: {
      title: "Water Bottle 750 ml",
      description: "Double-wall vacuum-insulated stainless steel bottle. Keeps drinks cold for up to 24 hours and hot for up to 12 hours.",
    },
  },
  5: {
    uz: {
      title: "Bazaviy futbolka",
      description: "100% taralgan Supima paxtadan (240 g/m²) tikilgan to'g'ri bichimli premium futbolka. Ko'p yuvishdan keyin ham yoqa shaklini saqlaydi.",
    },
    en: {
      title: "Essential T-Shirt",
      description: "Heavyweight straight-fit t-shirt crafted from 100% combed Supima cotton (240 gsm). Holds collar shape wash after wash.",
    },
  },
  6: {
    uz: {
      title: "Oversayz xudi",
      description: "420 g/m² zichlikdagi premium uch ipli futordan tikilgan oversayz xudi. Qo'sh hajmli kapyushon va yumshoq ichki qoplama.",
    },
    en: {
      title: "Oversized Hoodie",
      description: "Iconic oversized hoodie made from heavyweight 420 gsm French terry cotton. Double-lined hood and soft brushed interior.",
    },
  },
  7: {
    uz: {
      title: "Keramik krujka",
      description: "Mat grafit sirlangan va oltin hoshiyali 350 ml mualliflik keramik krujkasi. Qalin devorlar qahva yoki choy haroratini uzoq saqlaydi.",
    },
    en: {
      title: "Ceramic Mug",
      description: "Artisan 350 ml ceramic mug with matte graphite glaze and gold rim. Thick walls keep coffee or tea warm longer.",
    },
  },
  8: {
    uz: {
      title: "Stol lampasi",
      description: "Sensorli dimmer va uchta rang harorati rejimiga (3000K–5500K) ega dizaynerlik LED lampasi. Yuqori CRI > 92 ko'zlarni charchatmaydi.",
    },
    en: {
      title: "Desk Lamp",
      description: "Designer LED lamp with touch dimmer and three color temperature modes (3000K–5500K). High CRI > 92 protects your eyes.",
    },
  },
  9: {
    uz: {
      title: "SAVIO Pulse aqlli soati",
      description: "1,45\" AMOLED ekran, yurak urishi, uyqu va qon kislorodi monitoringi, GPS hamda 7 kungacha avtonom ishlashga ega aqlli soat.",
    },
    en: {
      title: "SAVIO Pulse Smartwatch",
      description: "Smartwatch with 1.45\" AMOLED display, heart rate, sleep & SpO2 tracking, GPS, and up to 7 days of battery life.",
    },
  },
  10: {
    uz: {
      title: "SAVIO Wave portativ kolonka",
      description: "360° hajmli tovush, 20 Vt quvvat va 12 soatlik ish vaqtiga ega suvdan himoyalangan Bluetooth-kolonka (IP67).",
    },
    en: {
      title: "SAVIO Wave Portable Speaker",
      description: "Waterproof IP67 Bluetooth speaker with 360° sound, 20W output, and 12-hour battery life. Pairs in stereo.",
    },
  },
  11: {
    uz: {
      title: "75% mexanik klaviatura",
      description: "Tez almashtiriladigan svitchlar, iliq yoritish, alyuminiy ramka va Bluetooth / USB-C ulanishga ega ixcham 75% klaviatura.",
    },
    en: {
      title: "75% Mechanical Keyboard",
      description: "Compact 75% hot-swappable mechanical keyboard with warm backlight, aluminum frame, PBT keycaps, and Bluetooth / USB-C.",
    },
  },
  12: {
    uz: {
      title: "SAVIO Air simsiz sichqoncha",
      description: "Tinch tugmali, 12 000 DPI sensorli va 3 ta qurilmaga ulanadigan yengil ergonomik sichqoncha. Bir zaryad 60 kunga yetadi.",
    },
    en: {
      title: "SAVIO Air Wireless Mouse",
      description: "Lightweight ergonomic mouse with silent switches, 12,000 DPI sensor, triple-device pairing, and 60-day battery life.",
    },
  },
  13: {
    uz: {
      title: "Charm hamyon",
      description: "RFID himoyasi, 8 ta karta bo'limi va kupyura cho'ntagiga ega tabiiy charmdan ishlangan yupqa hamyon.",
    },
    en: {
      title: "Leather Wallet",
      description: "Slim vegetable-tanned genuine leather wallet with RFID protection, 8 card slots, and cash compartment.",
    },
  },
  14: {
    uz: {
      title: "Quyoshdan himoya ko'zoynagi",
      description: "Oltin tusli yengil metall ramka va UV400 polyarizatsiyalangan linzalar. To'plamda qattiq g'ilof va salfetka.",
    },
    en: {
      title: "Sunglasses",
      description: "Lightweight gold-tone metal frame with polarized UV400 lenses. Includes hard case and cleaning cloth.",
    },
  },
  15: {
    uz: {
      title: "Suv o'tkazmaydigan vetrovka",
      description: "10 000 mm membranali, yelimlashgan chokli va yoqaga yashirinadigan kapyushonli yengil vetrovka.",
    },
    en: {
      title: "Waterproof Windbreaker",
      description: "Lightweight windbreaker with 10,000 mm membrane, taped seams, and stowable hood. Packs into its own pocket.",
    },
  },
  16: {
    uz: {
      title: "Kashtali kepka",
      description: "Yumshoq shaklli paxtali kepka, sozlanadigan tasma va old qismida oltin rangli nafis kashta.",
    },
    en: {
      title: "Embroidered Cap",
      description: "Cotton cap with soft crown, adjustable strap, and crisp gold embroidery on the front panel.",
    },
  },
  17: {
    uz: {
      title: "Jun pled",
      description: "Grafit rangdagi merinos juni va paxtadan to'qilgan yumshoq pled. Qishda isitadi va badanga yoqimli.",
    },
    en: {
      title: "Wool Blanket",
      description: "Soft merino wool and cotton blend blanket in graphite tone. Warm for winter and gentle on skin.",
    },
  },
  18: {
    uz: {
      title: "Aromadiffuzor",
      description: "Sokin purkash, iliq yoritish va avtomatik o'chish funksiyasiga ega ultratovushli aromadiffuzor (300 ml).",
    },
    en: {
      title: "Aroma Diffuser",
      description: "Ultrasonic 300 ml diffuser with whisper-quiet mist, warm ambient lighting, and auto shut-off.",
    },
  },
};

export function localizeCategory(cat, lang) {
  if (!lang || lang === "ru") return cat;
  return CATEGORIES_I18N[cat]?.[lang] || cat;
}

export function localizeProduct(product, lang) {
  if (!product || !lang || lang === "ru") return product;
  const entry = PRODUCTS_I18N[Number(product.id)]?.[lang];
  return {
    ...product,
    title: entry?.title || product.title,
    description: entry?.description || product.description,
    category: localizeCategory(product.category, lang),
    originalCategory: product.category,
  };
}
