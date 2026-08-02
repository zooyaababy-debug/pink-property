/**
 * Curated Unsplash photo pools. Every consumer renders through
 * <SmartImage/>, which falls back to a brand gradient if a remote image
 * fails — so a dead id degrades gracefully instead of breaking the layout.
 */

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

export const RESIDENTIAL_IMAGES = [
  u("photo-1580587771525-78b9dba3b914"),
  u("photo-1568605114967-8130f3a36994"),
  u("photo-1570129477492-45c003edd2be"),
  u("photo-1512917774080-9991f1c4c750"),
  u("photo-1600596542815-ffad4c1539a9"),
  u("photo-1600585154340-be6161a56a0c"),
  u("photo-1613490493576-7fde63acd811"),
  u("photo-1600047509807-ba8f99d2cdde"),
  u("photo-1560518883-ce09059eeffa"),
  u("photo-1449844908441-8829872d2607"),
  u("photo-1502005229762-cf1b2da7c5d6"),
  u("photo-1493809842364-78817add7ffb"),
];

export const INTERIOR_IMAGES = [
  u("photo-1600607687939-ce8a6c25118c"),
  u("photo-1522708323590-d24dbb6b0267"),
  u("photo-1502672260266-1c1ef2d93688"),
  u("photo-1484154218962-a197022b5858"),
  u("photo-1600210492486-724fe5c67fb0"),
  u("photo-1600566753086-00f18fb6b3ea"),
  u("photo-1600585154526-990dced4db0d"),
  u("photo-1616486338812-3dadae4b4ace"),
  u("photo-1616594039964-ae9021a400a0"),
  u("photo-1631679706909-1844bbd07221"),
];

export const COMMERCIAL_IMAGES = [
  u("photo-1497366216548-37526070297c"),
  u("photo-1497366754035-f200968a6e72"),
  u("photo-1524758631624-e2822e304c36"),
  u("photo-1486406146926-c627a92ad1ab"),
  u("photo-1497215728101-856f4ea42174"),
  u("photo-1522202176988-66273c2fd55f"),
  u("photo-1541746972996-4e0b0f43e02a"),
  u("photo-1577412647305-991150c7d163"),
];

export const PROJECT_IMAGES = [
  u("photo-1545324418-cc1a3fa10c00", 1600),
  u("photo-1486325212027-8081e485255e", 1600),
  u("photo-1517048676732-d65bc937f952", 1600),
  u("photo-1487958449943-2429e8be8625", 1600),
  u("photo-1590725140246-20acdee442be", 1600),
  u("photo-1512699355324-f07e3106dae5", 1600),
];

export const CITY_IMAGES: Record<string, string> = {
  mumbai: u("photo-1570168007204-dfb528c6958f", 900),
  delhi: u("photo-1587474260584-136574528ed5", 900),
  bangalore: u("photo-1596176530529-78163a4f7af2", 900),
  pune: u("photo-1567157577867-05ccb1388e66", 900),
  hyderabad: u("photo-1600093463592-8e36ae95ef4d", 900),
  chennai: u("photo-1582510003544-4d00b7f74220", 900),
  gurugram: u("photo-1595939428309-13c0483c7d1e", 900),
  noida: u("photo-1523419409543-a5e549c1faa8", 900),
};

export const AVATARS = Array.from(
  { length: 12 },
  (_, i) => `https://i.pravatar.cc/240?img=${i * 5 + 3}`,
);

export const BLOG_IMAGES = [
  u("photo-1554469384-e58fac16e23a", 1000),
  u("photo-1560518883-ce09059eeffa", 1000),
  u("photo-1450101499163-c8848c66ca85", 1000),
  u("photo-1454165804606-c3d57bc86b40", 1000),
  u("photo-1560520653-9e0e4c89eb11", 1000),
  u("photo-1521791136064-7986c2920216", 1000),
  u("photo-1554224155-6726b3ff858f", 1000),
  u("photo-1591696205602-2f950c417cb9", 1000),
];

export const FLOOR_PLAN_IMAGES = [
  u("photo-1580587771525-78b9dba3b914", 800),
  u("photo-1503174971373-b1f69850bded", 800),
];

/** Deterministic pick so server and client renders agree. */
export function pick<T>(pool: T[], seed: number): T {
  return pool[Math.abs(seed) % pool.length];
}

export function pickMany<T>(pool: T[], seed: number, count: number): T[] {
  return Array.from({ length: count }, (_, i) => pick(pool, seed + i * 7));
}
