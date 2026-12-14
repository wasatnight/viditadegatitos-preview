export const familyCats = [
  { id: 'nini', name: 'Nini' },
  { id: 'manchas', name: 'Manchas' },
  { id: 'harfusha', name: 'Harfusha' },
  { id: 'tobias', name: 'Tobías' },
];

export function findFamilyCat(name) {
  const id = name.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return familyCats.find(cat => cat.id === id);
}
