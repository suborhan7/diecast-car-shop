import type { Product } from "./types";

// The real-world car maker, read from the casting name. A product can set `make` in
// products.json to override this. Fantasy castings fall into "Originals".
const MAKES: [string, RegExp][] = [
  ["Aston Martin", /aston martin/i],
  ["Audi", /\baudi\b/i],
  ["BMW", /\bbmw\b/i],
  ["Chevrolet", /chevy|chevrolet|corvette|camaro/i],
  ["Dodge", /dodge|charger|challenger/i],
  ["Ferrari", /ferrari/i],
  ["Fiat", /\bfiat\b/i],
  ["Ford", /\bford\b|shelby|mustang|bronco/i],
  ["Honda", /honda|civic|nsx/i],
  ["Jaguar", /jaguar/i],
  ["Lamborghini", /lamborghini/i],
  ["Mazda", /mazda|rx-?7/i],
  ["McLaren", /mclaren/i],
  ["Mercedes-Benz", /mercedes|\bamg\b/i],
  ["Mitsubishi", /mitsubishi|lancer/i],
  ["Nissan", /nissan|skyline|datsun|\bgt-r\b|silvia/i],
  ["Pontiac", /pontiac|firebird/i],
  ["Porsche", /porsche/i],
  ["Subaru", /subaru|impreza/i],
  ["Toyota", /toyota|supra|ae86|trueno/i],
  ["Volkswagen", /volkswagen|\bvw\b|beetle|golf/i],
];

export const ORIGINALS = "Originals";

export function carMake(p: Pick<Product, "name"> & { make?: string }) {
  if (p.make) return p.make;
  return MAKES.find(([, re]) => re.test(p.name))?.[0] ?? ORIGINALS;
}
