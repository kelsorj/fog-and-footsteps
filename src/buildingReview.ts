// A survey ID identifies a building, a view key identifies the evidence.
// A new model revision must get a fresh verdict, with the old notes retained.
export const revision = 'ocean-5'
// A new site or a change to one model must not invalidate other reviews.
const modelRevisions = new Map([
  ['0116944', 'ocean-2'],
  ['unity', 'ocean-3'],
  ['0136561', 'ocean-5'],
  ['0010280', 'ocean-5'],
  ['0004151', 'ocean-5'],
  ['0000496', 'ocean-5'],
  ['0000685', 'ocean-5'],
  ['0005025', 'ocean-5'],
  ['0117498', 'ocean-5'],
])
export function modelRevision(site: string) {
  return modelRevisions.get(site) ?? (sites.find((s) => s.id === site)?.block ? 'ocean-4' : 'ocean-1')
}
export const checks = [
  'Building use',
  'Height & roof',
  'Doors & ground floor',
  'Windows & finishes',
  'Sidewalk & access',
]
export const states = {
  reconstructed: ['Reconstructed', '#f3ce6b'],
  incorrect: ['Incorrect', '#ff7a72'],
  insufficient: ['Insufficient evidence', '#a5b1be'],
  unreviewed: ['Unreviewed', '#ffa054'],
  verified: ['Verified', '#78dfb9'],
}
export type Status = keyof typeof states
export const blocks = ['Frida Kahlo to Lee', 'Lee to Brighton', 'Brighton to Plymouth', 'Plymouth crossing']
export type Site = {
  block?: number
  id: string
  osm?: string
  name: string
  address: string
  focus: string
  views: Record<string, string>
  publicSpace?: boolean
  checks?: string[]
}
export const sites: Site[] = [
  {
    id: '0004399',
    osm: '159024975',
    name: 'Fire Station 15',
    address: '1000 Ocean Ave',
    focus:
      'Check the three recessed engine bays, smaller service doors, mural, tower and lowered driveway. The west wing is partly obscured.',
    views: { station: 'Ocean Ave', apron: 'Driveway', west: 'West wing' },
  },
  {
    id: '0136561',
    osm: '282344353',
    name: '76 fuel canopy',
    address: 'Ocean Ave at Harold',
    focus:
      'Check the blue fascia, open forecourt and position of the pumps. The service building behind the canopy is a separate structure.',
    views: { pumps: 'Ocean Ave' },
  },
  {
    id: '0010280',
    osm: '282189753',
    name: 'Ocean Avenue Veterinary Hospital',
    address: '1001 Ocean Ave',
    focus:
      'Check the narrow Ocean Avenue windows and palms. Look for the recessed clinic entrance on Harold.',
    views: { hospital: 'Ocean Ave', harold: 'Harold Ave' },
  },
  {
    id: '0024316',
    osm: '282189814',
    name: 'Food Mart',
    address: '1015 Ocean Ave',
    focus:
      'Check the yellow convenience store frontage, upper window band and the division between neighboring shops.',
    views: { market: 'Ocean Ave' },
  },
  {
    id: '0022396',
    osm: '282189818',
    name: 'Kushology',
    address: '1019 Ocean Ave',
    focus: 'Check the three stories, projecting brown stair tower and dark storefront with green lettering.',
    views: { tower: 'Ocean Ave' },
  },
  {
    id: '0039980',
    osm: '282189739',
    name: 'Pink bay storefront',
    address: '1025 Ocean Ave',
    focus:
      'Check the paired projecting bays, ornate cornice and dark storefront. The current tenant is uncertain.',
    views: { bays: 'Ocean Ave' },
  },
  {
    id: '0022070',
    osm: '282189746',
    name: 'Orchids Café',
    address: '1031 Ocean Ave',
    focus: 'Check the cream parapet, grouped upper windows and burgundy café sign.',
    views: { cafe: 'Ocean Ave' },
  },
  {
    id: '0033873',
    osm: '282189809',
    name: 'Quickly storefront',
    address: '1037–1039 Ocean Ave',
    focus: 'Check the upper windows, two entries and yellow awning. A tree partly hides the sign.',
    views: { tea: 'Ocean Ave' },
  },
  {
    id: '0116944',
    osm: '282189808',
    name: 'Beep’s Burgers',
    address: '1051 Ocean Ave',
    focus:
      'Check the rocket, scalloped lettering panel and yellow arrow. Lee Ave gives the clearest view of the sign and walk-up counter.',
    views: { burgers: 'Ocean Ave', counter: 'Lee Ave' },
  },
  {
    id: '0001339',
    osm: '435220115',
    name: 'Shops & apartments',
    address: '1100–1140 Ocean Ave',
    focus:
      'Check the continuous storefronts, projecting gray bays, red corner and the residential windows along Lee.',
    views: { shops: 'Ocean Ave', lee: 'Lee Ave' },
  },
  {
    id: 'unity',
    publicSpace: true,
    osm: '660088933',
    name: 'Unity Plaza',
    address: 'Ocean Ave · City College terminal',
    focus:
      'Check the benches, rain gardens and path to the crossing. Switch to Bus loop for the Muni entrance. The play area and campus connection need closer photos.',
    views: { plaza: 'Plaza', loop: 'Bus loop' },
    checks: [
      'Layout & paths',
      'Paving & curb ramps',
      'Seating & lighting',
      'Trees & rain gardens',
      'Bus loop & crossing',
    ],
  },
  {
    block: 1,
    id: '0017243',
    osm: '282188307',
    name: 'Randy’s Place',
    address: '1101 Ocean Ave',
    focus:
      'Check the clipped entrance, red ground floor, projecting blade sign and dark cap at Lee. The side windows are estimated.',
    views: { randys: 'Lee corner' },
  },
  {
    block: 1,
    id: '0042130',
    osm: '282188304',
    name: 'Dim the Way',
    address: '1107–1111 Ocean Ave',
    focus:
      'Look for the recessed shop, green fascia, paired upstairs windows and palm. The parked car obscures the threshold.',
    views: { dimsum: 'Storefront' },
  },
  {
    block: 1,
    id: '0003654',
    osm: '282188333',
    name: 'Four projecting bays',
    address: '1117–1125 Ocean Ave',
    focus:
      'Check the four light bays, three central balconies and dark retail base. Tenant panels remain blank where lettering is unclear.',
    views: { balconies: 'Ocean Ave' },
  },
  {
    block: 1,
    id: '0004151',
    osm: '888778068',
    name: 'Diamond Coffee & Wells Fargo',
    address: '1181 Ocean Ave · Brighton',
    focus:
      'Check the orange spandrels, deep upper frame, two ATMs and bank entrance. The roof and side return are estimates.',
    views: { diamond: 'Coffee shop', bank: 'Bank' },
  },
  {
    block: 1,
    id: '0000496',
    osm: '159159602',
    name: 'Whole Foods & apartments',
    address: '1150 Ocean Ave',
    focus:
      'Compare both corners, brown storefront screens and the terracotta inset. The train hides the central entrance. Check the upper floors in that view.',
    views: { grocerlee: 'Lee', siding: 'Upper floors', grocery: 'Brighton' },
  },
  {
    block: 2,
    id: '0009661',
    osm: '159024983',
    name: 'McDonald’s & parking',
    address: '1201 Ocean Ave',
    focus:
      'Check the angled frontage, dark parapet, palm islands and vehicle access. Parking stripes are approximate. The patio and bus shelter need closer views.',
    views: { restaurant: 'Restaurant', parking: 'Forecourt' },
  },
  {
    block: 2,
    id: '0000685',
    osm: '159159603',
    name: 'Avalon Ocean Avenue',
    address: 'Ocean Ave · north side',
    focus:
      'Check the pale towers at the entrance, palm pair, recessed vertical bands and projecting roof toward the library. Trees obscure several shopfronts.',
    views: { avalon: 'Brighton', cornice: 'West wing' },
  },
  {
    block: 3,
    id: '0005025',
    osm: '159024969',
    name: 'Ingleside Branch Library',
    address: '1298 Ocean Ave',
    focus:
      'Check the floating roof, west louvers, glass entrance and palms. The cladding and setback are estimates.',
    views: { library: 'Library', entrance: 'Entrance' },
  },
  {
    block: 3,
    id: '0117498',
    name: 'Fenced yard',
    address: 'Plymouth Ave · southwest corner',
    focus:
      'Check the setback and fence line. The structure behind the fence has no confirmed use. The billboard and gate detail need more evidence.',
    views: { yard: 'Across Ocean' },
  },
  {
    block: 3,
    id: '0011140',
    osm: '282180369',
    name: 'Integrity Automotive Services',
    address: '1315 Ocean Ave',
    focus:
      'Check the stepped gable, central garage opening and pedestrian door. The wall art is omitted. The roll-up door is shown closed.',
    views: { garage: 'Ocean Ave' },
  },
]
export const buildings = sites.filter((s) => !s.publicSpace)
export const spaces = sites.filter((s) => s.publicSpace)
export type Review = {
  site: string
  view: string
  revision: string
  status: Status
  passed: boolean[]
  notes: string
  time: string
}
export function validReview(r: Review) {
  return (
    !!r &&
    typeof r.view === 'string' &&
    sites.some(
      (s) =>
        s.id === r.site && Object.hasOwn(s.views, r.view) && r.passed?.length === (s.checks ?? checks).length,
    ) &&
    typeof r.status === 'string' &&
    Object.hasOwn(states, r.status) &&
    typeof r.notes === 'string' &&
    r.notes.length <= 4000 &&
    Array.isArray(r.passed) &&
    r.passed.every((v) => typeof v === 'boolean') &&
    (r.status !== 'verified' || r.passed.every(Boolean)) &&
    typeof r.revision === 'string' &&
    /^ocean-[0-9]+$/.test(r.revision) &&
    typeof r.time === 'string' &&
    Number.isFinite(Date.parse(r.time))
  )
}
export function lastReview(log: Review[], site: string, view: string) {
  const version = modelRevision(site)
  for (let i = log.length - 1; i >= 0; i--) {
    const r = log[i]
    if (r.site === site && r.view === view && r.revision === version) return r
  }
}
// A saved observation counts toward coverage even when the model has changed.
// Only a current, explicit verdict can count toward verification.
export function reviewProgress(log: Review[]) {
  const buildingLog = log.filter((r) => buildings.some((s) => s.id === r.site))
  const reviewedBuildings = new Set(buildingLog.map((r) => r.site)).size
  const buildingViews = new Set(buildingLog.map((r) => r.site + '/' + r.view)).size
  const views = new Set(log.map((r) => r.site + '/' + r.view)).size
  const pending = sites.flatMap((site, index) =>
    Object.keys(site.views).flatMap((view) => {
      const saved = lastReview(log, site.id, view)
      if (saved && saved.status !== 'unreviewed') return []
      const updated = !saved && log.some((r) => r.site === site.id && r.view === view)
      return [{ index, view, updated }]
    }),
  )
  pending.sort((a, b) => Number(b.updated) - Number(a.updated))
  return { buildings: reviewedBuildings, buildingViews, views, pending }
}
export function buildingStatus(log: Review[], site: Site): Status {
  const statuses = Object.keys(site.views).map((v) => lastReview(log, site.id, v)?.status ?? 'reconstructed')
  return (['incorrect', 'insufficient', 'unreviewed', 'reconstructed', 'verified'] as const).find((s) =>
    statuses.includes(s),
  )!
}
