import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

// Footprints between Sloat Boulevard and Ocean Avenue.
function lots(whole = false) {
  const found = new Map()
  for (let x = -36; x <= -28; x++) for (let z = 20; z <= 22; z++) {
    const path = `public/world/${x}_${z}.json`
    if (!existsSync(path)) continue
    for (const lot of JSON.parse(readFileSync(path)).b) if (!found.has(lot.id)) found.set(lot.id, whole ? lot : lot.p)
  }
  return found
}

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  return {
    ...(await server.ssrLoadModule('/src/lakeshoreRows.ts')),
    ...(await server.ssrLoadModule('/src/countryClub.ts')),
    ...(await server.ssrLoadModule('/src/cityRoofs.ts')),
  }
}

// Street order, fixed from the Sloat corners in the photographs.
const middlefield = ['0044943', '0078786', '0077552', '0073370', '0078912', '0074573', '0075384', '0074832', '0071826',
  '0063624', '0071791', '0071040', '0071263', '0092625', '0089928', '0088506', '0093365', '0090377', '0091001',
  '0087322', '0091505', '0089714', '0087756', '0044309']
const sylvan = ['0046262', '0076376', '0072192', '0068988', '0074070', '0075080', '0062765', '0064034', '0063593',
  '0065496', '0066461', '0067584', '0077407', '0098710', '0102857', '0104548', '0107035', '0104279', '0099729',
  '0124049', '0126284', '0121858', '0122287', '0030994']
// The next block west, fixed by house number: 8 to 92 Riverton Drive and 7 to 95 Middlefield Drive.
const riverton = ['0050044', '0109504', '0106107', '0117694', '0106236', '0108349', '0111599', '0099717', '0123104',
  '0109095', '0105850', '0115278', '0101314', '0107113', '0110470', '0113820', '0104638', '0103406', '0112599',
  '0092188', '0104551', '0112282', '0108855', '0031938']
const middlefieldWest = ['0043680', '0074838', '0082171', '0075970', '0079426', '0080263', '0072414', '0122023',
  '0121818', '0123928', '0121510', '0121851', '0122385', '0123159', '0124283', '0094552', '0121472', '0123506',
  '0119178', '0122406', '0121560', '0096731', '0129626', '0042346']
// The block after that stops at Emerald Lane: 7 to 31 Riverton Drive and five houses on Springfield Drive.
const rivertonWest = ['0024705', '0068312', '0076514', '0065107', '0074380', '0080733', '0082011', '0080460']
const springfield = ['0030082', '0047232', '0050288', '0046775', '0054159', '0047931']
// Across Springfield Drive, again as far as Emerald Lane: six houses on each of Springfield and Everglade Drives.
const springfieldWest = ['0027532', '0043542', '0051235', '0040320', '0049650', '0049505']
const everglade = ['0027592', '0045232', '0047561', '0045355', '0097954', '0091820']
// South of Emerald Lane as far as Ocean Avenue: eleven houses on Everglade Drive and twelve on Springfield Drive.
const evergladeSouth = ['0069975', '0072001', '0100600', '0050892', '0044704', '0093444', '0098357', '0041978',
  '0085913', '0084516', '0028233']
const springfieldSouth = ['0086559', '0081507', '0085309', '0083089', '0030155', '0086488', '0103719', '0089984',
  '0084460', '0075147', '0059069', '0025514']
// West of Clearfield Drive, the block between Gellert and Morningside Drives: seventeen houses on the west side of
// Morningside, and six detached houses on Gellert south of its cul-de-sac.
const morningsideWest = ['0036887', '0067766', '0061138', '0064708', '0091784', '0095732', '0057499', '0033545',
  '0055471', '0056652', '0054826', '0052831', '0051515', '0089497', '0042697', '0075123', '0024320']
const gellert = ['0026131', '0023719', '0019379', '0024403', '0022351', '0018339']
// Across Morningside Drive, the block as far as Clearfield Drive: seventeen houses on each street.
const morningsideEast = ['0023818', '0061236', '0048706', '0091649', '0093831', '0094195', '0046732', '0048653',
  '0048065', '0066575', '0067079', '0043739', '0051200', '0093769', '0086389', '0074004', '0025394']
const clearfield = ['0024760', '0083973', '0097405', '0089794', '0087946', '0080432', '0064052', '0048320',
  '0063853', '0066141', '0103353', '0087881', '0087168', '0093084', '0041838', '0064338', '0024058']
// South of Ocean Avenue, the block between Gellert and Morningside Drives as far as Lake Merced Boulevard:
// detached split-level houses, nineteen on Morningside and seventeen on Gellert as far as its bend.
const morningsideSouth = ['0019583', '0020634', '0015794', '0019527', '0016018', '0019654', '0021148', '0016973',
  '0017214', '0018910', '0017066', '0016848', '0018564', '0013365', '0014006', '0016852', '0017469', '0017768',
  '0007042']
const gellertSouth = ['0024357', '0017389', '0020243', '0017332', '0014091', '0015725', '0019058', '0024654',
  '0014157', '0016939', '0015516', '0036419', '0014637', '0014235', '0014013', '0021781', '0038592']
// South of Ocean Avenue, the next block east as far as the boulevard: twenty-three split-level houses on the east
// side of Morningside, and on Clearfield the eleven south of those drawn from the survey.
const morningsideOcean = ['0027788', '0020626', '0041900', '0024197', '0024446', '0026458', '0025689', '0027695',
  '0021635', '0027929', '0018716', '0022617', '0022399', '0024466', '0027702', '0025978', '0019990', '0021247',
  '0023943', '0022635', '0024785', '0019107', '0007276']
const clearfieldSouth = ['0058753', '0078601', '0081701', '0090566', '0080762', '0099427', '0064242', '0062412',
  '0060096', '0061384', '0017580']
// East of Clearfield Drive, the eleven houses on the west side of Westmoorland Drive from Ocean Avenue to
// Eucalyptus Drive, fixed by house number: 111 to 191 between the corner houses, with 181 painted on the kerb.
const westmoorland = ['0021677', '0069548', '0066904', '0061183', '0061622', '0100085', '0090720', '0054002',
  '0073465', '0091275', '0033989']
// Across Westmoorland Drive, the block as far as Havenside Drive, fixed by house number: the corner house on
// Ocean Avenue and 110 to 170 on the east side of Westmoorland, and the corner house on Ocean Avenue and 111 to
// 161 on the west side of Havenside. Two more houses face Eucalyptus Drive.
const westmoorlandEast = ['0025260', '0065441', '0060145', '0093479', '0089172', '0088889', '0021198']
const havenside = ['0023345', '0062916', '0060930', '0086824', '0085139', '0077413', '0024579']
const eucalyptus = ['0093648', '0090485']
// Block 060750331004014, between Havenside and Everglade Drives from Ocean Avenue to Eucalyptus Drive: the corner
// house on Ocean Avenue, 110 to 150 on the east side of Havenside and the pink corner house at Eucalyptus Drive,
// then the corner house on Ocean Avenue, 111 to 151 on the west side of Everglade and the corner house at
// Eucalyptus Drive.
const havensideEast = ['0026195', '0067278', '0048573', '0086762', '0085521', '0052061', '0024442']
const evergladeOcean = ['0031718', '0062310', '0089488', '0094252', '0085991', '0081963', '0020528']
const evergladeEast = ['0025760', '0058411', '0063008', '0100333', '0088990', '0085861', '0076628', '0028004']
const springfieldOcean = ['0030998', '0094654', '0090521', '0097939', '0097089', '0041088', '0040403', '0016964']
// Block 060750331004016: the east side of Springfield Drive and the west side of Riverton Drive between Ocean
// Avenue and Eucalyptus Drive, each from the Ocean Avenue corner to the Eucalyptus Drive corner.
const springfieldEast = ['0026213', '0095525', '0088332', '0066892', '0069474', '0092656', '0085559', '0108948',
  '0084674', '0093463', '0026635']
const rivertonOcean = ['0027313', '0045606', '0040552', '0071045', '0071369', '0074503', '0087407', '0084416',
  '0086776', '0037137', '0021397']
// Block 060750331004017: the same two rows north of Ocean Avenue as far as the footway Emerald Lane, fixed by
// house number: 38 to 88 Springfield and 35 to 87 Riverton, each ending at its Ocean Avenue corner house.
const springfieldNorth = ['0047126', '0033134', '0080382', '0073519', '0082371', '0035907', '0080960', '0034070',
  '0036848', '0074805', '0072907', '0023807']
const rivertonNorth = ['0079852', '0081769', '0081709', '0083281', '0084853', '0083193', '0073165', '0092300',
  '0075711', '0101539', '0100609', '0095291', '0093924', '0096159', '0023013']
// Block 060750331004018, between Eucalyptus and Gellert Drives from Clearfield Drive to Everglade Drive, fixed by
// house number: 1701 to 1795 on the south side of Eucalyptus from east to west, 400 to 488 on the north side of
// Gellert and the corner house 241 Everglade from west to east, 162 to 180 Clearfield and 211 to 221 Everglade.
const eucalyptusSouth = ['0024630', '0064339', '0067464', '0032726', '0028252', '0053162', '0090635', '0107007',
  '0086121', '0081195', '0064502', '0063263', '0062573', '0059133', '0063700', '0024251']
const gellertNorth = ['0017081', '0048407', '0043270', '0025957', '0022336', '0045097', '0056023', '0052609',
  '0045575', '0044056', '0037700', '0051483', '0050841', '0031816', '0027431']
const clearfieldEast = ['0104408', '0089013', '0065955', '0054487']
const evergladeWest = ['0044349', '0059354']
// Three corner houses of that block have fronts on two streets. Those on the side street, by their place in the list:
const sideFronts = { '0024630': [1], '0024251': [1], '0017081': [2, 3] }
// Block 060750331004019, between the same two drives from Everglade Drive to Middlefield Drive, fixed by house
// number: the corner house 240 Everglade and 506 to 594 and 275 Middlefield along Gellert from west to east, 1445
// to 1401 Eucalyptus from west to east, 210 and 220 Everglade and 221 Middlefield.
const gellertLake = ['0023440', '0050884', '0036703', '0065201', '0041105', '0065195', '0025537', '0047978',
  '0067787', '0060274', '0042057', '0032252', '0057528', '0018653', '0024253', '0057913', '0032026', '0025230']
const eucalyptusLake = ['0069593', '0071480', '0028012', '0030922', '0019922']
const evergladeLake = ['0093614', '0092425']
const middlefieldLake = ['0064572']
// Its two corner houses with fronts on a side street, 240 Everglade to the west and 1401 Eucalyptus to the east.
const lakeSides = { '0023440': [1, 2, 3], '0019922': [3] }
// Block 060750331004020, between Riverton and Middlefield Drives from Ocean Avenue to Eucalyptus Drive, fixed by
// house number: 110 to 190 Riverton and 111 to 191 Middlefield, north to south.
const rivertonSchool = ['0053156', '0076797', '0037113', '0067020', '0069580', '0101307', '0093107', '0114315',
  '0085065', '0084854', '0084524']
const middlefieldSchool = ['0057934', '0062160', '0062639', '0068004', '0064316', '0065756', '0047657', '0081911',
  '0121068', '0085192', '0089493']
// Its four corner houses, 3945 and 3901 Ocean Avenue and 1450 and 1400 Eucalyptus Drive, have a front on every side
// that shows: the compass side of each wall, in the order of the table.
const schoolCorners = { '0024480': 'NWS', '0026069': 'NNNES', '0026840': 'SWN', '0024226': 'SEENN' }
// Block 060750331004021, between Middlefield and Sylvan Drives from Ocean Avenue to Eucalyptus Drive, fixed by house
// number: 110 to 182 Middlefield, north to south. The Sylvan side is modelled house by house elsewhere.
const middlefieldSylvan = ['0062480', '0057009', '0066354', '0062870', '0061747', '0068207', '0044432', '0063662',
  '0061171', '0061951']
// Its corner houses, 1350 and 1300 Eucalyptus Drive and 3845 and 3801 Ocean Avenue, in the same way.
const sylvanCorners = { '0032479': 'WWSSN', '0025039': 'SEENN', '0019671': 'NNWSE', '0021231': 'NNEESSW' }
// Block 060750331002009, between Sylvan and Meadowbrook Drives from Ocean Avenue to Eucalyptus Drive, fixed by house
// number: 189 to 111 Meadowbrook, south to north, each with the way its modelled walls face. The Sylvan side is
// modelled house by house elsewhere.
const meadowbrook = { '0079674': 'ES', '0098870': 'EES', '0074258': 'ES', '0122179': 'ES', '0122590': 'EES',
  '0053679': 'EESN', '0120960': 'ES', '0126889': 'ES', '0118025': 'EES', '0125256': 'EESN', '0072139': 'EESN',
  '0095432': 'EENS', '0083601': 'EENS', '0091273': 'ESN' }
// Its corner houses, 101 Meadowbrook at Ocean Avenue and 1200 Eucalyptus Drive.
const meadowbrookCorners = { '0032110': 'NNENEWNS', '0060493': 'SEWN' }
// Block 060750331002010, between Meadowbrook and Forest View Drives from Ocean Avenue to Eucalyptus Drive, fixed by
// house number, each with the way its modelled walls face: 183 to 111 Forest View, south to north, and 112 to 184
// Meadowbrook, north to south.
const forestView = { '0083782': 'ESN', '0081341': 'ESN', '0078477': 'EESN', '0070006': 'EESN', '0082736': 'EEESN',
  '0069786': 'ESN', '0084696': 'ESN', '0062181': 'EESN', '0066926': 'EESN', '0063407': 'EESN', '0069459': 'EESN',
  '0063487': 'EESN', '0059382': 'EESN' }
const meadowbrookEast = { '0046875': 'WNS', '0054905': 'WNS', '0065437': 'WNS', '0055871': 'WWNS', '0065775': 'WNS',
  '0059972': 'WNS', '0060084': 'WNS', '0076642': 'WNS', '0067041': 'WNS', '0077218': 'WWWNS', '0062833': 'WNS',
  '0077150': 'WNS', '0078661': 'WNS' }
// Its corner houses, 100 Meadowbrook and 101 Forest View at Ocean Avenue, 190 Meadowbrook and 1100 Eucalyptus Drive.
const forestCorners = { '0031427': 'WWNSENES', '0041233': 'NEEEWS', '0032808': 'WWNSSNEE', '0033447': 'EESSEWN' }
// Block 060750331002011, between Forest View and Inverness Drives from Ocean Avenue to Eucalyptus Drive, the same way:
// 110 to 182 Forest View, north to south, and 183 to 111 Inverness, south to north.
const forestEast = { '0058582': 'WNS', '0055640': 'WNS', '0065764': 'WWNS', '0067522': 'WNS', '0061873': 'WNS',
  '0063657': 'WNS', '0084228': 'NWNS', '0086484': 'WNS', '0081680': 'WNS', '0082149': 'WWNS', '0084891': 'WWNS',
  '0086832': 'WNS', '0077384': 'WWNS' }
const inverness = { '0086140': 'EESSN', '0108877': 'ENS', '0101128': 'EENS', '0100919': 'ENS', '0082365': 'ESN',
  '0096446': 'ENS', '0075227': 'EENS', '0100260': 'ENS', '0075581': 'EENS', '0101892': 'EENS', '0095917': 'ENS',
  '0100861': 'ENS', '0098783': 'ENS' }
// Its corner houses, 3545 Ocean Avenue, the one at Ocean and Inverness, 188 Forest View and 1000 Eucalyptus Drive.
const invernessCorners = { '0044468': 'NWNWWES', '0017626': 'ENNNWS', '0039564': 'WNESWSWSSS', '0031842': 'SSEWWN' }
// Block 060750331002008, between Sylvan and Meadowbrook Drives from Sloat Boulevard to Ocean Avenue, the same way:
// 8 to 92 Sylvan, north to south, and 91 to 7 Meadowbrook, south to north.
const sylvanEast = { '0071728': 'WNWWNS', '0072474': 'WWWNS', '0064849': 'WWNS', '0054370': 'WSN',
  '0073914': 'WWWWNS', '0065100': 'WWNSS', '0067476': 'WWNS', '0062695': 'WNSWNS', '0066496': 'WWWWNS',
  '0032222': 'WWNS', '0060665': 'WWNS', '0068904': 'WNS', '0065876': 'WNS', '0063745': 'WNS', '0067526': 'WNS',
  '0060399': 'WWWWNS', '0084989': 'WNS', '0087785': 'WWNS', '0079015': 'WNS', '0085785': 'WWNS', '0088024': 'WNWWNS',
  '0063403': 'WNSSW' }
const meadowbrookWest = { '0105082': 'EENS', '0103269': 'EENS', '0107389': 'EENS', '0099274': 'EENS',
  '0102169': 'ENS', '0045090': 'EENNS', '0110254': 'ENS', '0098515': 'ENS', '0068339': 'ENS', '0099840': 'ENS',
  '0100434': 'ENS', '0104185': 'ENS', '0094882': 'ENS', '0106367': 'EENS', '0063488': 'ENS', '0061124': 'EENS',
  '0061978': 'ENS', '0068516': 'EENS', '0056864': 'ENS', '0055483': 'ESN', '0058459': 'EENS', '0058062': 'ESN' }
// Its corner houses, 96 Sylvan, 3700 Ocean Avenue and 1255 and 1235 Sloat Boulevard.
const sloatCorners = { '0024098': 'WWSSNS', '0048915': 'EESSWN', '0030921': 'NNNNWESSSS', '0037331': 'NNES' }
// Block 060750331002007, the east side of Meadowbrook Drive from Sloat Boulevard to Ocean Avenue, the same way: 8 to 92,
// north to south. The west side of Forest View Drive has a test of its own in forest.test.mjs.
const meadowbrookEven = { '0070731': 'WWNS', '0067712': 'WWNS', '0062194': 'WWNS', '0067208': 'WNS',
  '0068175': 'WWNS', '0063099': 'WNS', '0069469': 'WNS', '0068584': 'WNS', '0063156': 'WWNS', '0061792': 'WWWNS',
  '0071200': 'WWNS', '0071712': 'WWNS', '0067987': 'WWWNS', '0061369': 'WWNS', '0075535': 'WWNS', '0094562': 'WNS',
  '0080412': 'WNS', '0087105': 'WNS', '0085166': 'WNS', '0086876': 'WNS', '0074016': 'WWNS', '0072892': 'WNS' }
// Its corner houses, 96 Meadowbrook Drive and 1225 Sloat Boulevard.
const meadowbrookEnds = { '0043572': 'WWWSSNSSEE', '0034210': 'NNNNWWSENESES' }
// Block 060750331002006, the west side of Inverness Drive from Sloat Boulevard to Ocean Avenue, the same way: 7 to 91,
// north to south. The east side of Forest View Drive has a test of its own in forest.test.mjs.
const invernessOdd = { '0067047': 'EENS', '0062219': 'ENS', '0052785': 'EENS', '0043303': 'EENS', '0065954': 'ENS',
  '0066171': 'EENS', '0068125': 'EENS', '0068894': 'ENS', '0064311': 'EENS', '0068063': 'EENS', '0066930': 'ENS',
  '0065065': 'ENS', '0072545': 'ENS', '0068473': 'ENS', '0071134': 'ENS', '0063792': 'EENS', '0065232': 'EENS',
  '0068220': 'ENS', '0069354': 'ENS', '0069122': 'ENS', '0052392': 'ESN', '0075269': 'ENS' }
// Its corner houses, 3500 Ocean Avenue and 1101 Sloat Boulevard.
const invernessEnds = { '0044916': 'SSEENW', '0032502': 'ENNS' }
// Block 060750331003001, the outer side of the bend between Lancaster Lane and Ocean Avenue, the same way: 300 to 392
// Country Club Drive and 391 to 495 Lakeshore Drive in the order of their numbers.
const countryBend = { '0066158': 'SWWE', '0050790': 'SEWE', '0050935': 'SWEW', '0048672': 'SWE', '0065092': 'SWWE',
  '0055278': 'SWE', '0061097': 'SWE', '0058508': 'SWE', '0063945': 'WSN', '0076496': 'WSWNS', '0064177': 'WSWNS',
  '0061170': 'WNS', '0059342': 'WNS', '0064059': 'WNS', '0074657': 'WSWNS', '0073575': 'WSWNS', '0095047': 'WNS',
  '0083317': 'WNS', '0093455': 'WNS' }
const lakeshoreBend = { '0085258': 'NNWES', '0054230': 'NWE', '0061778': 'NWE', '0063160': 'NWE', '0096116': 'NWE',
  '0078846': 'NWE', '0095911': 'NWE', '0078822': 'NWE', '0046811': 'NEW', '0063688': 'NEW', '0046446': 'NWE',
  '0070109': 'NWE', '0063525': 'EENS', '0040055': 'EENS', '0068907': 'EENS', '0064740': 'ENS', '0064779': 'EENS',
  '0081226': 'ENS', '0058280': 'ENS', '0081333': 'EENSW', '0086859': 'ESN', '0066337': 'ENS', '0060899': 'ENS',
  '0093372': 'ESN', '0093285': 'ESN', '0068583': 'ENS', '0065335': 'ENS' }
// Its corner houses, 4750 and 4700 Ocean Avenue.
const oceanBend = { '0029133': 'WSNE', '0028333': 'ESNW' }
// Block 060750331003002, between the two drives from Lancaster Lane down to Berkshire Way, the same way: 387 to 307
// Lakeshore Drive and 206 to 296 Country Club Drive.
const innerLakeshore = { '0096186': 'NWNEW', '0059768': 'NEW', '0058929': 'NWE', '0063750': 'NWEE', '0051895': 'NEW',
  '0050621': 'NEW', '0088199': 'NWE', '0098271': 'NWE', '0065710': 'NEW', '0051157': 'NEW', '0057594': 'WSN',
  '0071512': 'WSN', '0072738': 'WSWNS', '0085091': 'WSWSN', '0079097': 'WSWNS', '0096882': 'WSN', '0091018': 'WSN',
  '0090631': 'WSN', '0074310': 'WSWNS', '0059250': 'WNS', '0054251': 'WNS' }
const innerCountry = { '0095130': 'ESN', '0088406': 'ESEN', '0097058': 'ENS', '0077568': 'ESN', '0075661': 'ESENS',
  '0050767': 'ENS', '0100272': 'SSN', '0096966': 'SWE', '0077177': 'SEW', '0058829': 'SWE', '0079716': 'SWSEW',
  '0097727': 'SWSEW', '0063228': 'SWE', '0061602': 'SWE', '0065608': 'SWE', '0069204': 'SEW' }
// Its corner houses, 50 and 2 Berkshire Way.
const berkshire = { '0027667': 'WSEN', '0025495': 'ESNW' }
// Block 060750331003003, where Country Club and Huntington Drives bend and meet, the same way: 395 to 447 Country Club
// Drive and 1 to 185 Huntington Drive.
const countryInner = { '0041997': 'ESNNNW', '0036574': 'ENS', '0036676': 'ENS', '0039489': 'ENS', '0039830': 'ENS',
  '0044401': 'ESN', '0037356': 'ENS', '0036629': 'ENS', '0123842': 'ENS', '0119613': 'EN', '0127940': 'EESN',
  '0122989': 'ENS' }
const huntington = { '0028436': 'EESNW', '0034725': 'WSNNE', '0086639': 'WNNS', '0093655': 'WNS', '0120433': 'WNS',
  '0085266': 'WWNS', '0126172': 'WNS', '0121529': 'WNS', '0116611': 'WNS', '0057951': 'WNNS', '0117084': 'WWSNS',
  '0088577': 'WWE', '0122808': 'NWSE', '0128821': 'NWE', '0122149': 'NWE', '0121423': 'NE', '0036099': 'NSWE' }
// Block 060750331002005 between Inverness Drive and 26th Avenue, the same way: 8 to 90 Inverness Drive.
const invernessEven = { '0052280': 'WNS', '0053896': 'WNS', '0053796': 'WWNSN', '0079202': 'WNS', '0077920': 'WNS',
  '0083186': 'WWNSN', '0089100': 'WWSN', '0089385': 'WNS', '0046422': 'WNS', '0089453': 'WNS', '0059360': 'WWNSN',
  '0090534': 'WNS', '0083534': 'WNS', '0087144': 'WNS', '0087331': 'WNS', '0087031': 'WNS', '0087385': 'WNS',
  '0087019': 'WNS', '0091676': 'WNS' }
// Its corner houses, 96 Inverness Drive, 1045 and 1001 Sloat Boulevard and 2999 26th Avenue, and 2991 and 2983 beside
// the last.
const oceanSloat = { '0042351': 'WSWSWSESENN', '0036270': 'NNNWSEE', '0011721': 'NNWNEES', '0020978': 'SSSENWEN' }
const avenue26 = { '0032820': 'EESN', '0034568': 'EESN' }
// Block 060750331002004 between Ocean Avenue and Eucalyptus Drive, the same way: 110 to 182 Inverness Drive.
const invernessSouth = { '0087934': 'WNS', '0092836': 'WNS', '0057603': 'WNS', '0095902': 'WNS', '0094912': 'WNS',
  '0097644': 'WNS', '0091643': 'WNS', '0082053': 'WNS', '0093023': 'WNS', '0089891': 'WNS', '0090737': 'WNS' }
// Its corner houses, 950 Eucalyptus Drive, 3445 Ocean Avenue and 3001 26th Avenue, and 3011, 3021 and 3089 26th
// Avenue.
const oceanEucalyptus = { '0038850': 'WSESWSNENWE', '0032601': 'NWNNENWNWWSE', '0027963': 'NWNWNWEES' }
const avenue26South = { '0031452': 'ENS', '0031934': 'EENS', '0021757': 'WSWSSESESENN' }
// Block 060750331001011 between 21st and 20th Avenues, the same way: 3007 to 3085 20th Avenue.
const avenue20West = { '0041991': 'ESNNS', '0043444': 'ENS', '0044586': 'ENS', '0031525': 'ESNESNS',
  '0034394': 'ENSNS', '0041995': 'ENSS', '0038013': 'ESNSNS', '0028788': 'ESNN', '0027533': 'ESNN',
  '0040404': 'EEESNS', '0033318': 'EENSS', '0036138': 'EEENSS' }
// Its corner houses, 2845 Ocean Avenue, 3090 21st Avenue, 2801 Ocean Avenue and 300 Eucalyptus Drive.
const oceanAvenue21 = { '0031117': 'NNNWWWSSES', '0026046': 'WWSSNN', '0049198': 'NNEEWWSSS', '0025331': 'EEWWNNSS' }
// Block 060750331001010 between 20th and 19th Avenues, the same way: 3008 to 3090 20th Avenue and 220 Eucalyptus Drive.
const avenue20East = { '0043373': 'WSSWSNN', '0030104': 'WSNN', '0029847': 'WSNN', '0052343': 'WNWSN',
  '0047797': 'WNWSN', '0050917': 'WNWSN', '0051150': 'WNWSN', '0045619': 'WWSN', '0043228': 'WWNSN',
  '0010098': 'WWWWNSSN', '0054040': 'WWWSSN' }
// 2755 and 2725 Ocean Avenue and 3007, 3063, 3075 and 3095 19th Avenue.
const avenue19West = { '0024497': 'NWNNWES', '0019105': 'NNNEEESESS', '0041833': 'ENSS', '0027904': 'EENWSESESNS',
  '0030584': 'ENWSSESENEES', '0030784': 'ESWNNESEEE' }
// Block 060750331001009 between 20th and 19th Avenues north of Ocean Avenue, the same way: 2910 to 2992 20th Avenue.
const avenue20North = { '0030554': 'WWWNS', '0023236': 'WWNS', '0031237': 'WWNS', '0020284': 'WWWNEENSNS',
  '0029478': 'WSWWNS', '0042714': 'WWNSSEES', '0031600': 'WWSWSNSS', '0033488': 'WWNSSEE', '0033602': 'WWWSN',
  '0019282': 'WSENWNENS', '0040823': 'WWWSN', '0074107': 'WSNS', '0048229': 'WSWSENS' }
// 345 Sloat Boulevard and 2750 and 2700 Ocean Avenue.
const sloatOcean = { '0021695': 'WWENSS', '0016759': 'EWSSN', '0016038': 'WWNSSSENSWN' }
// Block 060750331001008 between 21st and 20th Avenues north of Ocean Avenue, the same way: 2915 to 2995 20th Avenue.
const avenue20NorthWest = { '0019453': 'ENSESENS', '0026505': 'EEENSSSN', '0024955': 'EESNSS', '0032206': 'EENSES',
  '0024971': 'EENS', '0031830': 'EEESSN', '0024687': 'EEENS', '0031200': 'EENS', '0024581': 'EEENS',
  '0031359': 'EENS', '0019766': 'EEENS', '0032541': 'EENS', '0056964': 'EEWNSS' }
// 2900 to 2974 21st Avenue and the white house south of it.
const avenue21North = { '0037638': 'WSN', '0025139': 'WWNS', '0047353': 'WWNEWNSNS', '0021523': 'WWSNN',
  '0027491': 'WWNNS', '0078203': 'WWSNN', '0043777': 'WWNNS', '0085046': 'WWEWNSNS', '0034664': 'WWNS',
  '0033967': 'WNNS', '0025136': 'WWNS', '0039128': 'WWWNS', '0031946': 'WWNS', '0041378': 'WWNNS' }
// 401 Sloat Boulevard, 2800 Ocean Avenue and 2998 21st Avenue at its corners.
const sloatOcean21 = { '0053622': 'EEEENNNWNWSSWSES', '0086236': 'SSSEEENWEWSN', '0027743': 'WSSWWSSN' }
// Block 060750331001007 between 22nd and 21st Avenues north of Ocean Avenue, the same way: 2901 to 2989 21st Avenue.
const avenue21NorthWest = { '0027941': 'ENNSWNEWNWNWS', '0073668': 'EENNSS', '0030985': 'EESNS', '0037354': 'EESN',
  '0037674': 'EESNN', '0035985': 'EESNESSNN', '0064549': 'ESENN', '0046879': 'EENSN', '0052760': 'EESNENSS',
  '0033014': 'EENSN', '0044795': 'ENS', '0033026': 'EESNN', '0040572': 'EESNWNN', '0036970': 'EENNS' }
// 2946, 2950 and 2960 22nd Avenue, and 2900 Ocean Avenue and 2998 22nd Avenue at the corners.
const avenue22North = { '0028596': 'WWWNSNS', '0027230': 'WWNS', '0037775': 'WNS' }
const oceanAvenue22 = { '0021997': 'SSSWWSSENWNESNWE', '0020213': 'SSESENSWW' }
// Block 060750331001006 between 22nd and 21st Avenues south of Ocean Avenue, the same way: 3001 to 3089 21st Avenue.
const avenue21SouthWest = { '0024551': 'ENNSNE', '0025794': 'EENS', '0073212': 'EESN', '0025718': 'ESNNENE',
  '0054320': 'ESEEWNNWSNN', '0040847': 'EENSSEN', '0062153': 'ENESNN', '0039813': 'ENWSSSWSESEEN',
  '0040838': 'EENNESSN' }
// 2945 Ocean Avenue at the corner of 22nd Avenue and 3016 22nd Avenue beside it.
const avenue22South = { '0009657': 'NNNNEEWNWSSWSWENEWNWSESEENEWES', '0023892': 'WWNSS' }
// Blocks 060750331001003 to 1005, 2002 and 2003 between 26th and 22nd Avenues, the same way: the houses at the
// corners of Eucalyptus Drive, with the next ones up the avenues that its cameras show.
const eucalyptusEnds = { '0028559': 'SSWNWEE', '0060751': 'SSWSWNE', '0022283': 'SSSEWN', '0045300': 'SEEWWWNSN',
  '0054291': 'EENNS', '0034852': 'SESEESESENEN', '0037925': 'EESESN', '0029787': 'SENS', '0025942': 'SSWSWNWNWNE',
  '0032894': 'WNNS', '0023239': 'WWSWSNNS', '0037229': 'SEEWNSESENEN', '0036639': 'EEESSNN', '0058450': 'EESN',
  '0026553': 'SSNN', '0019610': 'WNNSS', '0032061': 'WSNSSN', '0024763': 'WSWNWSWNSN', '0029988': 'WNNSSN',
  '0096842': 'ESESWSENENN', '0056928': 'EEESNS', '0056537': 'EENS', '0068532': 'WSWWSWNSN', '0036998': 'WWSNS' }
// The corners of Ocean Avenue over the same blocks, with 3010 24th Avenue and 3015 and 3025 23rd Avenue beside them.
const oceanEnds = { '0030189': 'NNWENES', '0113488': 'NWSWWWSESWSEE', '0016903': 'NNNWSWSWSE', '0039313': 'WWNENS',
  '0024620': 'NNEEWS', '0026297': 'WWNWENSSEN', '0020501': 'WWNSS', '0025295': 'EENEWNWNS', '0032305': 'ENSN',
  '0033321': 'EENNS', '0027156': 'NNWNNWWEES', '0029307': 'WWNWEESSN', '0012168': 'NEWWWEESS' }
// A plain side wall where a low room meets the taller part of its house.
const plainSide = (spec) => !!spec.cut && spec.blank === 1

test('every Lakeshore row front names one street wall of its own footprint', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  for (const [id, fronts] of Object.entries(lakeshoreRows)) {
    const p = found.get(id)
    assert.ok(p, 'missing footprint ' + id)
    // The corner houses beside the school crossings and the Meadowbrook and Forest View rows have tests of their own.
    if (schoolCorners[id] || sylvanCorners[id] || meadowbrook[id] || meadowbrookCorners[id] || forestView[id] ||
      meadowbrookEast[id] || forestCorners[id] || forestEast[id] || inverness[id] || invernessCorners[id] ||
      sylvanEast[id] || meadowbrookWest[id] || sloatCorners[id] || meadowbrookEven[id] || meadowbrookEnds[id] ||
      invernessOdd[id] || invernessEnds[id] || countryBend[id] || lakeshoreBend[id] || oceanBend[id] ||
      innerLakeshore[id] || innerCountry[id] || berkshire[id] || countryInner[id] || huntington[id] || invernessEven[id] ||
      oceanSloat[id] || avenue26[id] || invernessSouth[id] || oceanEucalyptus[id] || avenue26South[id] ||
      avenue20West[id] || oceanAvenue21[id] || avenue20East[id] || avenue19West[id] || avenue20North[id] || sloatOcean[id] ||
      avenue20NorthWest[id] || avenue21North[id] || sloatOcean21[id] ||
      avenue21NorthWest[id] || avenue22North[id] || oceanAvenue22[id] ||
      avenue21SouthWest[id] || avenue22South[id] || eucalyptusEnds[id] || oceanEnds[id] || id === '0168834') continue
    const side = (i) => !!(sideFronts[id] ?? lakeSides[id])?.includes(i) || plainSide(fronts[i][1])
    // The house at 1401 Eucalyptus steps back twice from the street.
    assert.ok((id === '0019922' ? [3] : [1, 2]).includes(fronts.filter((_, i) => !side(i)).length), id)
    const walls = fronts.map(([x, spec, z], i) => {
      const starts = p.flatMap((v, i) => (v[0] === x && (z ?? v[1]) === v[1] ? [i] : []))
      assert.equal(starts.length, 1, id + ' has ' + starts.length + ' walls starting at ' + x)
      const a = p[starts[0]], b = p[(starts[0] + 1) % p.length]
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (plainSide(spec)) {
        assert.ok(Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) && spec.garage === false, id + ' has a plain side')
        return { a, b, spec }
      }
      // One garage needs 3 m. A lone picture window takes the whole lot width.
      // A detached split-level front is wider than a row house.
      // So is a detached house on Gellert Drive.
      // Between Morningside and Clearfield one front is 6.25 m wide and one 9.06 m, and a wall with a balcony
      // and no garage is 2.7 m.
      // South of Ocean Avenue a part of a split-level house is 4.4 to 7.7 m wide and a whole front 12 to 15 m.
      // Three fronts there are drawn whole on shorter walls: the north parts of the half-timbered house, the
      // brick house and the aqua house.
      const wide = morningsideEast.includes(id) || clearfield.includes(id)
      // Across Morningside the lots are narrower: a part is 3.2 to 6.4 m wide, a whole split-level front 9.4 to
      // 10.6 m and a front with no wing 6.2 to 9.4 m. The corner house at the boulevard has a 12.4 m wall.
      const split = morningsideSouth.includes(id) || gellertSouth.includes(id)
      const ocean = morningsideOcean.includes(id) || clearfieldSouth.includes(id)
      // Between Westmoorland and Havenside a part of a stepped house is 3.6 to 5.6 m wide and a whole front 6.9
      // to 8.6 m. The corner houses at Eucalyptus Drive have a 7.6 m wall with a two-car door and a 13.5 m wing.
      const haven = westmoorlandEast.includes(id) || havenside.includes(id)
      // Between Havenside and Everglade a whole front is 7.8 to 8.4 m wide, and the two walls of the pink corner
      // house are 3.9 and 5.9 m.
      const glade = havensideEast.includes(id) || evergladeOcean.includes(id)
      // Between Everglade and Springfield a whole front is 7.9 to 8.8 m wide and a part of a stepped house 3.6 to
      // 4.9 m.
      const field = evergladeEast.includes(id) || springfieldOcean.includes(id)
      // Between Springfield and Riverton a whole front is 7.9 to 8.3 m wide and a part of a stepped house 3.2 to
      // 5 m.
      const river = springfieldEast.includes(id) || rivertonOcean.includes(id)
      // North of Ocean Avenue the same two rows have whole fronts 7.5 to 7.7 m wide and parts 3 to 5.1 m.
      const north = springfieldNorth.includes(id) || rivertonNorth.includes(id)
      // Along Eucalyptus and Gellert Drives a whole front is 7.9 to 10.6 m wide and a part of a stepped house 3.6
      // to 6.4 m. The mansard house on Clearfield has 5.5 m in front of its stair, and the corner house 10.4 m.
      const bend = eucalyptusSouth.includes(id) || gellertNorth.includes(id) || clearfieldEast.includes(id) ||
        evergladeWest.includes(id)
      // The long walls of the two corner houses on Eucalyptus are 21 m, and the side walls of the three 8 to 10 m.
      // East of Everglade a whole front is 8 to 10.3 m wide and a part of a stepped house 3.5 to 6.1 m. The gable of
      // 240 Everglade spans 10.2 m, and its porch around the corner 2.9 m.
      const lake = [gellertLake, eucalyptusLake, evergladeLake, middlefieldLake].some((row) => row.includes(id))
      // Between Riverton and Middlefield south of Ocean Avenue a whole front is 7.8 to 8.8 m wide and a part of a
      // stepped house 3.5 to 4.8 m, and so it is between Middlefield and Sylvan.
      const school = rivertonSchool.includes(id) || middlefieldSchool.includes(id) || middlefieldSylvan.includes(id)
      const [least, most] = school ? (spec.solo ? [3.45, 4.9] : [7.7, 8.9]) : lake ? (id === '0023440' ? (spec.gable === 0 ? [10.1, 10.3] : [2.8, 8.6])
        : spec.solo ? [3.4, 6.1] : [7.9, 10.3])
        : bend ? (side(i) ? [8, 10] : sideFronts[id]?.length === 1 ? [20.8, 21.1]
        : id === '0027431' ? [10.3, 10.5] : spec.solo ? [3.5, 6.5]
        : id === '0104408' ? [5.5, 5.6] : [7.8, 10.7])
        : north ? (spec.solo ? [3, 5.2] : [7.4, 7.8])
        : river ? (spec.solo ? [3.1, 5.1] : [7.8, 8.4])
        : field ? (spec.solo ? [3.5, 4.9] : [7.9, 8.8])
        : glade ? (spec.solo ? [3.8, 6] : [7.8, 8.4])
        : haven ? (spec.solo ? (spec.double ? [7.5, 7.7] : [3.5, 5.7])
        : spec.garage === false ? [13.4, 13.6] : [6.8, 8.7])
        : split ? (spec.solo ? [4.3, 7.8] : spec.wing ? [12, 14.8] : [6.3, 10.6])
        : ocean ? (spec.solo ? [3.2, 6.4] : !spec.wing ? [6.2, 9.4] : id === '0017580' ? [12.3, 12.5] : [9.4, 10.6])
        : spec.solo ? [wide && spec.garage === false ? 2.7 : 2.9, 6.8]
        : gellert.includes(id) ? [9.1, 9.7] : spec.wing ? [8.4, 9.1] : wide ? [6.2, 9.1] : [6.3, 8.7]
      assert.ok(length > least && length < most, id + ' front is ' + length.toFixed(1) + ' m')
      // A two-car door needs 5.1 m with its frame. Under one half of a narrower front it runs on under the other
      // half and needs 5.6 m of wall.
      if (spec.double) assert.ok(length / (spec.solo ? 1 : 2) > 5.1 || (!spec.solo && spec.single && length > 5.6),
        id + ' has room for a two-car door')
      for (const [span] of spec.windows) assert.ok(span < length / (spec.solo ? 1 : 2) - 0.3, id + ' window fits')
      if (spec.room) assert.ok(spec.garage === false ? spec.room[0] < length / (spec.solo ? 1 : 2) - 0.3
        : !spec.solo && spec.single !== undefined && spec.room[0] < length / 2 - 0.3, id + ' room fits')
      return { a, b, spec }
    })
    assert.notEqual(walls[0].a, walls[1]?.a)
    // A row along Eucalyptus faces north and runs east to west, and one along Gellert the other way.
    if (eucalyptusLake.includes(id) || gellertLake.includes(id)) {
      for (const [i, { a, b }] of walls.entries()) assert.ok(side(i) ? (id === '0023440' ? b[1] > a[1] : b[1] < a[1])
        : eucalyptusLake.includes(id) ? b[0] < a[0] : b[0] > a[0], id + ' faces its street')
      continue
    }
    if (eucalyptusSouth.includes(id) || gellertNorth.includes(id)) {
      for (const [i, { a, b }] of walls.entries()) {
        // The side street is Everglade, to the east, at 1701 and Clearfield, to the west, at the other two.
        const faces = side(i) ? (id === '0024630' ? b[1] < a[1] : b[1] > a[1])
          : eucalyptusSouth.includes(id) ? b[0] < a[0] : b[0] > a[0]
        assert.ok(faces, id + ' faces its street')
      }
      continue
    }
    // Each row faces its own street: the west row of a block runs north to south, the east row south to north.
    const west = [middlefield, riverton, springfield, everglade, evergladeSouth, gellert, morningsideEast,
      gellertSouth, morningsideOcean, westmoorlandEast, havensideEast, evergladeEast, springfieldEast,
      springfieldNorth, clearfieldEast, evergladeLake, rivertonSchool, middlefieldSylvan].some((row) => row.includes(id))
    assert.ok(west || [sylvan, middlefieldWest, rivertonWest, springfieldWest, springfieldSouth, morningsideWest,
      clearfield, morningsideSouth, clearfieldSouth, westmoorland, havenside, evergladeOcean, springfieldOcean,
      rivertonOcean, rivertonNorth, evergladeWest, middlefieldLake, middlefieldSchool].some((row) => row.includes(id)), id)
    for (const { a, b, spec } of walls) if (!plainSide(spec))
      assert.ok(west ? b[1] > a[1] : b[1] < a[1], id + ' faces its street')
  }
})

test('both rows keep the street order counted from Sloat Boulevard', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  const mid = (id) => found.get(id).reduce((sum, v) => sum + v[1], 0) / found.get(id).length
  for (const row of [middlefield, sylvan, riverton, middlefieldWest]) {
    assert.equal(row.length, 24)
    for (let i = 1; i < row.length; i++) assert.ok(mid(row[i]) > mid(row[i - 1]), row[i] + ' is south of ' + row[i - 1])
  }
  for (const row of [rivertonWest, springfield, springfieldWest, everglade, evergladeSouth, springfieldSouth,
    morningsideWest, gellert, morningsideEast, clearfield, morningsideSouth, gellertSouth, morningsideOcean,
    clearfieldSouth, westmoorland, westmoorlandEast, havenside, havensideEast, evergladeOcean, evergladeEast,
    springfieldOcean, springfieldEast, rivertonOcean, springfieldNorth, rivertonNorth, clearfieldEast, evergladeWest,
    evergladeLake, rivertonSchool, middlefieldSchool, middlefieldSylvan])
    for (let i = 1; i < row.length; i++) assert.ok(mid(row[i]) > mid(row[i - 1]), row[i] + ' is south of ' + row[i - 1])
  const across = (id) => found.get(id).reduce((sum, v) => sum + v[0], 0) / found.get(id).length
  for (const row of [[...eucalyptusSouth].reverse(), gellertNorth, gellertLake, eucalyptusLake])
    for (let i = 1; i < row.length; i++) assert.ok(across(row[i]) > across(row[i - 1]), row[i] + ' is east of ' + row[i - 1])
  // The corner houses, the house seen only at a frame edge and the one never photographed stay as they were.
  const plain = [...middlefield, ...sylvan].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(plain, ['0044943', '0087756', '0044309', '0122287', '0030994'])
  // The three canted bays on Middlefield carry one picture window over one garage.
  for (const id of ['0071826', '0071040', '0089928']) {
    assert.equal(found.get(id).length, 8, id)
    assert.ok(lakeshoreRows[id][0][1].solo, id)
  }
  // The three flat fronts south of the stepped run are drawn whole.
  for (const id of ['0124049', '0126284', '0121858']) {
    assert.equal(found.get(id).length, 4, id)
    assert.equal(lakeshoreRows[id].length, 1)
    assert.equal(lakeshoreRows[id][0][1].single, -1)
  }
  assert.equal(lakeshoreRows['0046262'][0][1].garage, false)
  // West of Middlefield the corners, the house behind its palms and two seen only at a frame edge stay.
  const open = [...riverton, ...middlefieldWest].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(open, ['0050044', '0117694', '0108855', '0031938', '0043680', '0129626', '0042346'])
})

test('Riverton and Middlefield fronts put the garage at the downhill end', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  // On Riverton the garage is the south half of every front but the grey house at number 36.
  for (const id of riverton) {
    const fronts = lakeshoreRows[id]
    if (!fronts) continue
    assert.equal(fronts.length, 1, id)
    assert.equal(fronts[0][1].single, id === '0123104' ? -1 : 1, id)
    assert.equal(fronts[0][1].bay, fronts[0][1].single, id)
    assert.ok(fronts[0][1].gate !== undefined || fronts[0][1].entry !== undefined, id)
  }
  // The taller footprints keep their eaves level with the row.
  for (const [id, least] of [['0109095', 1.5], ['0092188', 2.8]]) assert.ok(lakeshoreRows[id][0][1].drop > least, id)
  // On Middlefield the seven houses nearest Sloat step forward over the garage; the rest are flat.
  const stepped = middlefieldWest.filter((id) => lakeshoreRows[id]?.length === 2)
  assert.deepEqual(stepped, ['0074838', '0082171', '0075970', '0079426', '0080263', '0072414', '0122023'])
  for (const id of stepped) {
    const p = found.get(id)
    assert.equal(p.length, 6, id)
    const at = (x) => p.findIndex((v) => v[0] === x)
    const [garage, tunnel] = lakeshoreRows[id]
    assert.ok(garage[1].solo && garage[1].garage !== false && garage[1].gate === undefined, id)
    assert.ok(tunnel[1].solo && tunnel[1].garage === false && tunnel[1].gate !== undefined, id)
    assert.equal(garage[1].wall, tunnel[1].wall, id)
    // The garage wall ends where the step back to the tunnel wall begins.
    assert.equal((at(garage[0]) + 2) % p.length, at(tunnel[0]), id)
    const end = p[(at(garage[0]) + 1) % p.length], start = p[at(tunnel[0])]
    const step = Math.hypot(end[0] - start[0], end[1] - start[1])
    assert.ok(step > 0.4 && step < 0.9 && end[0] > start[0], id + ' garage stands forward')
    assert.ok(p[at(garage[0])][1] > start[1], id + ' garage is south of its tunnel')
  }
  for (const id of middlefieldWest) {
    const fronts = lakeshoreRows[id]
    if (!fronts || fronts.length === 2) continue
    assert.equal(fronts[0][1].single, -1, id)
    assert.equal(fronts[0][1].bay, -1, id)
    assert.ok(fronts[0][1].gate !== undefined, id)
  }
})

test('Riverton keeps its garages south of the entries and Springfield its wings south of the garages', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  // Only the two Sloat corner houses stay as they were.
  const open = [...rivertonWest, ...springfield].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(open, ['0024705', '0030082'])
  // The row faces east, so its walls run south to north and the first half is the south one.
  const whole = rivertonWest.filter((id) => lakeshoreRows[id]?.length === 1)
  assert.deepEqual(whole, ['0074380', '0080460'])
  assert.equal(lakeshoreRows['0074380'][0][1].single, -1)
  assert.ok(lakeshoreRows['0074380'][0][1].gate !== undefined)
  // Number 31 alone has its garage at the north end, beside a recessed door.
  assert.equal(lakeshoreRows['0080460'][0][1].single, 1)
  assert.ok(lakeshoreRows['0080460'][0][1].entry !== undefined && lakeshoreRows['0080460'][0][1].steep)
  for (const id of ['0068312', '0076514', '0065107', '0080733', '0082011']) {
    const p = found.get(id)
    assert.equal(p.length, 6, id)
    const at = (x) => p.findIndex((v) => v[0] === x)
    const [garage, entry] = lakeshoreRows[id]
    assert.ok(garage[1].solo && garage[1].garage !== false && garage[1].gate === undefined, id)
    assert.ok(entry[1].solo && entry[1].garage === false, id)
    assert.equal(garage[1].wall, entry[1].wall, id)
    assert.ok(garage[1].windows[0][0] > entry[1].windows[0][0], id)
    assert.equal((at(garage[0]) + 2) % p.length, at(entry[0]), id)
    assert.ok(p[at(garage[0])][1] > p[at(entry[0])][1], id + ' garage is south of its entry')
    // At 23 and 27 the entry half stands forward, at 7, 11 and 15 the garage half.
    const end = p[(at(garage[0]) + 1) % p.length], start = p[at(entry[0])]
    const step = Math.hypot(end[0] - start[0], end[1] - start[1])
    assert.ok(step > 0.5 && step < 0.8, id)
    assert.equal(start[0] > end[0], id === '0080733' || id === '0082011', id)
  }
  // Each Springfield house is a bedroom over the garage beside a lower wing, with no door on the street.
  for (const id of springfield.slice(1)) {
    assert.equal(found.get(id).length, 4, id)
    assert.equal(lakeshoreRows[id].length, 1, id)
    const spec = lakeshoreRows[id][0][1]
    assert.equal(spec.single, -1, id)
    assert.equal(spec.wing, 1, id)
    assert.ok(spec.gate === undefined && spec.entry === undefined && spec.hip === undefined, id)
  }
})

test('Everglade and the west side of Springfield keep each wing on the half the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  // The Springfield corner, the tall pink house and the two houses seen only from the Sloat end stay as they were.
  const open = [...everglade, ...springfieldWest].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(open, ['0027532', '0043542', '0051235', '0040320'])
  // The Everglade corner is two walls: a low wing without a garage, then the garage block a metre behind it.
  const corner = lakeshoreRows['0027592'], shape = found.get('0027592')
  assert.equal(corner.length, 2)
  const [wing, block] = corner.map(([x]) => shape.findIndex((v) => v[0] === x))
  assert.ok(wing >= 0 && block === (wing + 2) % shape.length)
  assert.ok(shape[block][1] > shape[wing][1] && shape[block][0] - shape[wing][0] > 0.8)
  assert.ok(corner[0][1].solo && corner[0][1].garage === false && corner[0][1].wing === 1)
  assert.ok(corner[1][1].solo && corner[1][1].garage !== false && corner[1][1].wing === undefined)
  // Everglade faces west, so the first half is the north one: the wing is north of the garage.
  for (const id of ['0045232', '0047561', '0045355']) {
    const spec = lakeshoreRows[id][0][1]
    assert.equal(found.get(id).length, 4, id)
    assert.equal(spec.wing, -1, id)
    assert.equal(spec.single, 1, id)
  }
  // The two houses nearest Emerald Lane have two full storeys over a pair of garage doors.
  for (const id of ['0097954', '0091820']) {
    const spec = lakeshoreRows[id][0][1]
    assert.ok(spec.single === undefined && spec.garage !== false && spec.wing === undefined && !spec.solo, id)
  }
  // Both corners of the tan front share one x, so its entry names the northern one.
  const tan = found.get('0097954')
  assert.equal(tan.filter((v) => v[0] === lakeshoreRows['0097954'][0][0]).length, 2)
  assert.equal(lakeshoreRows['0097954'][0][2], Math.min(...tan.filter((v) => v[0] === -7957.11).map((v) => v[1])))
  // Springfield's west side faces east, so the first half is the south one: the wing is south of the garage.
  for (const id of ['0049650', '0049505']) {
    const spec = lakeshoreRows[id][0][1]
    assert.equal(spec.wing, -1, id)
    assert.equal(spec.single, 1, id)
    assert.ok(spec.gate === undefined && spec.entry === undefined, id)
  }
})

test('south of Emerald Lane each stepped footprint has its wing and its garage block on the walls the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  // The Ocean Avenue corners, the house seen only from the south and the one seen only at a frame edge stay as they were.
  const open = [...evergladeSouth, ...springfieldSouth].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(open, ['0028233', '0085309', '0059069', '0025514'])
  // Street walls of a footprint, north to south, with how far each stands toward the street.
  const walls = (id, sign) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec]) => {
      const i = p.findIndex((v) => v[0] === x), a = p[i], b = p[(i + 1) % p.length]
      return { spec, z: (a[1] + b[1]) / 2, out: sign * (a[0] + b[0]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // Seven whole fronts on Everglade, each two storeys over a pair of garage doors.
  for (const id of ['0069975', '0072001', '0050892', '0044704', '0093444', '0098357', '0041978']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === undefined && front[1].garage !== false, id)
  }
  // The yellow house between them is stepped: its north half stands forward, and both halves have a garage.
  const [bay, sided] = walls('0100600', -1)
  assert.ok(bay.out - sided.out > 0.8 && bay.spec.garage !== false && sided.spec.garage !== false)
  // The two low houses before the Ocean corner share one plan: wing north and forward, garage block behind.
  for (const id of ['0085913', '0084516']) {
    const [wing, block] = walls(id, -1)
    assert.ok(wing.length > 4.5 && block.length < 3.6 && wing.out - block.out > 2, id)
    assert.ok(wing.spec.garage === false && block.spec.garage !== false, id)
  }
  // On Springfield the wing is the south wall of every house. It is the longer wall and stands forward,
  // except at number 63, where the garage block does.
  for (const id of springfieldSouth.filter((id) => lakeshoreRows[id])) {
    const [block, wing] = walls(id, 1)
    const reversed = id === '0030155'
    assert.ok(wing.spec.garage === false && block.spec.garage !== false, id)
    assert.equal(wing.out > block.out, !reversed, id)
    assert.equal(wing.length > block.length, !reversed, id)
    assert.ok(Math.abs(wing.out - block.out) > 1, id)
  }
})

test('between Gellert and Morningside each front keeps the garage, wing and step the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  // The three corner houses and two houses seen only along the street stay as they were.
  assert.deepEqual(morningsideWest.filter((id) => !lakeshoreRows[id]), ['0036887', '0052831', '0051515', '0024320'])
  assert.deepEqual(gellert.filter((id) => !lakeshoreRows[id]), ['0018339'])
  // Street walls of a footprint, north to south, with how far each stands toward the street.
  const walls = (id, sign) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec]) => {
      const i = p.findIndex((v) => v[0] === x), a = p[i], b = p[(i + 1) % p.length]
      return { spec, z: (a[1] + b[1]) / 2, out: sign * (a[0] + b[0]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // Morningside faces east, so the first half of a front is the south one. Seven fronts are drawn whole, with
  // a pair of garage doors and the bay, where there is one, on the north half.
  for (const id of ['0067766', '0061138', '0064708', '0095732', '0089497', '0042697', '0075123']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === undefined && front[1].garage !== false, id)
    assert.ok(front[1].bay === undefined || front[1].bay === 0 || front[1].bay === 1, id)
  }
  // The two split-level houses have the garage under the south half and the low wing on the north.
  for (const id of ['0057499', '0033545']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && front[1].single === -1 && front[1].bay === -1 && front[1].wing === 1, id)
  }
  // Three stepped fronts: the north wall is the longer one and stands forward, and both walls have a garage door.
  for (const id of ['0055471', '0056652', '0054826']) {
    const [north, south] = walls(id, 1)
    assert.ok(north.length > 4.8 && south.length > 3.6 && south.length < 3.9, id)
    assert.ok(north.out - south.out > 0.8 && north.out - south.out < 1.3, id)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage !== false, id)
    assert.ok(north.spec.windows[0][0] > south.spec.windows[0][0], id)
  }
  assert.equal(lakeshoreRows['0055471'][0][1].gable, 1)
  // The grey house north of them is drawn on its wider north wall only.
  const [grey, none] = walls('0091784', 1)
  assert.ok(!none && grey.spec.solo && grey.length > 6 && grey.spec.garage !== false)
  // Gellert faces west, so the first half is the north one. The ranch house has no garage on the street
  // and a low eave under a hipped roof.
  const ranch = lakeshoreRows['0026131'][0][1]
  assert.ok(ranch.garage === false && ranch.hip && ranch.drop > 1 && !ranch.solo)
  // The white house: its block over the garage, then the first face of the canted bay south of it.
  const [block, face] = walls('0023719', -1)
  assert.ok(block.spec.garage !== false && face.spec.garage === false && block.length > 4.4 && face.length < 3.3)
  assert.ok(block.spec.steep && face.spec.steep)
  // The tan house: the gabled wing is south of the garage block and stands 2.6 m forward of it.
  const [garage, wing] = walls('0019379', -1)
  assert.ok(garage.spec.garage !== false && wing.spec.garage === false && wing.spec.gable === 1)
  assert.ok(wing.out - garage.out > 2.4 && wing.out - garage.out < 3.6)
  // The two southern houses keep the garage under the north half.
  for (const id of ['0024403', '0022351']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && front[1].single === -1 && !front[1].solo, id)
  }
  assert.ok(lakeshoreRows['0022351'][0][1].gables && lakeshoreRows['0022351'][0][1].lower !== undefined)
})

test('between Morningside and Clearfield each front keeps the garage, wing and step the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  // The four corner houses stay as they were. So does 0064338, which shows a clean photograph of its own wall.
  assert.deepEqual(morningsideEast.filter((id) => !lakeshoreRows[id]), ['0023818', '0025394'])
  assert.deepEqual(clearfield.filter((id) => !lakeshoreRows[id]), ['0024760', '0064338', '0024058'])
  assert.equal(morningsideEast.length, 17)
  assert.equal(clearfield.length, 17)
  // Street walls of a footprint, north to south, with how far each stands toward the street.
  const walls = (id, sign) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec]) => {
      const i = p.findIndex((v) => v[0] === x), a = p[i], b = p[(i + 1) % p.length]
      return { spec, z: (a[1] + b[1]) / 2, out: sign * (a[0] + b[0]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  const whole = (id) => {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === undefined && front[1].garage !== false, id)
  }
  // Morningside faces west here, so the first half of a front is the north one. The four split-level houses
  // have the low wing on the north and one garage under the south half. They are the four lowest footprints.
  const split = ['0046732', '0048653', '0043739', '0051200']
  for (const id of split) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && front[1].single === 1 && front[1].wing === -1, id)
  }
  const height = new Map()
  for (const tile of ['-33_20', '-33_21', '-34_21'])
    for (const lot of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) height.set(lot.id, lot.top - lot.base)
  const lowest = morningsideEast.slice(1, -1).sort((l, r) => height.get(l) - height.get(r)).slice(0, 4)
  assert.deepEqual(lowest.sort(), [...split].sort())
  for (const id of ['0061236', '0091649', '0093831', '0094195', '0048065', '0066575', '0093769', '0086389', '0074004'])
    whole(id)
  // Two fronts present two walls: both carry a garage door and the north wall is the longer.
  for (const id of ['0048706', '0067079']) {
    const [north, south] = walls(id, -1)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage !== false, id)
    assert.ok(north.length > south.length && south.length > 3.1 && Math.abs(north.out - south.out) < 0.5, id)
  }
  assert.ok(lakeshoreRows['0067079'].every(([, spec]) => spec.steep))
  // Clearfield faces east, so the first half is the south one. Seven fronts are drawn whole.
  for (const id of ['0083973', '0089794', '0064052', '0063853', '0066141', '0093084', '0041838']) whole(id)
  assert.equal(lakeshoreRows['0063853'][0][1].gable, 1)
  assert.equal(lakeshoreRows['0089794'][0][1].gable, 0)
  assert.ok(lakeshoreRows['0093084'][0][1].gables)
  // Four houses stand in two parts: the garage under the south part, and a lower wing forward of it. The step is
  // 2.5 to 3 m; wall midpoints lie 3 to 3.8 m apart east to west because the street runs a little east of north.
  for (const id of ['0087946', '0080432', '0103353', '0087881']) {
    const [north, south] = walls(id, 1)
    assert.ok(north.spec.garage === false && south.spec.garage !== false, id)
    assert.ok(north.out - south.out > 3 && north.out - south.out < 3.8, id)
    assert.ok(north.spec.wing === 1 || north.spec.drop >= 1, id)
    assert.ok(north.spec.windows[0][0] > south.spec.windows[0][0], id)
  }
  // Two stepped fronts: the longer north wall stands a metre or so forward, and both walls have a garage door.
  for (const id of ['0048320', '0087168']) {
    const [north, south] = walls(id, 1)
    assert.ok(north.spec.garage !== false && south.spec.garage !== false, id)
    assert.ok(north.length > 5 && south.length < 3.6 && north.out - south.out > 0.8 && north.out - south.out < 1.6, id)
  }
  // The grey house under the steep roof: a balcony and no garage on its narrow south wall.
  const [wide, narrow] = walls('0097405', 1)
  assert.ok(wide.spec.garage !== false && narrow.spec.garage === false && narrow.spec.rail === 1 && narrow.length < 2.9)
  assert.ok(wide.spec.steep && narrow.spec.steep)
  // A forward wing draws no garage door and stops short of the roof line. The part behind it has one door.
  const draw = (spec, len) => {
    const faces = []
    const batch = { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out], ledge() {},
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, 5.3, true, spec)
    return faces
  }
  const [wing, tall] = walls('0080432', 1)
  const low = draw(wing.spec, wing.length), high = draw(tall.spec, tall.length)
  assert.equal(low.filter((f) => f.w === 2.9 && f.h > 1).length, 0)
  assert.equal(high.filter((f) => f.w === 2.9 && f.h > 1).length, 1)
  const reach = (faces, colour) => Math.max(...faces.filter((f) => f.colour === colour).map((f) => f.y + f.h))
  assert.ok(reach(low, wing.spec.wall) < reach(high, tall.spec.wall) - 0.8)
})

test('south of Ocean Avenue each split-level front keeps the garage, wing and step the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  assert.equal(morningsideSouth.length, 19)
  assert.equal(gellertSouth.length, 17)
  // The corner houses, three seen only along the street and those seen only across the park stay as they were.
  assert.deepEqual(morningsideSouth.filter((id) => !lakeshoreRows[id]),
    ['0019583', '0014006', '0016852', '0017768', '0007042'])
  assert.deepEqual(gellertSouth.filter((id) => !lakeshoreRows[id]),
    ['0024357', '0017389', '0020243', '0014235', '0021781', '0038592'])
  // Street walls of a footprint, north to south, with how far each stands toward the street.
  const walls = (id) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec, z]) => {
      const i = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1]), a = p[i], b = p[(i + 1) % p.length]
      return { spec, a, b, z: (a[1] + b[1]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // How far the south wall stands toward the street from the line of the north wall. The streets bend, so
  // this is measured square to the wall.
  const step = (id) => {
    const [north, south] = walls(id)
    const nx = -(north.b[1] - north.a[1]) / north.length, nz = (north.b[0] - north.a[0]) / north.length
    return ((south.a[0] + south.b[0]) / 2 - north.a[0]) * nx + ((south.a[1] + south.b[1]) / 2 - north.a[1]) * nz
  }
  // Morningside faces east. Twelve houses stand in two parts with the garage under the north one.
  const parts = ['0020634', '0015794', '0019527', '0016018', '0019654', '0021148', '0016973', '0017214', '0017066',
    '0016848', '0013365', '0017469']
  for (const id of parts) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage === false, id)
    // A one-storey wing there has the taller part past its last corner.
    assert.ok(south.spec.wing === undefined || south.spec.wing === -1, id)
    assert.equal(north.spec.wing, undefined, id)
  }
  // The south part stands 1.6 to 3.1 m forward at six of them and 0.4 to 1.1 m back at the other six.
  for (const id of ['0020634', '0019527', '0021148', '0016973', '0017066', '0017469'])
    assert.ok(step(id) > 1.6 && step(id) < 3.2, id + ' ' + step(id).toFixed(2))
  for (const id of ['0015794', '0016018', '0019654', '0017214', '0016848', '0013365'])
    assert.ok(step(id) < -0.4 && step(id) > -1.2, id + ' ' + step(id).toFixed(2))
  // Two houses present one wall: the wing on its south half and one garage under the north.
  for (const id of ['0018910', '0018564']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === 1 && front[1].wing === -1 && !front[1].double, id)
  }
  // The navy house is the tallest footprint on its side and the only one drawn with a third level.
  const height = new Map()
  for (const tile of ['-34_21', '-34_22'])
    for (const lot of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) height.set(lot.id, lot.top - lot.base)
  const tallest = (row) => [...row].sort((l, r) => height.get(r) - height.get(l))
  assert.equal(tallest(morningsideSouth.slice(1, -1))[0], '0016973')
  assert.ok(lakeshoreRows['0016973'].every(([, spec]) => spec.drop === 1.5 && spec.third))
  for (const id of parts.filter((id) => id !== '0016973'))
    assert.ok(lakeshoreRows[id].every(([, spec]) => spec.drop === undefined), id)
  // Gellert faces west, so the first half is the north one and a wing has the taller part past its first corner.
  for (const id of ['0017332', '0014091', '0019058', '0016939']) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === -1 && front[1].wing === 1, id)
  }
  assert.ok(lakeshoreRows['0014091'][0][1].double && !lakeshoreRows['0017332'][0][1].double)
  assert.equal(lakeshoreRows['0019058'][0][1].gable, -1)
  for (const id of ['0014157', '0015516', '0014013']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && north.spec.garage !== false && south.spec.garage === false && south.spec.wing === 1, id)
    // The wing stands 1 to 1.9 m back from the part over the garage.
    assert.ok(step(id) < -1 && step(id) > -1.9, id + ' ' + step(id).toFixed(2))
  }
  // The half-timbered house: two garage doors under the north part, then the gabled wing.
  const [timber, wing] = walls('0015725')
  assert.ok(!timber.spec.solo && timber.spec.single === undefined && timber.spec.hip && timber.length < 6.5)
  assert.ok(wing.spec.solo && wing.spec.garage === false && wing.spec.gable === 1)
  // The brick house: its portico wall is the south one, 3.6 m forward, with the gallery across it.
  const [brick, portico] = walls('0024654')
  assert.ok(step('0024654') > 3.4 && step('0024654') < 3.8)
  assert.ok(portico.spec.rail === 0 && portico.spec.gable === 1 && portico.spec.garage === false)
  assert.ok(brick.spec.single === -1 && brick.spec.entry !== undefined && brick.spec.lower === portico.spec.lower)
  // The two tallest footprints of the row that are drawn are the three-storey house and the brick house's neighbour.
  assert.equal(tallest(gellertSouth.filter((id) => lakeshoreRows[id]))[0], '0036419')
  const [bayNorth, baySouth] = walls('0036419')
  assert.ok(bayNorth.spec.deck && baySouth.spec.gable === 1 && bayNorth.spec.drop === 2.9 && baySouth.spec.drop === 2.9)
  assert.ok(bayNorth.spec.garage !== false && baySouth.spec.garage !== false && !bayNorth.spec.double)
  assert.ok(Math.abs(step('0036419')) < 0.6)
  const [aqua, back] = walls('0014637')
  assert.ok(!aqua.spec.solo && aqua.spec.single === -1 && aqua.spec.double && aqua.length > 10 && back.spec.solo)
  assert.ok(step('0014637') < -1.1 && step('0014637') > -1.4)
  // A two-car door is 4.9 m wide with eight lights. Nothing else about the front changes.
  const draw = (spec, len) => {
    const faces = [], quads = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }), triangle() {}, rod() {},
      box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out], ledge() {},
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, 5.6, true, spec)
    return { faces, quads }
  }
  const pink = lakeshoreRows['0019527'].find(([, spec]) => spec.double)[1]
  const two = draw(pink, 5.5).faces, one = draw({ ...pink, double: undefined }, 5.5).faces
  assert.equal(two.filter((f) => f.colour === pink.door && f.w === 4.9).length, 1)
  assert.equal(one.filter((f) => f.colour === pink.door && f.w === 2.9).length, 1)
  assert.equal(two.filter((f) => f.colour === pink.lights).length, 8)
  assert.equal(one.filter((f) => f.colour === pink.lights).length, 4)
  for (const f of two.filter((f) => f.colour === pink.lights)) assert.ok(f.u > 0.3 && f.u + f.w < 5.2 && f.w > 0.3)
  assert.equal(two.length - one.length, 4)
  // A wing on a wall of its own leans on the taller part: its slope is square at that end and hipped at the other.
  const low = lakeshoreRows['0020634'].find(([, spec]) => spec.wing)[1]
  const slope = (spec) => draw(spec, 5.6).quads.find((q) => q.colour === spec.tile).pts
  const ridge = (pts) => pts.filter((v) => v[1] > 5.6 - 0.86 + 0.5).map((v) => v[0]).sort((l, r) => l - r)
  const [a, b] = ridge(slope(low)), [c, d] = ridge(slope({ ...low, wing: 1 }))
  assert.ok(Math.abs(a - 1.16) < 0.01 && Math.abs(b - 5.6) < 0.01)
  assert.ok(Math.abs(c) < 0.01 && Math.abs(d - 4.44) < 0.01)
  // Its eave lies as far below the roof line as the photograph shows, and the slope still reaches that line.
  const eave = (spec) => Math.max(...draw(spec, 5.6).faces.filter((f) => f.colour === spec.wall).map((f) => f.y + f.h))
  const crest = (spec) => Math.max(...slope(spec).map((v) => v[1]))
  const depth = (spec) => Math.min(...slope(spec).map((v) => v[2]))
  assert.equal(low.eave, 1.7)
  assert.ok(Math.abs(eave(low) - 3.9) < 0.01 && Math.abs(crest(low) - 5.76) < 0.01)
  const plain = { ...low, eave: undefined }
  assert.ok(Math.abs(eave(plain) - 4.74) < 0.01 && Math.abs(crest(plain) - 5.76) < 0.01)
  assert.ok(Math.abs(depth(plain) + 1.9) < 0.01 && depth(low) < -2.8 && depth(low) > -3)
  // Every wing in the block is one to 1.7 m below its roof line, but for the green house where the two eaves
  // are level in the photograph.
  for (const id of [...morningsideSouth, ...gellertSouth]) for (const [, spec] of lakeshoreRows[id] ?? []) {
    if (spec.wing === undefined) assert.equal(spec.eave, undefined, id)
    else if (id !== '0017469') assert.ok(spec.eave >= 1 && spec.eave <= 1.7, id)
  }
  assert.equal(lakeshoreRows['0017469'].find(([, spec]) => spec.wing)[1].eave, undefined)
})

test('between Morningside and Clearfield south of Ocean Avenue each front keeps the garage, wing and step the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  assert.equal(morningsideOcean.length, 23)
  assert.equal(clearfieldSouth.length, 11)
  // The two corner houses on Morningside, seen only from across Ocean Avenue and the boulevard, stay as they were.
  assert.deepEqual(morningsideOcean.filter((id) => !lakeshoreRows[id]), ['0027788', '0007276'])
  assert.ok(clearfieldSouth.every((id) => lakeshoreRows[id]))
  // Street walls of a footprint, north to south.
  const walls = (id) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec, z]) => {
      const i = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1]), a = p[i], b = p[(i + 1) % p.length]
      return { spec, a, b, z: (a[1] + b[1]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // How far the south wall stands toward the street from the line of the north wall, square to that wall.
  const step = (id) => {
    const [north, south] = walls(id)
    const nx = -(north.b[1] - north.a[1]) / north.length, nz = (north.b[0] - north.a[0]) / north.length
    return ((south.a[0] + south.b[0]) / 2 - north.a[0]) * nx + ((south.a[1] + south.b[1]) / 2 - north.a[1]) * nz
  }
  // Morningside faces west, so the first half is the north one. At every house the part over the garage is
  // on the north and the one-storey wing on the south, with the taller part past the wing's first corner.
  const whole = ['0020626', '0041900', '0024197', '0025689', '0021635', '0018716', '0022399', '0019990', '0021247']
  for (const id of whole) {
    const [front, more] = lakeshoreRows[id]
    assert.ok(!more && !front[1].solo && front[1].single === -1 && front[1].wing === 1 && !front[1].double, id)
  }
  const parts = ['0024446', '0026458', '0027695', '0027929', '0022617', '0024466', '0025978', '0023943', '0022635',
    '0024785', '0019107']
  for (const id of parts) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage === false, id)
    assert.ok(north.spec.wing === undefined && south.spec.wing === 1 && !north.spec.double, id)
  }
  assert.deepEqual([...whole, ...parts, '0027702'].sort(), morningsideOcean.slice(1, -1).sort())
  // The wing stands 1.3 to 1.9 m forward of the part over the garage at nine of the eleven.
  const flush = ['0027695', '0022635']
  for (const id of parts.filter((id) => !flush.includes(id)))
    assert.ok(step(id) > 1.3 && step(id) < 1.9, id + ' ' + step(id).toFixed(2))
  // The other two are the house with the canted bay, whose wing wall is the long face of the bay, and the house
  // with the green gable, whose wing is the shorter wall.
  for (const id of flush) {
    const [north, south] = walls(id)
    assert.ok(Math.abs(step(id)) < 0.6 && south.length < north.length && south.length < 3.8, id)
  }
  assert.ok(lakeshoreRows['0027695'].every(([, spec]) => spec.wing !== undefined || (spec.hip && spec.steep)))
  // The half-timbered house is the one front with two gables and no wing.
  const [timber, more] = lakeshoreRows['0027702']
  assert.ok(!more && timber[1].gables && timber[1].single === -1 && timber[1].wing === undefined)
  assert.equal(morningsideOcean.filter((id) => lakeshoreRows[id]?.some(([, spec]) => spec.gables)).length, 1)
  // The pink house with the red trim is the tallest footprint drawn on its side.
  const height = new Map()
  for (const tile of ['-34_21', '-34_22', '-33_22'])
    for (const lot of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) height.set(lot.id, lot.top - lot.base)
  const tallest = (row) => [...row].sort((l, r) => height.get(r) - height.get(l))[0]
  assert.equal(tallest(morningsideOcean.filter((id) => lakeshoreRows[id])), '0021247')
  assert.ok(lakeshoreRows['0021247'][0][1].hip)
  // Clearfield faces east, so the first half is the south one. Three split-level houses in a row have the
  // part over the garage on the south, 2.7 to 3.2 m behind the wing.
  for (const id of ['0078601', '0081701', '0090566']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && north.spec.garage === false && north.spec.wing === 1, id)
    assert.ok(south.spec.solo && south.spec.garage !== false && south.spec.wing === undefined, id)
    assert.ok(step(id) < -2.7 && step(id) > -3.3, id + ' ' + step(id).toFixed(2))
  }
  // Three two-storey houses have a garage under each of two walls, the south one half a metre back.
  for (const id of ['0080762', '0062412', '0060096']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage !== false, id)
    assert.ok(north.spec.wing === undefined && south.spec.wing === undefined, id)
    assert.ok(step(id) < -0.5 && step(id) > -0.7, id + ' ' + step(id).toFixed(2))
    assert.ok(north.spec.windows[0][0] > south.spec.windows[0][0], id + ' has its wider window on the north')
  }
  // Four present one wall with a garage door under each half. The navy one is the shortest: its entry is in a
  // recess on the south that is not a front.
  for (const id of ['0058753', '0099427', '0064242', '0061384']) {
    const [front, extra] = lakeshoreRows[id]
    assert.ok(!extra && !front[1].solo && front[1].single === undefined && front[1].wing === undefined, id)
  }
  assert.ok(walls('0099427')[0].length < 6.3 && found.get('0099427').length > 4)
  // The white house has its balcony on the north half and its window box on the south.
  assert.ok(lakeshoreRows['0061384'][0][1].rail === 1 && lakeshoreRows['0061384'][0][1].bay === -1)
  assert.equal(lakeshoreRows['0058753'][0][1].rail, -1)
  // The corner house at the boulevard: a two-car door under the window on the north half, a low blank wing
  // with the chimney on the south.
  const corner = lakeshoreRows['0017580'][0][1]
  assert.ok(corner.single === 1 && corner.double && corner.wing === -1 && corner.blank === -1 && corner.hip)
  assert.equal(tallest(clearfieldSouth), '0017580')
  assert.equal([...morningsideOcean, ...clearfieldSouth].filter((id) => lakeshoreRows[id]?.some(([, spec]) =>
    spec.double)).length, 1)
  // Every wing in the block has its eave 0.9 to 1.8 m below the roof line.
  for (const id of [...morningsideOcean, ...clearfieldSouth]) for (const [, spec] of lakeshoreRows[id] ?? []) {
    if (spec.wing === undefined) assert.equal(spec.eave, undefined, id)
    else assert.ok(spec.eave >= 0.9 && spec.eave <= 1.8, id)
  }
})

test('on Westmoorland Drive each front keeps the garages, wing and step the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  assert.equal(westmoorland.length, 11)
  // The one-storey corner house on Ocean Avenue stays as it was.
  assert.deepEqual(westmoorland.filter((id) => !lakeshoreRows[id]), ['0021677'])
  // Street walls of a footprint, north to south.
  const walls = (id) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec, z]) => {
      const i = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1]), a = p[i], b = p[(i + 1) % p.length]
      return { spec, a, b, z: (a[1] + b[1]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // How far the south wall stands toward the street from the line of the north wall, square to that wall.
  const step = (id) => {
    const [north, south] = walls(id)
    const nx = -(north.b[1] - north.a[1]) / north.length, nz = (north.b[0] - north.a[0]) / north.length
    return ((south.a[0] + south.b[0]) / 2 - north.a[0]) * nx + ((south.a[1] + south.b[1]) / 2 - north.a[1]) * nz
  }
  // Westmoorland faces east, so the first half is the south one. Three houses present one wall with a garage
  // door under each half and the upper floor standing out over the north one.
  for (const id of ['0066904', '0061622', '0054002']) {
    const [front, extra] = lakeshoreRows[id]
    assert.ok(!extra && !front[1].solo && front[1].single === undefined && front[1].wing === undefined, id)
    assert.equal(front[1].bay, 1, id)
    assert.ok(walls(id)[0].length > 7.8, id + ' has one long street wall')
  }
  // On the olive house the window over the south door is the narrow one.
  assert.ok(lakeshoreRows['0061622'][0][1].windows[0][0] < lakeshoreRows['0061622'][0][1].windows[1][0])
  assert.equal(lakeshoreRows['0054002'][0][1].shelf, 1)
  // Four have a garage door under each of two walls, the longer north wall 0.5 to 0.9 m forward.
  for (const id of ['0069548', '0061183', '0073465', '0091275']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && south.spec.solo && north.spec.garage !== false && south.spec.garage !== false, id)
    assert.ok(north.spec.wing === undefined && south.spec.wing === undefined, id)
    assert.ok(step(id) < -0.5 && step(id) > -0.9, id + ' ' + step(id).toFixed(2))
    assert.ok(north.length > south.length + 1 && north.spec.windows[0][0] > south.spec.windows[0][0], id)
  }
  // The two footprints stepped by 3 m fix the count from both ends: the house with the shingled roofs and the
  // gabled house south of it. Each has a low part without a garage forward on the north.
  for (const id of ['0100085', '0090720']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && north.spec.garage === false && north.spec.wing === 1, id)
    assert.ok(south.spec.solo && south.spec.garage !== false && south.spec.wing === undefined, id)
    assert.ok(step(id) < -2.8 && step(id) > -3.3, id + ' ' + step(id).toFixed(2))
  }
  assert.deepEqual(westmoorland.filter((id) => lakeshoreRows[id]?.length === 2 && Math.abs(step(id)) > 1),
    ['0100085', '0090720'])
  const all = (id) => lakeshoreRows[id]?.map(([, spec]) => spec) ?? []
  assert.deepEqual(westmoorland.filter((id) => all(id).some((spec) => spec.steep)), ['0100085'])
  assert.deepEqual(westmoorland.filter((id) => all(id).some((spec) => spec.gable !== undefined)), ['0061183', '0090720'])
  // The gable is over the north wall of the grey house and over the south wall of the other.
  assert.equal(walls('0061183')[0].spec.gable, 1)
  assert.equal(walls('0090720')[1].spec.gable, 1)
  // The corner house at Eucalyptus Drive is the tallest: a garage under a railed window on the north wall, and
  // a low wing without a garage on the south wall, which stands 0.7 m forward.
  const height = new Map()
  for (const tile of ['-33_21', '-33_22'])
    for (const lot of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) height.set(lot.id, lot.top - lot.base)
  assert.equal([...westmoorland].sort((l, r) => height.get(r) - height.get(l))[0], '0033989')
  const [north, south] = walls('0033989')
  assert.ok(north.spec.garage !== false && north.spec.rail === 1 && north.spec.hip && north.spec.wing === undefined)
  assert.ok(south.spec.garage === false && south.spec.wing === -1)
  assert.ok(step('0033989') > 0.5 && step('0033989') < 0.8)
  // Every wing in the row has its eave 1.1 to 1.5 m below the roof line, and no door is a two-car door.
  for (const id of westmoorland) for (const spec of all(id)) {
    if (spec.wing === undefined) assert.equal(spec.eave, undefined, id)
    else assert.ok(spec.eave >= 1.1 && spec.eave <= 1.5, id)
    assert.equal(spec.double, undefined, id)
  }
})

test('between Westmoorland and Havenside each front keeps the garages, wing and step the photographs show', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  assert.equal(westmoorlandEast.length + havenside.length + eucalyptus.length, 16)
  // The one-storey corner houses on Ocean Avenue stay as they were. So do the two houses on Eucalyptus Drive,
  // which are seen only along the street from 40 m.
  assert.deepEqual([...westmoorlandEast, ...havenside, ...eucalyptus].filter((id) => !lakeshoreRows[id]),
    ['0025260', '0023345', '0093648', '0090485'])
  // Street walls of a footprint, north to south.
  const walls = (id) => {
    const p = found.get(id)
    return lakeshoreRows[id].map(([x, spec, z]) => {
      const i = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1]), a = p[i], b = p[(i + 1) % p.length]
      return { spec, a, b, z: (a[1] + b[1]) / 2, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.z - r.z)
  }
  // How far the south wall stands toward the street from the line of the north wall, square to that wall.
  const step = (id) => {
    const [north, south] = walls(id)
    const nx = -(north.b[1] - north.a[1]) / north.length, nz = (north.b[0] - north.a[0]) / north.length
    return ((south.a[0] + south.b[0]) / 2 - north.a[0]) * nx + ((south.a[1] + south.b[1]) / 2 - north.a[1]) * nz
  }
  const all = (id) => lakeshoreRows[id]?.map(([, spec]) => spec) ?? []
  const block = [...westmoorlandEast, ...havenside]
  // Seven houses present one wall with a garage door under each half: 110 to 150 Westmoorland and 111 and 121
  // Havenside.
  const flat = ['0065441', '0060145', '0093479', '0089172', '0088889', '0062916', '0060930']
  assert.deepEqual(block.filter((id) => lakeshoreRows[id]?.length === 1), flat)
  for (const id of flat) {
    const spec = lakeshoreRows[id][0][1]
    assert.ok(!spec.solo && spec.single === undefined && spec.garage !== false && spec.wing === undefined, id)
    assert.ok(walls(id)[0].length > 7.9 && walls(id)[0].length < 8.7, id)
  }
  // Westmoorland's east side faces west, so the first half is the north one. On 110 to 140 the upper floor
  // stands out over the north door, and on 110 the window there is the wide one over a brick garage storey.
  for (const id of ['0065441', '0060145', '0093479', '0089172']) assert.equal(lakeshoreRows[id][0][1].bay, -1, id)
  assert.equal(lakeshoreRows['0088889'][0][1].bay, undefined)
  assert.ok(lakeshoreRows['0065441'][0][1].windows[0][0] > lakeshoreRows['0065441'][0][1].windows[1][0] + 0.5)
  assert.deepEqual(block.filter((id) => all(id).some((spec) => spec.lower !== undefined)), ['0065441', '0077413'])
  // 130 has a gable over each half, and 140 and 150 a balcony before the south window.
  assert.deepEqual(block.filter((id) => all(id).some((spec) => spec.gables)), ['0093479'])
  for (const id of ['0089172', '0088889']) {
    assert.equal(lakeshoreRows[id][0][1].rail, 1, id)
    assert.ok(lakeshoreRows[id][0][1].hip && lakeshoreRows[id][0][1].iron === undefined, id)
  }
  // Havenside's west side faces east, so the first half is the south one. 111 and 121 have a railed window
  // over the south door. The pink house has a steep roof and its north half stands out; on the sage house the
  // whole upper floor does.
  for (const id of ['0062916', '0060930']) {
    assert.equal(lakeshoreRows[id][0][1].rail, -1, id)
    assert.ok(lakeshoreRows[id][0][1].iron !== undefined && lakeshoreRows[id][0][1].hip, id)
    assert.ok(lakeshoreRows[id][0][1].windows[0][0] < lakeshoreRows[id][0][1].windows[1][0], id)
  }
  assert.equal(lakeshoreRows['0062916'][0][1].bay, 1)
  assert.equal(lakeshoreRows['0060930'][0][1].bay, 0)
  assert.deepEqual(block.filter((id) => all(id).some((spec) => spec.steep)), ['0062916'])
  // 131 to 151 Havenside are stepped by 2.5 to 3.1 m: one garage under the south part, and a part without a
  // garage forward on the north. No other footprint of the block is stepped by 2 m.
  for (const id of ['0086824', '0085139', '0077413']) {
    const [north, south] = walls(id)
    assert.ok(north.spec.solo && north.spec.garage === false, id)
    assert.ok(south.spec.solo && south.spec.garage !== false && south.spec.wing === undefined, id)
    assert.ok(step(id) < -2.4 && step(id) > -3.2, id + ' ' + step(id).toFixed(2))
    assert.ok(north.length > south.length + 0.9 && north.spec.windows[0][0] > south.spec.windows[0][0], id)
  }
  assert.deepEqual(block.filter((id) => lakeshoreRows[id]?.length === 2 && Math.abs(step(id)) > 2),
    ['0086824', '0085139', '0077413'])
  // The north part is a lower wing on 131 and 151 and a gabled wing with a flower shelf on 141. The garage
  // part of 131 is gabled too, and that of 141 hipped.
  for (const id of ['0086824', '0077413']) {
    assert.equal(walls(id)[0].spec.wing, 1, id)
    assert.ok(walls(id)[0].spec.eave >= 0.6 && walls(id)[0].spec.eave <= 1, id)
  }
  assert.ok(walls('0085139')[0].spec.gable === 1 && walls('0085139')[0].spec.shelf === 1)
  assert.ok(walls('0085139')[0].spec.wing === undefined && walls('0085139')[1].spec.hip)
  assert.equal(walls('0086824')[1].spec.gable, 1)
  assert.deepEqual(block.filter((id) => all(id).some((spec) => spec.gable !== undefined)), ['0086824', '0085139'])
  // The mint house is the lowest footprint drawn, under flat roofs.
  const height = new Map()
  for (const tile of ['-33_21', '-33_22'])
    for (const lot of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) height.set(lot.id, lot.top - lot.base)
  assert.equal(block.filter((id) => lakeshoreRows[id]).sort((l, r) => height.get(l) - height.get(r))[0], '0077413')
  assert.ok(all('0077413').every((spec) => !spec.hip && spec.gable === undefined))
  // The two corner houses at Eucalyptus Drive. 170 Westmoorland has two garage doors on its north wall and a
  // lower wing without a garage on a flagstone base 1.5 m forward on its south wall.
  {
    const [north, south] = walls('0021198')
    assert.ok(!north.spec.solo && north.spec.single === undefined && north.spec.garage !== false && north.spec.hip)
    assert.ok(!south.spec.solo && south.spec.garage === false && south.spec.brick !== undefined && south.spec.hip)
    assert.ok(north.spec.drop === undefined && south.spec.drop > 0.4 && south.spec.drop < 0.8)
    assert.ok(south.spec.windows[0][0] < south.spec.windows[1][0])
    assert.ok(step('0021198') > 1.3 && step('0021198') < 1.7, step('0021198').toFixed(2))
  }
  // 161 Havenside has a two-car door on its north wall and a low wing without a garage 1.2 m forward on its
  // south wall.
  {
    const [north, south] = walls('0024579')
    assert.ok(north.spec.solo && north.spec.double && north.spec.garage !== false && north.spec.wing === undefined)
    assert.ok(south.spec.solo && south.spec.garage === false && south.spec.wing === -1 && south.spec.eave > 1)
    assert.ok(step('0024579') > 1 && step('0024579') < 1.4, step('0024579').toFixed(2))
  }
  assert.deepEqual(block.filter((id) => all(id).some((spec) => spec.double)), ['0024579'])
})

test('between Havenside and Everglade each front keeps the doors, bay and balcony the photographs show', async (t) => {
  const { lakeshoreRows, rowFront } = await load(t)
  const found = lots()
  assert.equal(havensideEast.length + evergladeOcean.length, 14)
  // The corner houses stay as they were, but for the pink one: three are one storey high and the fourth faces
  // Ocean Avenue. So does 120 Havenside, which is seen only along the street from 35 m.
  assert.deepEqual([...havensideEast, ...evergladeOcean].filter((id) => !lakeshoreRows[id]),
    ['0026195', '0048573', '0031718', '0020528'])
  const one = ['0067278', '0086762', '0085521', '0052061', '0062310', '0089488', '0094252', '0085991', '0081963']
  for (const id of one) assert.ok(lakeshoreRows[id].length === 1 && !lakeshoreRows[id][0][1].solo, id)
  const spec = (id) => lakeshoreRows[id][0][1]
  const draw = (front, len, top = 5.7) => {
    const faces = [], boxes = [], quads = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }), triangle() {}, rod() {},
      box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }, 0, top, true, front)
    return { faces, boxes, quads }
  }
  // Havenside faces west, so the first half of a wall is its north half. Everglade faces east, so it is the south.
  // 110 Havenside: a low north wing, and one garage under a braced white balcony on the south. Its steep roof
  // covers the south half alone.
  {
    const s = spec('0067278')
    assert.ok(s.single === 1 && s.wing === -1 && s.eave > 1.7 && s.eave < 2.1 && s.rail === 1 && s.iron === undefined)
    assert.ok(s.hip && s.steep && s.windows[0][0] > s.windows[1][0])
    const slope = draw(s, 8.3).quads.filter((q) => q.colour === s.tile && q.pts.some((v) => v[1] > 5.7 + 1.3))
    assert.equal(slope.length, 1)
    assert.ok(Math.abs(Math.min(...slope[0].pts.map((v) => v[0])) - 4.15) < 0.01)
    assert.ok(Math.abs(Math.max(...slope[0].pts.map((v) => v[0])) - 8.6) < 0.01)
    // Without the wing the same roof spans the house.
    const whole = draw({ ...s, wing: undefined }, 8.3).quads.find((q) => q.pts.some((v) => v[1] > 5.7 + 1.3))
    assert.ok(Math.abs(Math.min(...whole.pts.map((v) => v[0])) + 0.3) < 0.01)
  }
  // 130 Havenside and 141 Everglade have a boarded balcony front across the house: a metre high, standing out
  // from the wall under both windows.
  assert.deepEqual([...havensideEast, ...evergladeOcean].filter((id) => lakeshoreRows[id]?.some(([, s]) =>
    s.band !== undefined)), ['0086762', '0085991'])
  for (const id of ['0086762', '0085991']) {
    const s = spec(id), { boxes, faces } = draw(s, 8.3)
    const band = boxes.filter((b) => b.colour === s.band && b.h === 1)
    assert.equal(band.length, 1, id)
    assert.ok(band[0].w > 8.3 && band[0].out + band[0].d / 2 > 0.5, id)
    const top = band[0].y + 0.5
    for (const [, height] of s.windows) assert.ok(5.7 - 0.5 - height >= top - 0.001, id + ' window clears the band')
    assert.ok(s.brick !== undefined && s.hip && faces.filter((f) => f.colour === s.door && f.w === 2.9).length === 2, id)
  }
  assert.ok(spec('0086762').bay === undefined && spec('0085991').bay === 1 && spec('0085991').lower !== undefined)
  assert.ok(spec('0085991').lights !== undefined && spec('0086762').lights === undefined)
  // 140 Havenside: both halves stand out over a garage storey of another colour, under a taller blank block.
  {
    const s = spec('0085521')
    assert.ok(s.bay === 0 && s.lower !== undefined && s.lower !== s.wall && s.fascia !== undefined && !s.hip)
    assert.ok(s.drop > 1.1 && s.drop < 1.5 && s.third.length === 0 && s.windows[0][0] > s.windows[1][0])
  }
  // 150 Havenside: the north half stands out and the south half stops lower, with no hip.
  {
    const s = spec('0052061')
    assert.ok(s.bay === -1 && s.wing === 1 && s.eave > 0.3 && s.eave < 0.7 && !s.hip && s.single === undefined)
    assert.ok(s.windows[0][0] > s.windows[1][0] + 1)
  }
  // The pink corner house: a garage under a gable on its north wall, and a lower gabled wing without a garage
  // 2.3 m forward on its south wall.
  {
    const p = found.get('0024442')
    const walls = lakeshoreRows['0024442'].map(([x, s]) => {
      const i = p.findIndex((v) => v[0] === x), a = p[i], b = p[(i + 1) % p.length]
      return { s, a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.a[1] - r.a[1])
    assert.equal(walls.length, 2)
    const [north, south] = walls
    assert.ok(north.s.solo && north.s.garage !== false && north.s.gable === 1 && north.s.drop === undefined)
    assert.ok(south.s.solo && south.s.garage === false && south.s.gable === 1 && south.s.brick !== undefined)
    assert.ok(south.s.drop > 1 && south.s.drop < 1.4 && south.s.third.length === 0 && south.s.fascia === south.s.wall)
    assert.ok(north.length < 4 && south.length > 5.8)
    const nx = -(north.b[1] - north.a[1]) / north.length, nz = (north.b[0] - north.a[0]) / north.length
    const out = ((south.a[0] + south.b[0]) / 2 - north.a[0]) * nx + ((south.a[1] + south.b[1]) / 2 - north.a[1]) * nz
    assert.ok(out > 2.1 && out < 2.5, out.toFixed(2))
    assert.equal(north.s.wall, south.s.wall)
  }
  // 111 Everglade: one two-car door from the south end past the middle, an iron balcony on the south and a bay
  // on the north, under a steep roof across the house.
  {
    const s = spec('0062310')
    assert.ok(s.single === -1 && s.double && s.bay === 1 && s.rail === -1 && s.iron !== undefined && s.hip && s.steep)
    assert.ok(s.wing === undefined && s.windows[1][0] > s.windows[0][0] + 1)
    const doors = draw(s, 8).faces.filter((f) => f.colour === s.door && f.w === 4.9)
    assert.equal(doors.length, 1)
    assert.ok(doors[0].u > 0.3 && doors[0].u < 0.4 && doors[0].u + 4.9 > 4 && doors[0].u + 4.9 < 8)
    // A two-car door with room under its half stays in the middle of that half.
    const wide = draw(s, 11).faces.find((f) => f.colour === s.door && f.w === 4.9)
    assert.ok(Math.abs(wide.u + 2.45 - 2.75) < 0.001)
    // Under the other half it stops short of the far end.
    const far = draw({ ...s, single: 1 }, 8).faces.find((f) => f.colour === s.door && f.w === 4.9)
    assert.ok(Math.abs(far.u + 4.9 - 7.65) < 0.001)
  }
  assert.deepEqual([...havensideEast, ...evergladeOcean].filter((id) => lakeshoreRows[id]?.some(([, s]) => s.double)),
    ['0062310'])
  // 121 and 151 Everglade carry a boarded bay of another colour on the north half. 131 stands out on both halves.
  for (const id of ['0089488', '0081963']) {
    const s = spec(id)
    assert.ok(s.bay === 1 && s.upper !== undefined && s.upper !== s.wall && s.hip && !s.steep && s.single === undefined, id)
    assert.ok(s.windows[1][0] > s.windows[0][0], id)
    assert.ok(draw(s, 8).boxes.some((b) => b.colour === s.upper && b.u > 4), id)
  }
  assert.ok(spec('0094252').bay === 0 && spec('0094252').upper === undefined && spec('0094252').hip)
  // Only 110 Havenside and 111 Everglade have a balcony, and only they have a steep roof.
  assert.deepEqual(one.filter((id) => spec(id).rail !== undefined), ['0067278', '0062310'])
  assert.deepEqual(one.filter((id) => spec(id).steep), ['0067278', '0062310'])
})

test('between Everglade and Springfield each front keeps the doors, bay and wing the photographs show', async (t) => {
  const { lakeshoreRows, rowFront } = await load(t)
  const found = lots()
  const block = [...evergladeEast, ...springfieldOcean]
  assert.equal(block.length, 16)
  // The four corner houses stay as they were, and so does the remodelled house at 160 Everglade, whose stepped
  // parapets and recessed stair the row front cannot draw.
  assert.deepEqual(block.filter((id) => !lakeshoreRows[id]), ['0025760', '0076628', '0028004', '0030998', '0016964'])
  const one = ['0058411', '0063008', '0100333', '0088990', '0094654', '0090521', '0097939', '0097089']
  const stepped = ['0085861', '0041088', '0040403']
  for (const id of one) assert.ok(lakeshoreRows[id].length === 1 && !lakeshoreRows[id][0][1].solo, id)
  const spec = (id) => lakeshoreRows[id][0][1]
  const draw = (front, len, top = 5.7) => {
    const faces = [], boxes = [], quads = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }), triangle() {}, rod() {},
      box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }, 0, top, true, front)
    return { faces, boxes, quads }
  }
  const doors = (s, len) => draw(s, len).faces.filter((f) => f.colour === s.door && f.w === 2.9)
  // Everglade faces west, so the first half of a wall is its north half. Springfield faces east, so it is the
  // south. On both streets the upper floor stands out on the north half.
  for (const id of one) assert.equal(spec(id).bay, evergladeEast.includes(id) ? -1 : 1, id)
  // 110 Everglade: a flat roof with a dark edge over two doors between stone piers.
  {
    const s = spec('0058411')
    assert.ok(!s.hip && s.gable === undefined && s.fascia !== undefined && s.fascia !== s.trim && s.brick !== undefined)
    assert.equal(doors(s, 8.7).length, 2)
  }
  // 120 Everglade: boards over a brick garage storey, with shutters at the south window only.
  {
    const s = spec('0063008')
    assert.ok(s.lower !== undefined && s.lower !== s.wall && s.shutters !== undefined && s.plain === -1 && !s.hip)
    assert.ok(s.frame === s.trim && s.windows[0][0] > s.windows[1][0] + 0.8)
    assert.equal(doors(s, 8.3).length, 2)
    assert.equal(draw(s, 8.3).faces.filter((f) => f.colour === s.shutters).length, 2)
  }
  // 130 Everglade: a steep dark roof over the bay on the north, and a lower south half under its own slope.
  {
    const s = spec('0100333')
    assert.ok(s.wing === 1 && s.eave > 0.7 && s.eave < 1.1 && s.hip && s.steep && s.shutters !== undefined && s.plain === -1)
    const slope = draw(s, 8).quads.filter((q) => q.colour === s.tile && q.pts.some((v) => v[1] > 5.7 + 1.3))
    assert.equal(slope.length, 1)
    assert.ok(Math.abs(Math.min(...slope[0].pts.map((v) => v[0])) + 0.3) < 0.01)
    assert.ok(Math.abs(Math.max(...slope[0].pts.map((v) => v[0])) - 4) < 0.01)
  }
  // 140 Everglade and 111 Springfield have one garage, under the bay, and a window where the other was made
  // into a room: at door height, and at 140 over a low brick wall.
  assert.deepEqual([...evergladeEast, ...springfieldOcean].filter((id) => lakeshoreRows[id]?.some(([, s]) => s.room)),
    ['0088990', '0094654'])
  for (const [id, len] of [['0088990', 8.6], ['0094654', 8.2]]) {
    const s = spec(id), { faces, boxes } = draw(s, len), [span, height, wall] = s.room
    assert.ok(s.single === s.bay && s.shelf === 1 && s.entry === undefined && s.gate === undefined, id)
    const door = faces.filter((f) => f.colour === s.door && f.w === 2.9)
    assert.equal(door.length, 1, id)
    const mid = s.single < 0 ? len * 0.75 : len * 0.25
    assert.ok(Math.abs(door[0].u + 1.45 - (len - mid)) < 0.001, id + ' door is under the bay')
    const pane = faces.filter((f) => f.colour === s.trim && f.w === span && f.h === height && f.y < 5.7 - 2.96)
    assert.equal(pane.length, 1, id)
    assert.ok(Math.abs(pane[0].u + span / 2 - mid) < 0.001 && Math.abs(pane[0].y + height - (5.7 - 2.96 - 0.3)) < 0.001, id)
    assert.ok(pane[0].y > 0.9, id + ' room window clears its low wall')
    const low = boxes.filter((b) => wall !== undefined && b.colour === wall)
    assert.equal(low.length, wall === undefined ? 0 : 1, id)
    for (const b of low) assert.ok(Math.abs(b.u - mid) < 0.001 && b.w < len / 2 && b.y + b.h / 2 < pane[0].y, id)
  }
  assert.ok(spec('0088990').gable === -1 && spec('0088990').plain === -1 && spec('0088990').room[2] !== undefined)
  assert.ok(spec('0094654').gable === undefined && spec('0094654').room[2] === undefined && spec('0094654').lights !== undefined)
  // 119, 127 and 135 Springfield each have two doors. 119 has blue-grey window frames and glazed doors, 127 dark
  // frames under a pale roof edge, and 135 a blue-grey bay and garage storey under white boards and a hipped roof.
  for (const [id, len] of [['0090521', 8.5], ['0097939', 8], ['0097089', 8]]) {
    assert.ok(spec(id).single === undefined && spec(id).brick !== undefined, id)
    assert.equal(doors(spec(id), len).length, 2, id)
  }
  assert.ok(spec('0090521').lights !== undefined && spec('0090521').fascia !== spec('0090521').trim && !spec('0090521').hip)
  assert.ok(spec('0097939').lights === undefined && spec('0097939').fascia !== spec('0097939').trim && !spec('0097939').hip)
  {
    const s = spec('0097089')
    assert.ok(s.hip && s.lower === s.upper && s.lower !== s.wall && s.lights !== undefined)
    assert.ok(draw(s, 8).boxes.some((b) => b.colour === s.upper && b.u > 4))
  }
  // Three houses are stepped: the garage half stands back, and a lower wing without a garage stands forward
  // under a hipped roof that climbs to the roof line behind.
  for (const id of stepped) {
    const p = found.get(id)
    const walls = lakeshoreRows[id].map(([x, s]) => {
      const i = p.findIndex((v) => v[0] === x), a = p[i], b = p[(i + 1) % p.length]
      return { s, a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    }).sort((l, r) => l.length - r.length)
    assert.equal(walls.length, 2, id)
    const [garage, wing] = walls
    assert.ok(garage.length < 3.9 && wing.length > 4.7, id)
    assert.ok(garage.s.solo && garage.s.garage !== false && garage.s.rail === 1 && garage.s.drop === undefined, id)
    assert.ok(wing.s.solo && wing.s.garage === false && wing.s.hip && wing.s.drop > 1.1 && wing.s.drop < 1.8, id)
    assert.ok(wing.s.rail === undefined && wing.s.third === undefined, id)
    const nx = -(garage.b[1] - garage.a[1]) / garage.length, nz = (garage.b[0] - garage.a[0]) / garage.length
    const out = Math.abs(((wing.a[0] + wing.b[0]) / 2 - garage.a[0]) * nx + ((wing.a[1] + wing.b[1]) / 2 - garage.a[1]) * nz)
    assert.ok(out > 2.3 && out < 3.9, id + ' ' + out.toFixed(2))
    // The wing is north of the garage half on both streets.
    assert.ok(wing.a[1] + wing.b[1] < garage.a[1] + garage.b[1], id)
    assert.equal(doors(garage.s, garage.length).length, 1, id)
    assert.equal(doors(wing.s, wing.length).length, 0, id)
  }
  const part = (id, garage) => lakeshoreRows[id].map(([, s]) => s).find((s) => (s.garage !== false) === garage)
  // 150 Everglade: brown boards over a brick base on the wing, and an iron balcony under a gable on the garage half.
  assert.ok(part('0085861', false).lower !== undefined && part('0085861', false).gable === undefined)
  assert.ok(part('0085861', true).gable === 1 && part('0085861', true).iron !== undefined && part('0085861', true).shutters !== undefined)
  // 143 Springfield: brown boards over a stucco garage storey under a hipped roof, a braced white balcony, and
  // a gabled wing. 151: a gabled garage half with a braced white balcony, and a hipped wing.
  assert.ok(part('0041088', true).hip && part('0041088', true).lower !== undefined && part('0041088', true).iron === undefined)
  assert.ok(part('0041088', false).gable === 1 && part('0041088', false).wall === part('0041088', true).lower)
  assert.ok(part('0040403', true).gable === 1 && !part('0040403', true).hip && part('0040403', true).iron === undefined)
  assert.ok(part('0040403', false).gable === undefined)
  // Only 130 Everglade has a steep roof, and no front has a two-car door.
  const all = block.flatMap((id) => (lakeshoreRows[id] ?? []).map(([, s]) => [id, s]))
  assert.deepEqual(all.filter(([, s]) => s.steep).map(([id]) => id), ['0100333'])
  assert.equal(all.filter(([, s]) => s.double).length, 0)
  assert.deepEqual([...new Set(all.filter(([, s]) => s.rail !== undefined).map(([id]) => id))], stepped)
})

test('between Springfield and Riverton each front keeps the doors, wing and step the photographs show', async (t) => {
  const { lakeshoreRows, rowFront } = await load(t)
  const found = lots()
  const block = [...springfieldEast, ...rivertonOcean]
  assert.equal(block.length, 22)
  // The two corner houses at Ocean Avenue stay as they were. The two at Eucalyptus Drive were rebuilt with that
  // street and are not row fronts.
  assert.deepEqual(block.filter((id) => !lakeshoreRows[id]), ['0026213', '0026635', '0027313', '0021397'])
  const whole = ['0095525', '0088332']
  const paired = ['0045606', '0040552']
  const stepped = ['0066892', '0069474', '0092656', '0085559', '0108948', '0084674', '0093463', '0071045', '0071369',
    '0074503', '0087407', '0084416', '0086776', '0037137']
  assert.deepEqual([...whole, ...paired, ...stepped].sort(), block.filter((id) => lakeshoreRows[id]).sort())
  const draw = (front, len, top = 5.7) => {
    const faces = [], boxes = []
    const batch = { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }, 0, top, true, front)
    return { faces, boxes }
  }
  const wall = (id, i) => {
    const p = found.get(id), [x, spec, z] = lakeshoreRows[id][i]
    const at = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1])
    const a = p[at], b = p[(at + 1) % p.length]
    return { spec, len: Math.hypot(b[0] - a[0], b[1] - a[1]), x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 }
  }
  // The door panel, not the rails across it, which take the door's colour at 150 Springfield.
  const doors = (s, len) => draw(s, len).faces.filter((f) => f.colour === s.door && f.w === 2.9 && f.h > 1)
  // 110 and 118 Springfield are whole fronts with two garages, and the upper floor stands out on the north half,
  // which is the first half of a wall on this side of the street.
  for (const id of whole) {
    assert.equal(lakeshoreRows[id].length, 1, id)
    const { spec: s, len } = wall(id, 0)
    assert.ok(!s.solo && s.bay === -1 && s.hip && s.single === undefined && s.garage !== false, id)
    assert.equal(doors(s, len).length, 2, id)
  }
  // 110 has an iron balcony at each window over a brick garage storey, and 118 has neither.
  {
    const s = lakeshoreRows['0095525'][0][1], plain = lakeshoreRows['0088332'][0][1]
    assert.ok(s.rail === -1 && s.twin && s.iron !== undefined && s.lower !== undefined && s.lower !== s.wall)
    assert.ok(plain.rail === undefined && plain.lower === undefined)
    assert.equal(draw(s, 8.3).boxes.filter((b) => b.colour === s.trim && b.d === 0.7).length, 2)
  }
  // 111 and 119 Riverton step by 1 m at mid-width, with the north part forward and a garage under each part.
  for (const id of paired) {
    assert.equal(lakeshoreRows[id].length, 2, id)
    const north = wall(id, 0), south = wall(id, 1)
    for (const part of [north, south]) {
      assert.ok(part.spec.solo && part.spec.garage !== false, id)
      assert.equal(doors(part.spec, part.len).length, 1, id)
    }
    assert.ok(north.z < south.z && north.x - south.x > 0.8 && north.x - south.x < 1.2, id + ' steps by 1 m')
  }
  // Only these two houses of the block have a boarded apron under a window: both parts of 111, whose upper floor overhangs
  // the garages under a hipped roof, and the north part of 119 under its flat roof with a rust edge.
  assert.deepEqual([...springfieldEast, ...rivertonOcean].filter((id) =>
    lakeshoreRows[id]?.some(([, s]) => s.apron !== undefined)), paired)
  {
    const [north, south] = [wall('0045606', 0), wall('0045606', 1)]
    for (const { spec: s, len } of [north, south]) {
      assert.ok(s.apron !== undefined && s.apron !== s.wall && s.bay === 1 && s.hip)
      const floor = 5.7 - 2.96, sill = 5.7 - 0.5 - s.windows[0][1]
      const apron = draw(s, len).boxes.filter((b) => b.colour === s.apron)
      assert.equal(apron.length, 1)
      assert.ok(Math.abs(apron[0].y - (floor + sill) / 2) < 0.001 && Math.abs(apron[0].h - (sill - floor - 0.16)) < 0.001)
      assert.ok(apron[0].out > 0.48 && apron[0].w < len && apron[0].w > len - 0.3)
    }
    const [rust, bare] = [wall('0040552', 0).spec, wall('0040552', 1).spec]
    assert.ok(rust.apron === rust.trim && bare.apron === undefined)
    for (const s of [rust, bare]) assert.ok(!s.hip && s.gable === undefined && s.fascia !== undefined && s.bay === undefined)
  }
  // From 126 Springfield and 127 Riverton south the garage part stands back on the north and a wider wing
  // stands 1.5 to 3.7 m forward on the south.
  for (const id of stepped) {
    assert.equal(lakeshoreRows[id].length, 2, id)
    const garage = wall(id, 0), wing = wall(id, 1)
    assert.ok(garage.spec.solo && wing.spec.solo, id)
    assert.ok(garage.spec.garage !== false && wing.spec.garage === false, id + ' has its garage in the north part')
    assert.equal(doors(garage.spec, garage.len).length, 1, id)
    assert.equal(doors(wing.spec, wing.len).length, 0, id)
    assert.ok(wing.z > garage.z && wing.len > garage.len, id + ' wing is the wider south part')
    const forward = springfieldEast.includes(id) ? garage.x - wing.x : wing.x - garage.x
    assert.ok(forward > 1.5 && forward < 3.7, id + ' wing stands ' + forward.toFixed(2) + ' m forward')
    for (const part of [garage, wing]) assert.ok(part.spec.entry === undefined && part.spec.wing === undefined, id)
  }
  const part = (id, i) => lakeshoreRows[id][i][1]
  const where = (test) => stepped.flatMap((id) => [0, 1].filter((i) => test(part(id, i))).map((i) => id + ':' + i))
  // Gables face the street on the garage parts of 142, 150 and 174 Springfield and 127 and 159 Riverton, and on
  // the wings of 166 and 174 Springfield and 151 and 167 Riverton.
  assert.deepEqual(where((s) => s.gable === 1), ['0092656:0', '0085559:0', '0084674:1', '0093463:0', '0093463:1',
    '0071045:0', '0087407:1', '0084416:0', '0086776:1'])
  // Both parts of 158 Springfield have a steep dark roof.
  assert.deepEqual(where((s) => s.steep), ['0108948:0', '0108948:1'])
  // Three houses have flat roofs with the wing's eave below a taller block: 134 Springfield, 135 and 143 Riverton.
  const flat = ['0069474', '0071369', '0074503']
  assert.deepEqual(where((s) => s.drop !== undefined && !s.hip), flat.map((id) => id + ':1'))
  for (const id of flat) {
    const { spec: s, len } = wall(id, 1), g = part(id, 0)
    assert.ok(s.drop > 0.4 && s.drop < 1.2 && s.third?.length === 0 && !g.hip && g.gable === undefined && !g.drop, id)
    // The block is bare wall, with no window of its own.
    const above = draw(s, len).faces.filter((f) => Math.abs(f.y - 5.7 + s.drop) < 0.001 && Math.abs(f.h - s.drop) < 0.001)
    assert.equal(above.length, 1, id)
    assert.ok(above[0].w === len && above[0].colour === (s.block ?? s.wall), id)
  }
  // At 135 Riverton the block is the dark stucco of the garage part over a pale boarded wing.
  assert.deepEqual(where((s) => s.block !== undefined), ['0071369:1'])
  assert.ok(part('0071369', 1).block === part('0071369', 0).wall && part('0071369', 1).lower === part('0071369', 0).wall)
  // Every other wing has a hipped roof climbing from a lower eave, but for 158 and 166 Springfield and 174, whose
  // gabled wing stands the full height.
  const full = ['0108948', '0084674', '0093463']
  for (const id of stepped.filter((id) => !flat.includes(id) && !full.includes(id))) {
    const s = part(id, 1)
    assert.ok(s.hip && s.drop > 1 && s.drop < 2.4, id + ' wing eave')
  }
  for (const id of full) assert.equal(part(id, 1).drop, undefined, id)
  // 127 Riverton has a third storey set back, so both of its eaves are below the measured roofline.
  assert.deepEqual(where((s, i) => s.drop !== undefined).filter((k) => k.endsWith(':0')), ['0071045:0'])
  // Balconies hang on the garage parts of 126 and 174 Springfield and 167 and 175 Riverton. The one at 126 is
  // white and braced, and the others have bars.
  assert.deepEqual(where((s) => s.rail !== undefined), ['0066892:0', '0093463:0', '0086776:0', '0037137:0'])
  for (const id of ['0066892', '0093463', '0086776', '0037137']) {
    const s = part(id, 0)
    assert.equal(s.rail, 1, id)
    assert.equal(s.iron === undefined, id === '0066892', id)
    assert.ok(s.windows[0][1] >= 1.5 && s.windows[0][0] <= 1.5, id + ' has a narrow tall opening on its balcony')
  }
  // Brick or darker stucco shows under five wings.
  assert.deepEqual(where((s) => s.lower !== undefined), ['0066892:1', '0092656:1', '0085559:1', '0071045:1',
    '0071369:1', '0074503:0', '0084416:1'])
  // White gable edges over darker window trim at 142 and 174 Springfield and 167 Riverton.
  for (const [id, i] of [['0092656', 0], ['0093463', 0], ['0093463', 1], ['0086776', 1]]) {
    const { spec: s, len } = wall(id, i)
    assert.ok(s.rake !== undefined && s.rake !== s.trim && s.gable === 1, id)
    const edge = draw(s, len).boxes.filter((b) => b.colour === s.rake)
    assert.ok(edge.length >= 1 && edge.every((b) => b.w > len), id + ' gable edge')
  }
})

test('north of Ocean Avenue between Springfield and Riverton each front keeps the doors, wing and step the photographs show', async (t) => {
  const { lakeshoreRows, rowFront } = await load(t)
  const found = lots()
  const block = [...springfieldNorth, ...rivertonNorth]
  assert.equal(block.length, 27)
  // The two corner houses at Ocean Avenue stay as they were.
  assert.deepEqual(block.filter((id) => !lakeshoreRows[id]), ['0023807', '0023013'])
  const wings = springfieldNorth.slice(0, 11)
  const whole = ['0083281', '0095291', '0093924']
  const entries = ['0079852', '0081769', '0081709', '0084853', '0083193', '0073165', '0092300', '0075711']
  const garages = ['0101539', '0100609', '0096159']
  assert.deepEqual([...wings, ...whole, ...entries, ...garages].sort(), block.filter((id) => lakeshoreRows[id]).sort())
  const draw = (front, len, top = 5.7) => {
    const faces = [], boxes = []
    const batch = { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }, 0, top, true, front)
    return { faces, boxes }
  }
  const wall = (id, i) => {
    const p = found.get(id), [x, spec, z] = lakeshoreRows[id][i]
    const at = p.findIndex((v) => v[0] === x && (z ?? v[1]) === v[1])
    const a = p[at], b = p[(at + 1) % p.length]
    return { spec, a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 }
  }
  const doors = (s, len) => draw(s, len).faces.filter((f) => f.colour === s.door && f.w === 2.9 && f.h > 1)
  const part = (id, i) => lakeshoreRows[id][i][1]
  const where = (ids, test) => ids.flatMap((id) => lakeshoreRows[id].map((_, i) => i).filter((i) => test(part(id, i)))
    .map((i) => id + ':' + i))
  // 38 to 88 Springfield: the garage part stands back on the north and a wider wing stands 2.3 to 3.5 m forward
  // on the south.
  for (const id of wings) {
    assert.equal(lakeshoreRows[id].length, 2, id)
    const garage = wall(id, 0), wing = wall(id, 1)
    assert.ok(garage.spec.solo && wing.spec.solo, id)
    assert.ok(garage.spec.garage !== false && wing.spec.garage === false, id + ' has its garage in the north part')
    assert.equal(doors(garage.spec, garage.len).length, 1, id)
    assert.equal(doors(wing.spec, wing.len).length, 0, id)
    assert.ok(wing.z > garage.z && wing.len > garage.len, id + ' wing is the wider south part')
    const forward = garage.x - wing.x
    assert.ok(forward > 2.3 && forward < 3.5, id + ' wing stands ' + forward.toFixed(2) + ' m forward')
    for (const s of [garage.spec, wing.spec])
      assert.ok(s.entry === undefined && s.gate === undefined && s.wing === undefined && s.rail === undefined, id)
    // The bedroom window over the garage is smaller than the wing's picture window.
    assert.ok(garage.spec.windows[0][0] < wing.spec.windows[0][0] || id === '0074805', id)
  }
  // Gables face the street on both parts of 38, 62 and 88. At 38 the gable ends and shutters are brick red and
  // the edges brown over white window trim.
  assert.deepEqual(where(wings, (s) => s.gable === 1), ['0047126:0', '0047126:1', '0082371:0', '0082371:1',
    '0072907:0', '0072907:1'])
  for (const i of [0, 1]) {
    const { spec: s, len } = wall('0047126', i)
    assert.ok(s.end !== s.wall && s.rake !== undefined && s.rake !== s.trim)
    assert.ok(draw(s, len).boxes.some((b) => b.colour === s.rake && b.w > len))
  }
  assert.equal(part('0047126', 0).shutters, part('0047126', 0).end)
  // 50, 72 and 84 have flat roofs, and the others hipped ones.
  const flat = ['0080382', '0080960', '0074805']
  assert.deepEqual(where(wings, (s) => !s.hip && s.gable === undefined), flat.flatMap((id) => [id + ':0', id + ':1']))
  // The wing's eave is lower than the garage part at 80, 84 and 88: under a hip at 80, under a bare block at 84
  // and under its own gable at 88.
  assert.deepEqual(where(wings, (s) => s.drop !== undefined), ['0036848:1', '0074805:1', '0072907:1'])
  assert.ok(part('0036848', 1).hip && part('0072907', 1).hip && part('0072907', 1).gable === 1)
  {
    const { spec: s, len } = wall('0074805', 1)
    assert.ok(!s.hip && s.third?.length === 0 && s.drop > 0.4 && s.drop < 0.8)
    const above = draw(s, len).faces.filter((f) => Math.abs(f.y - 5.7 + s.drop) < 0.001 && Math.abs(f.h - s.drop) < 0.001)
    assert.equal(above.length, 1)
    assert.ok(above[0].w === len && above[0].colour === s.wall)
    // The garage part of 84 has a low strip window.
    assert.ok(part('0074805', 0).windows[0][1] < 1 && part('0074805', 0).windows[0][0] > 2)
  }
  // Only the pink wing at 76 has a bay window.
  assert.deepEqual(where(wings, (s) => s.bay !== undefined), ['0034070:1'])
  // Shutters at 38, 44, 56 and 76, on both parts at 56.
  assert.deepEqual(where(wings, (s) => s.shutters !== undefined), ['0047126:0', '0033134:0', '0073519:0',
    '0073519:1', '0034070:0'])
  // Stucco of another colour shows under the boarded wings of 50, 62 and 84 and under the garage part of 84.
  assert.deepEqual(where(wings, (s) => s.lower !== undefined), ['0080382:1', '0082371:1', '0074805:0', '0074805:1'])
  // 47, 79 and 83 Riverton are one wall each, with the garage in the south half, which is the first half of a
  // wall on this side of the street.
  for (const id of whole) {
    assert.equal(lakeshoreRows[id].length, 1, id)
    const { spec: s, len } = wall(id, 0)
    assert.ok(!s.solo && s.single === -1 && s.hip && s.garage !== false, id)
    assert.equal(doors(s, len).length, 1, id)
    assert.ok(doors(s, len)[0].u < len / 2, id + ' garage is in the south half')
  }
  {
    // 47 has a wooden door under a gabled upper floor that stands out, and no balcony.
    const s = part('0083281', 0)
    assert.ok(s.bay === 1 && s.gable === 1 && s.entry !== undefined && s.gate === undefined && s.rail === undefined)
    // At 79 and 83 the south half stands out and the north half has a white braced balcony over a gate.
    for (const id of ['0095291', '0093924']) {
      const s = part(id, 0)
      assert.ok(s.bay === -1 && s.rail === 1 && s.iron === undefined && s.gate !== undefined && s.entry === undefined, id)
    }
  }
  // From 35 to 67 the entry half stands 0.5 to 0.8 m forward on the north and the garage half stands back.
  for (const id of entries) {
    assert.equal(lakeshoreRows[id].length, 2, id)
    const north = wall(id, 0), south = wall(id, 1)
    assert.ok(north.spec.solo && south.spec.solo && north.z < south.z, id)
    assert.ok(north.spec.garage === false && south.spec.garage !== false, id + ' has its garage in the south part')
    assert.equal(doors(south.spec, south.len).length, 1, id)
    assert.equal(doors(north.spec, north.len).length, 0, id)
    const step = north.a[0] - south.b[0]
    assert.ok(step > 0.5 && step < 0.8, id + ' entry stands ' + step.toFixed(2) + ' m forward')
    assert.ok(north.spec.bay === undefined && south.spec.bay === undefined, id)
  }
  // At 71, 75 and 87 the wider garage half stands forward on the south instead, its upper floor over the door.
  for (const id of garages) {
    assert.equal(lakeshoreRows[id].length, 2, id)
    const north = wall(id, 0), south = wall(id, 1)
    assert.ok(north.spec.solo && south.spec.solo && north.z < south.z && south.len > north.len, id)
    assert.ok(north.spec.garage === false && south.spec.garage !== false && south.spec.bay === 1, id)
    assert.equal(doors(south.spec, south.len).length, 1, id)
    const step = south.b[0] - north.a[0]
    assert.ok(step > 0.5 && step < 0.8, id + ' garage stands ' + step.toFixed(2) + ' m forward')
  }
  const parts = [...entries, ...garages]
  // Every entry is a gated tunnel but the panelled door of 43.
  assert.deepEqual(where(parts, (s) => s.entry !== undefined), ['0081709:0'])
  assert.deepEqual(where(parts, (s) => s.gate !== undefined), parts.filter((id) => id !== '0081709').map((id) => id + ':0'))
  // Balconies hang over the garages of 35, 39, 43, 63, 67 and 75. The one at 35 is white and braced, and the
  // others have bars.
  assert.deepEqual(where(parts, (s) => s.rail !== undefined), ['0079852:1', '0081769:1', '0081709:1', '0092300:1',
    '0075711:1', '0100609:1'])
  for (const key of where(parts, (s) => s.rail !== undefined)) {
    const [id] = key.split(':'), s = part(id, 1)
    assert.equal(s.rail, 1, id)
    assert.equal(s.iron === undefined, id === '0079852', id)
  }
  // The blue house at 55 has a gable over its entry half.
  assert.deepEqual(where(parts, (s) => s.gable !== undefined), ['0083193:0'])
  for (const id of parts) for (const i of [0, 1]) assert.ok(part(id, i).hip || part(id, i).gable === 1, id + ' has a pitched roof')
  // Dark window frames under a paler eave at 63, 71, 75 and 87, the eave of 75 green.
  const dark = (c) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3 < 90
  assert.deepEqual(parts.filter((id) => dark(part(id, 0).trim)), ['0092300', '0101539', '0100609', '0096159'])
  for (const id of ['0092300', '0101539', '0100609', '0096159'])
    for (const i of [0, 1]) assert.ok(part(id, i).fascia !== undefined && !dark(part(id, i).fascia), id)
  {
    const f = part('0100609', 0).fascia
    assert.ok(((f >> 8) & 255) > (f >> 16) + 20 && ((f >> 8) & 255) > (f & 255) + 40)
  }
})

test('between Eucalyptus and Gellert each front keeps the doors, storeys and roof the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  const block = [...eucalyptusSouth, ...gellertNorth, ...clearfieldEast, ...evergladeWest]
  assert.equal(new Set(block).size, 37)
  assert.ok(block.every((id) => lakeshoreRows[id]))
  const height = new Map()
  for (const lot of JSON.parse(readFileSync('public/world/-33_22.json')).b) height.set(lot.id, lot.top - lot.base)
  // Along Gellert the houses drawn with a third storey are the eleven tallest footprints, but for the corner house
  // whose ground floor is a planted wall.
  const storeys = gellertNorth.filter((id) => lakeshoreRows[id].some(([, spec]) => spec.third))
  assert.equal(storeys.length, 11)
  const tall = storeys.filter((id) => id !== '0027431')
  const low = gellertNorth.filter((id) => !storeys.includes(id))
  assert.ok(Math.min(...tall.map((id) => height.get(id))) > Math.max(...low.map((id) => height.get(id))) + 1)
  // Every front has two garage doors side by side but these: a wing on one half, or a part on a wall of its own.
  const paired = block.filter((id) => lakeshoreRows[id]?.length === 1 && !lakeshoreRows[id][0][1].solo &&
    lakeshoreRows[id][0][1].single === undefined)
  assert.deepEqual(block.filter((id) => !paired.includes(id)),
    ['0024630', '0032726', '0028252', '0107007', '0086121', '0081195', '0024251', '0017081', '0025957', '0022336', '0027431'])
  for (const [id, single, wing] of [['0024630', 1, -1], ['0024251', -1, 1], ['0032726', 1, -1], ['0028252', 1, 1], ['0025957', 1, -1], ['0022336', -1, 1]]) {
    const spec = lakeshoreRows[id][0][1]
    assert.ok(spec.single === single && spec.wing === wing, id)
  }
  // At the four stepped houses the first wall stands forward without a garage and the second has one.
  for (const id of ['0107007', '0086121', '0081195', '0017081']) {
    const p = found.get(id), at = ([x]) => p.findIndex((v) => v[0] === x)
    const [front, back] = lakeshoreRows[id]
    assert.ok(front[1].garage === false && back[1].garage !== false && back[1].wing === undefined, id)
    assert.equal(front[1].wing, id === '0107007' ? undefined : -1, id)
    const a = p[at(front)], b = p[(at(front) + 1) % p.length], c = p[at(back)], length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const step = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / length
    assert.ok(Math.abs(step) > 1.9 && Math.abs(step) < 3.3, id + ' ' + step.toFixed(2))
  }
  const draw = (spec, len, top) => {
    const faces = [], quads = [], ledges = [], triangles = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles }
  }
  const spec = (id, i = 0) => lakeshoreRows[id][i][1]
  const panes = (drawn, s, from, to) => drawn.faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.u >= from &&
    f.u + f.w <= to).map((f) => f.y).sort((l, r) => l - r)
  // The peach house: two storeys of windows over a blank wall on the east half, one over the garage on the west.
  const peach = spec('0028252'), bay = draw(peach, 8.2, 7.1)
  assert.equal(panes(bay, peach, 0, 4.1).length, 2)
  assert.equal(panes(bay, peach, 4.1, 8.2).length, 1)
  const [second, third] = panes(bay, peach, 0, 4.1), [beside] = panes(bay, peach, 4.1, 8.2)
  assert.ok(third - second > 1.9 && Math.abs(beside - second) < 0.1)
  const garage = bay.faces.filter((f) => f.colour === peach.door && f.w === 2.9 && f.h > 1)
  assert.ok(garage.length === 1 && garage[0].u > 4.1 && garage[0].h > 1.8 && garage[0].h < 2.3)
  // The grey-green house: gables one above the other on the west half, a posted balcony on the east half alone.
  const green = spec('0043270'), stack = draw(green, 9.3, 8.7)
  const peaks = stack.triangles.filter((q) => q.colour === green.end).map((q) => q.pts[2])
  assert.equal(peaks.length, 2)
  for (const [u] of peaks) assert.ok(Math.abs(u - 9.3 / 4) < 0.01)
  assert.ok(Math.abs(Math.abs(peaks[0][1] - peaks[1][1]) - 2.45) < 0.01)
  const posts = (drawn, s, tall) => drawn.ledges.filter((q) => q.colour === s.iron && q.w === 0.1 && q.h > tall)
  assert.equal(posts(stack, green, 2.5).length, 5)
  for (const q of posts(stack, green, 2.5)) assert.ok(q.u > 4.6)
  // An open deck keeps its rail and loses the posts up to the roof.
  const pink = spec('0044056')
  assert.equal(posts(draw(pink, 9.5, 8.7), pink, 1).length, 0)
  assert.equal(posts(draw(pink, 9.5, 8.7), pink, 0.8).length, 5)
  assert.equal(posts(draw({ ...pink, open: undefined }, 9.5, 8.7), pink, 2.5).length, 5)
  // The mansard of the pale yellow house stops halfway up the block behind it.
  for (const i of [0, 1]) {
    const pale = spec('0107007', i), mansard = draw(pale, 4, 8.3)
    const crest = Math.max(...mansard.quads.filter((q) => q.colour === pale.tile).flatMap((q) => q.pts.map((v) => v[1])))
    assert.ok(Math.abs(crest - (8.3 - 2.5 + 1.2)) < 0.01)
    assert.ok(mansard.faces.some((f) => f.colour === pale.wall && Math.abs(f.y + f.h - 8.3) < 0.01))
  }
  // The barn gable rises past the steep roof and carries the one top window.
  const barn = spec('0052609'), gable = draw(barn, 9.5, 7.9)
  const [top] = gable.triangles.filter((q) => q.colour === barn.wall)
  assert.ok(Math.abs(top.pts[2][1] - (7.9 - 2.5 + 3.1)) < 0.01 && Math.abs(top.pts[2][0] - 4.75) < 0.01)
  const box = (id, colour) => draw(spec(id), 10, 6).ledges.filter((q) => q.colour === colour && q.h === 0.9)
  // A brick wall runs under the wing of the yellow house and along the corner house, and nowhere by the garage.
  assert.ok(box('0022336', spec('0022336').planter).every((q) => q.u > 5) && box('0022336', spec('0022336').planter).length === 1)
  assert.equal(box('0027431', spec('0027431').planter).length, 1)
  // The hipped roof of the yellow house covers its garage half alone.
  const hip = draw(spec('0022336'), 10.6, 5.7).quads.filter((q) => q.colour === spec('0022336').tile)
  assert.ok(hip.some((q) => Math.abs(Math.max(...q.pts.map((v) => v[0])) - 5.3) < 0.01))
  // The grey garage storey of the white house stops at its wing.
  const white = spec('0025957'), grey = draw(white, 9.5, 6.3).faces.filter((f) => f.colour === white.lower && f.w > 4)
  assert.ok(grey.length === 1 && grey[0].u > 4.7)
  // Two doors under the narrow mansard front do not touch. Every wider half keeps its 2.9 m door.
  const doors = (id, len) => draw(spec(id), len, 5.7).faces.filter((f) => f.colour === spec(id).door && f.h > 1)
  const [left, right] = doors('0104408', 5.55)
  assert.ok(right.u - left.u - left.w > 0.3 && left.w > 2.3)
  for (const f of doors('0089013', 6.2)) assert.equal(f.w, 2.9)
  // The wing of a corner house is as low on one street as on the other, and has no garage around the corner.
  for (const [id, sides] of Object.entries(sideFronts)) {
    const main = lakeshoreRows[id].map(([, s]) => s).find((s) => s.wing), low = spec(id, sides.at(-1))
    assert.ok(main.eave === low.drop && low.hip === true && low.garage === false && low.wall === main.wall, id)
  }
  // Beside the taller block at 400 Gellert the low roof ends square with a piece of wall above it.
  const beside400 = spec('0017081', 3), square = draw(beside400, 8.1, 6)
  assert.equal(beside400.flush, -1)
  const shut = square.quads.filter((q) => q.colour === beside400.wall)
  assert.ok(shut.length === 1 && shut[0].pts.every((v) => v[0] === 0))
  assert.deepEqual([...new Set(shut[0].pts.map((v) => v[1]))].sort(), [4.9, 6])
  assert.equal(draw({ ...beside400, flush: undefined }, 8.1, 6).quads.filter((q) => q.colour === beside400.wall).length, 0)
})

test('between Everglade and Middlefield each front keeps the doors, storeys and gables the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  const block = [...gellertLake, ...eucalyptusLake, ...evergladeLake, ...middlefieldLake]
  assert.equal(new Set(block).size, 26)
  assert.ok(block.every((id) => lakeshoreRows[id]))
  // No photograph shows 231 to 261 Middlefield from the front, so they stay as they were.
  for (const id of ['0048387', '0052709', '0098137', '0035842']) assert.equal(lakeshoreRows[id], undefined, id)
  const height = new Map()
  for (const lot of JSON.parse(readFileSync('public/world/-32_22.json')).b) height.set(lot.id, lot.top - lot.base)
  // The eleven houses drawn with a third storey are the eleven tallest footprints along Gellert. The small window
  // above the wing of the lime-green house belongs to its second storey.
  const storeys = gellertLake.filter((id) => lakeshoreRows[id].some(([, spec]) => spec.third && !spec.solo))
  assert.deepEqual(storeys, gellertLake.filter((id) => height.get(id) > 7))
  assert.equal(storeys.length, 11)
  const draw = (spec, len, top) => {
    const faces = [], quads = [], ledges = [], triangles = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles }
  }
  const spec = (id, i = 0) => lakeshoreRows[id][i][1]
  const doors = (drawn, s, w = 2.9) => drawn.faces.filter((f) => f.colour === s.door && f.w === w && f.h > 1)
  // Every three-storey house has two garage doors under it.
  for (const id of storeys) assert.equal(doors(draw(spec(id), 9.4, 7.9), spec(id)).length, 2, id)
  // The gable over the east half stops at the sill of the top windows. Two houses have another over the middle of
  // the top storey.
  const gabled = storeys.filter((id) => spec(id).gable)
  assert.deepEqual(gabled, ['0050884', '0065201', '0067787', '0057528'])
  assert.deepEqual(storeys.filter((id) => spec(id).crown === 0), ['0065201', '0067787'])
  for (const id of gabled) {
    const s = spec(id), { triangles } = draw(s, 9, 7.9)
    const peaks = triangles.filter((q) => q.colour === s.end).map((q) => q.pts[2]).sort((l, r) => l[1] - r[1])
    const [, tall] = s.third[0]
    assert.ok(Math.abs(peaks[0][0] - 6.75) < 0.01 && peaks[0][1] < 7.9 - 0.5 - tall + 0.35, id)
    assert.equal(peaks.length, s.crown === 0 ? 2 : 1, id)
    if (s.crown === 0) assert.ok(Math.abs(peaks[1][0] - 4.5) < 0.01 && peaks[1][1] > 7.9, id)
  }
  // The garage of each split-level house is on the half the photographs show, with the wing on the other.
  for (const [id, single] of [['0018653', 1], ['0024253', 1], ['0057913', -1], ['0032026', -1]]) {
    const s = spec(id)
    assert.ok(s.single === single && s.wing === -single && s.third === undefined, id)
    const [door, ...rest] = doors(draw(s, 9, 5.4), s)
    assert.ok(rest.length === 0 && (single > 0 ? door.u > 4.5 : door.u + door.w < 4.5), id)
  }
  assert.ok(lakeshoreRows['0025537'][0][1].garage === false && lakeshoreRows['0025537'][1][1].garage === undefined)
  // Along Eucalyptus the east wall stands forward, but at 1415 the west one.
  for (const id of ['0069593', '0071480', '0028012', '0030922']) {
    const p = found.get(id), [east, west] = lakeshoreRows[id].map(([x]) => p.findIndex((v) => v[0] === x))
    assert.ok(p[east][0] > p[west][0], id)
    const a = p[east], b = p[(east + 1) % p.length], c = p[west]
    const step = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
    const centre = p.reduce((sum, v) => [sum[0] + v[0] / p.length, sum[1] + v[1] / p.length], [0, 0])
    const inward = ((centre[0] - a[0]) * (b[1] - a[1]) - (centre[1] - a[1]) * (b[0] - a[0]))
    assert.equal(Math.sign(step) === Math.sign(inward), id !== '0030922', id + ' ' + step.toFixed(2))
  }
  // 1445 has pale blocks up both edges of its olive half alone.
  const olive = spec('0069593', 1), blocks = (s) => draw(s, 4, 6).ledges.filter((q) => q.w === 0.32 && q.h === 0.2)
  assert.equal(olive.quoins, 0xf0ead8)
  assert.ok(blocks(olive).length === 10 && blocks(olive).every((q) => q.u < 0.5 || q.u > 3.5))
  assert.equal(blocks(spec('0069593')).length, 0)
  // 1401 is one storey high: a two-car door at the west end, a porch beside it and no window above either.
  const low = spec('0019922'), front = draw(low, 10.1, 4.1)
  const [wide, ...more] = doors(front, low, 4.9)
  assert.ok(more.length === 0 && wide.u > 4.8 && wide.h > 2.9 && wide.h < 3.3)
  assert.equal(front.faces.filter((f) => f.colour === 0x5d6872).length, 0)
  assert.equal(front.faces.filter((f) => f.colour === low.entry && f.u < 5).length, 1)
  for (const i of [1, 2, 3]) {
    const room = draw(spec('0019922', i), 4, 4.1).faces.filter((f) => f.colour === 0x5d6872)
    assert.ok(room.length === 1 && room[0].y > 0.9 && room[0].y + room[0].h < 3.1)
  }
  // At 220 Everglade the window frames and the eave are maroon and the balcony is not.
  const maroon = spec('0092425'), pane = draw(maroon, 8.3, 5.9)
  assert.equal(pane.faces.filter((f) => f.colour === maroon.sash && f.h > 1 && f.w > 1 && f.w < 3).length, 2)
  assert.ok(maroon.iron !== maroon.sash && maroon.trim !== maroon.sash)
  // Under a hipped roof the eave is closed from end to end, over the half without a bay too.
  const closed = pane.ledges.find((q) => q.colour === maroon.fascia && q.h === 0.05)
  assert.ok(closed && Math.abs(closed.w - 8.9) < 0.01 && closed.d === 0.88 && Math.abs(closed.out - closed.d / 2) < 0.01)
  assert.ok(closed.y < 5.9 && closed.y > 5.8)
})

test('between Riverton and Middlefield each front keeps the doors, wing and roof the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  const block = [...rivertonSchool, ...middlefieldSchool, ...Object.keys(schoolCorners)]
  assert.equal(new Set(block).size, 26)
  assert.ok(block.every((id) => lakeshoreRows[id]))
  const draw = (spec, len, top) => {
    const faces = [], quads = [], ledges = [], triangles = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles }
  }
  const spec = (id, i = 0) => lakeshoreRows[id][i][1]
  const glass = (drawn) => drawn.faces.filter((f) => f.colour === 0x5d6872)
  // 110 to 126 Riverton have one garage, on the north, and a wing on the south.
  for (const id of ['0053156', '0076797', '0037113']) assert.ok(spec(id).single === -1 && spec(id).wing === 1, id)
  // The other whole fronts have two garage doors.
  for (const id of [...rivertonSchool, ...middlefieldSchool]) {
    const s = spec(id)
    if (s.solo || s.wing) continue
    assert.equal(draw(s, 8.2, 5.8).faces.filter((f) => f.colour === s.door && f.w === 2.9 && f.h > 1).length, 2, id)
  }
  // The stepped houses have a garage on the north and a room standing forward on the south. At 111 Middlefield both
  // parts have a garage and the north one stands forward.
  const stepped = [...rivertonSchool, ...middlefieldSchool].filter((id) => lakeshoreRows[id].length === 2)
  assert.deepEqual(stepped, ['0114315', '0085065', '0084854', '0084524', '0057934', '0047657', '0081911', '0121068',
    '0085192', '0089493'])
  for (const id of stepped) {
    const p = found.get(id), [one, two] = lakeshoreRows[id].map(([x, s]) => ({ s, at: p.find((v) => v[0] === x) }))
    const [north, south] = one.at[1] < two.at[1] ? [one, two] : [two, one]
    const street = rivertonSchool.includes(id) ? -1 : 1
    assert.equal(street * (south.at[0] - north.at[0]) > 0.5, id !== '0057934', id)
    assert.ok(north.s.garage === undefined && (south.s.garage === false) === (id !== '0057934'), id)
  }
  // At 142 Riverton and 127 Middlefield a small gable over the north half stands before one across the front.
  for (const [id, side] of [['0069580', -1], ['0062639', 1]]) {
    const s = spec(id)
    assert.ok(s.gable === 0 && s.gables === side && s.bay === side, id)
    const [back, front] = draw(s, 8, 5.8).triangles.filter((q) => q.colour === s.end)
    assert.ok(Math.abs(back.pts[2][0] - 4) < 0.01 && Math.abs(front.pts[2][0] - (4 + side * 2)) < 0.01, id)
    assert.ok(front.pts[2][2] > back.pts[2][2] + 0.4 && front.pts[2][1] < back.pts[2][1] - 0.4, id)
  }
  // The pale blocks at 118 and 150 Riverton edge the bay alone.
  for (const id of ['0076797', '0101307']) {
    const s = spec(id), blocks = draw(s, 8, 5.7).ledges.filter((q) => q.colour === s.quoins && q.w === 0.32)
    assert.ok(blocks.length > 8 && blocks.every((q) => q.u < 4), id)
  }
  // Each corner house has walls on the sides it is listed with.
  for (const [id, sides] of Object.entries(schoolCorners)) {
    const p = found.get(id), fronts = lakeshoreRows[id]
    assert.equal(fronts.length, sides.length, id)
    fronts.forEach(([x, s], i) => {
      const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
      assert.equal(starts.length, 1, id + ' ' + x)
      const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
      const facing = Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E'
      assert.equal(facing, sides[i], id + ' ' + x)
      const length = Math.hypot(dx, dz), half = length / (s.solo ? 1 : 2)
      if (plainSide(s)) { assert.ok(length < 1, id + ' ' + length); return }
      assert.ok(length > 4 && length < 21.3, id + ' ' + length)
      // Windows, doors and the front door lie within the wall and clear one another.
      const drawn = draw(s, length, 5)
      for (const f of drawn.faces) assert.ok(f.u > -0.01 && f.u + f.w < length + 0.01, id)
      const panes = glass(drawn).filter((f) => f.w > 0.5).sort((l, r) => l.u - r.u)
      const upper = panes.filter((f) => f.y > 1.5)
      for (let j = 1; j < upper.length; j++) assert.ok(upper[j].u > upper[j - 1].u + upper[j - 1].w + 0.3, id)
      if (s.entry) {
        const [door] = drawn.faces.filter((f) => f.colour === s.entry)
        for (const f of upper) assert.ok(f.u > door.u + door.w || f.u + f.w < door.u, id + ' door clears its windows')
      }
      if (s.blank === 0) assert.equal(panes.length, 0, id)
      assert.ok(s.double !== 2 || half > 5.1, id)
    })
    // One street wall, or the part of it at the garages, has two windows over two separate doors.
    const main = fronts.find(([, s]) => s.double)[1]
    const doors = draw(main, id === '0026069' ? 10.6 : 21, 5).faces.filter((f) => f.colour === main.door && f.h > 1)
    assert.equal(doors.length, 2, id)
    const [l, r] = doors.sort((m, n) => m.u - n.u)
    assert.ok(Math.abs(l.w - 2.29) < 0.01 && r.u > l.u + l.w + 0.2 && r.u < l.u + l.w + 0.6, id)
  }
  // The garages are at the end of each long wall away from the corner, and the front door beside the taller part.
  for (const [id, garage] of [['0024480', -1], ['0026840', 1], ['0024226', -1]]) {
    const s = spec(id), { faces, ledges } = draw(s, 21, 5)
    assert.ok(s.single === garage && s.wing === -garage && s.porch === garage && s.eave === 1.3, id)
    assert.equal(faces.filter((f) => f.colour === 0x5d6872 && f.y > 1.5 && f.w > 0.5).length, 4, id)
    const [door] = faces.filter((f) => f.colour === s.entry)
    assert.ok(Math.abs(door.u + door.w / 2 - 10.5 + garage * 1.3) < 0.01, id)
    // Steps climb to the raised doors. The door at 1450 Eucalyptus is hidden in the photographs and has none.
    const steps = ledges.filter((q) => q.colour === s.steps && s.steps !== undefined)
    assert.equal(steps.length, id === '0026840' ? 0 : 5, id)
    assert.equal(door.y, steps.length ? 0.85 : 0, id)
    if (steps.length) assert.ok(Math.abs(Math.max(...steps.map((q) => q.y + q.h / 2)) - 0.85) < 0.01, id)
  }
  // Round each corner the slopes of the two walls meet at one point of the ridge, instead of in two peaks.
  for (const id of Object.keys(schoolCorners)) for (const [, s] of lakeshoreRows[id]) {
    if (plainSide(s)) continue
    if (!s.wing) { assert.equal(s.turn ?? 0, 0, id); continue }
    assert.equal(s.turn, id === '0026069' && s.entry ? 0 : 3.4, id)
    const len = s.solo ? 5 : 21, drawn = draw(s, len, 5)
    const slope = drawn.quads.find((q) => q.colour === s.tile && Math.abs(q.pts[0][1] - 3.7) < 0.01)
    const ridge = slope.pts.filter((v) => Math.abs(v[1] - 5) < 0.01)
    const end = s.wing < 0 ? Math.min(...ridge.map((v) => v[0])) : len - Math.max(...ridge.map((v) => v[0]))
    assert.ok(ridge.length === 2 && Math.abs(end - s.turn + 0.14) < 0.01, id + ' ' + end)
    assert.equal(drawn.triangles.length, s.hip ? 2 : 0, id)
  }
})

test('between Middlefield and Sylvan each front keeps the doors, rooms and deck the photographs show', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const found = lots()
  const draw = (spec, len, top) => {
    const faces = [], quads = [], ledges = [], triangles = []
    const batch = { at: () => 0, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod() {}, box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles }
  }
  const spec = (id, i = 0) => lakeshoreRows[id][i][1]
  const near = (a, b) => Math.abs(a - b) < 0.01
  const glass = (drawn) => drawn.faces.filter((f) => f.colour === 0x5d6872 && f.w > 0.5)
  const wall = (id, i) => {
    const p = found.get(id), [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  // Every whole front on Middlefield has a bay on the north half and two garage doors.
  const whole = middlefieldSylvan.filter((id) => lakeshoreRows[id].length === 1)
  assert.deepEqual(middlefieldSylvan.filter((id) => !whole.includes(id)), ['0068207', '0044432'])
  for (const id of whole) {
    const s = spec(id)
    assert.equal(s.bay, -1, id)
    assert.equal(draw(s, 8.2, 5.8).faces.filter((f) => f.colour === s.door && f.w === 2.9 && f.h > 1).length, 2, id)
  }
  // 150 and 158 have the garage part on the north and a room standing forward, nearer the street, on the south.
  for (const id of ['0068207', '0044432']) {
    const [north, south] = [wall(id, 0), wall(id, 1)]
    assert.ok(north.a[1] < south.a[1] && south.a[0] < north.a[0] - 1.5, id)
    assert.ok(north.s.garage === undefined && south.s.garage === false, id)
  }
  // Each corner house has walls on the sides it is listed with, and what is drawn stays within them.
  for (const [id, sides] of Object.entries(sylvanCorners)) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), drawn = draw(s, length, 5)
      for (const f of drawn.faces) assert.ok(f.u > -0.01 && f.u + f.w < length + 0.01, id + ' ' + i)
      const [door] = drawn.faces.filter((f) => s.entry && f.colour === s.entry)
      const panes = glass(drawn)
      for (const [j, f] of panes.entries()) {
        for (const g of panes.slice(j + 1))
          assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' windows clear')
        if (door) assert.ok(f.u > door.u + door.w || f.u + f.w < door.u || f.y > door.y + door.h, id + ' door clears')
      }
    })
  }
  // A garage named by its place on the wall is there: two narrow doors at 1300 Eucalyptus, one at each Ocean corner.
  for (const [id, i, count] of [['0025039', 0, 2], ['0019671', 1, 1], ['0021231', 1, 1]]) {
    const { s, length } = wall(id, i), doors = draw(s, length, 5).faces.filter((f) => f.colour === s.door && f.h > 1)
    assert.equal(doors.length, count, id)
    const from = Math.min(...doors.map((f) => f.u)), to = Math.max(...doors.map((f) => f.u + f.w))
    assert.ok(near((from + to) / 2, s.at), id)
  }
  // Further windows stand where they are listed, below the eave of their own half.
  const front = wall('0025039', 0), panes = glass(draw(front.s, front.length, 5))
  for (const [at, below, span, height] of front.s.more) {
    const head = at > front.length / 2 ? 5 - front.s.eave : 5
    assert.ok(panes.some((f) => near(f.u + f.w / 2, at) && near(f.w, span - 0.18) && near(f.h, height - 0.18) &&
      near(f.y - 0.09, head - below)), '1300 Eucalyptus at ' + at)
  }
  // The second garage at 3845 Ocean is under a deck with a blue screen: no roof over it, and the house wall beside it.
  const deck = wall('0019671', 0), over = draw(deck.s, deck.length, 5), floor = 5 - deck.s.drop
  assert.ok(over.quads.some((q) => q.pts.every((v) => near(v[1], floor)) && q.pts.some((v) => near(v[2], -8.5))))
  assert.ok(over.quads.some((q) => q.pts.every((v) => near(v[0], deck.length)) && q.pts.some((v) => near(v[1], 5))))
  assert.ok(over.ledges.some((q) => q.colour === 0x5c80b0 && near(q.w, deck.length) && q.y > floor))
  assert.ok(over.faces.every((f) => f.y + f.h < floor + 0.01) && over.triangles.length === 0)
  // Where a low room meets the taller part of a house, its side wall stops under the low eave.
  const sides = Object.entries(lakeshoreRows).flatMap(([id, fronts]) =>
    fronts.flatMap(([, s], i) => (s.cut && ![meadowbrook, meadowbrookCorners, forestView, meadowbrookEast, forestCorners, forestEast, inverness,
      invernessCorners, sylvanEast, meadowbrookWest, sloatCorners,
      meadowbrookEven, meadowbrookEnds, invernessOdd, invernessEnds,
      countryBend, lakeshoreBend, oceanBend, innerLakeshore, innerCountry, berkshire,
      countryInner, huntington, invernessEven, oceanSloat, avenue26,
      invernessSouth, oceanEucalyptus, avenue26South, avenue20West, oceanAvenue21, avenue20East, avenue19West,
      avenue20North, sloatOcean, avenue20NorthWest, avenue21North, sloatOcean21, avenue21NorthWest, avenue22North,
      oceanAvenue22, avenue21SouthWest, avenue22South, eucalyptusEnds, oceanEnds, { '0168834': 'N' }].some((row) => row[id]) ? [[id, i]] : [])))
  assert.deepEqual(sides.map(([id]) => id).sort(),
    ['0019671', '0021231', '0021231', '0024226', '0025039', '0032479', '0068207', '0068207'])
  for (const [id, i] of sides) {
    const { s, length } = wall(id, i), [cut, fall] = s.cut, faces = draw(s, length, 5).faces
    const long = Math.min(Math.abs(cut), length)
    assert.ok(faces.some((f) => f.colour === s.wall && near(f.w, long) && near(f.y + f.h, 5 - fall) &&
      near(f.u, cut < 0 ? 0 : length - long)), id + ' ' + i)
    // The fall is that of the front next to it.
    assert.ok(lakeshoreRows[id].some(([, n]) => n !== s && (n.drop === fall || n.eave === fall)), id + ' ' + fall)
  }
})

test('between Sylvan and Meadowbrook each front keeps the gate, roof and stairs the photographs show', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, evenRoofs, CityRoofs } = await load(t)
  const found = lots()
  const draw = (spec, len, top, at = () => 0) => {
    const faces = [], quads = [], ledges = [], triangles = [], rods = []
    const batch = { at, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod: (colour, a, b) => rods.push({ colour, a, b }),
      box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles, rods }
  }
  const near = (a, b) => Math.abs(a - b) < 0.01
  const glass = (drawn) => drawn.faces.filter((f) => f.colour === 0x5d6872 && f.w > 0.5)
  const wall = (id, i) => {
    const p = found.get(id), [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const mid = (id) => found.get(id).reduce((sum, v) => sum + v[1], 0) / found.get(id).length
  const row = ['0060493', ...Object.keys(meadowbrook).sort((a, b) => mid(b) - mid(a)), '0032110']
  assert.deepEqual(row.slice(1, -1), ['0079674', '0098870', '0074258', '0122179', '0122590', '0053679', '0120960',
    '0126889', '0118025', '0125256', '0072139', '0095432', '0083601', '0091273'])
  for (let i = 1; i < row.length; i++) assert.ok(mid(row[i]) < mid(row[i - 1]), row[i] + ' is north of ' + row[i - 1])
  // Every modelled wall is where it is listed, and nothing drawn on it runs past its ends or over a window or door.
  for (const [id, sides] of Object.entries({ ...meadowbrook, ...meadowbrookCorners })) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), drawn = draw(s, length, 5.8), panes = glass(drawn)
      // The door frames in the two notches are as wide as the notch.
      for (const f of drawn.faces) if (f.colour !== 0x4c352c)
        assert.ok(f.u > -0.07 && f.u + f.w < length + 0.07, id + ' ' + i)
      for (const [j, f] of panes.entries()) {
        for (const g of panes.slice(j + 1))
          assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' windows clear')
        for (const door of drawn.faces.filter((f) => s.entry && f.colour === s.entry))
          assert.ok(f.u > door.u + door.w || f.u + f.w < door.u || f.y > door.y + door.h, id + ' door clears')
      }
    })
  }
  // Every house from 189 to 135 has its garage on the south half and a gate to the stair on the north half.
  for (const id of Object.keys(meadowbrook).slice(0, 10)) {
    const first = wall(id, 0)
    if (!first.s.solo) {
      assert.ok(first.s.single === -1 && first.s.bay === -1 && first.s.gate !== undefined, id)
      const doors = draw(first.s, first.length, 5.8).faces.filter((f) => f.colour === first.s.door && f.w > 2.5 && f.h > 1)
      assert.ok(doors.length === 1 && doors[0].u + doors[0].w < first.length / 2, id)
      continue
    }
    const second = wall(id, 1)
    assert.ok(first.a[1] > second.a[1] && first.s.garage === undefined && first.s.bay === 1, id)
    assert.ok(second.s.garage === false && second.s.gate !== undefined, id)
    assert.equal(first.s.wall, second.s.wall, id)
  }
  // 129 has its gate in a low wall at the south end, with a deck behind it and the house wall beside it.
  const gate = wall('0072139', 1), low = draw(gate.s, gate.length, 5.8), [, fall, deep] = gate.s.cut
  assert.ok(gate.a[1] > wall('0072139', 0).a[1])
  assert.equal(low.faces.filter((f) => f.colour === gate.s.gate && f.h > 2).length, 8)
  assert.ok(low.faces.every((f) => f.y + f.h < 5.8 - fall + 0.01) && glass(low).length === 0)
  assert.ok(low.quads.some((q) => q.pts.every((v) => near(v[1], 5.8 - fall)) && q.pts.some((v) => near(v[2], -deep))))
  for (const k of [0, 2]) assert.ok(low.quads.some((q) => q.pts.every((v) => near(v[k], k ? -deep : gate.length))))
  // Stairs climb in the notches of 123 and 117 to a door at the upper floor, and stay inside the notch.
  for (const id of ['0095432', '0083601']) {
    const main = wall(id, 0), notch = wall(id, 1), drawn = draw(notch.s, notch.length, 5.8)
    const steps = drawn.ledges.filter((q) => q.colour === notch.s.steps)
    const [door] = drawn.faces.filter((f) => f.colour === notch.s.entry)
    assert.ok(notch.length < 1.1 && notch.a[1] > main.a[1], id)
    assert.ok(steps.length === 16 && near(Math.max(...steps.map((q) => q.y + q.h / 2)), door.y) && door.y > 2.6, id)
    assert.ok(Math.max(...steps.map((q) => q.out + q.d / 2)) < main.a[0] - notch.a[0] + 0.1, id)
  }
  // 117 has two narrow windows behind one long balcony with crossed rails, and two small gables over them.
  const brown = wall('0083601', 0), front = draw(brown.s, brown.length, 5.8), [at, width, navy] = brown.s.balcony
  const crossed = front.rods.filter((r) => r.colour === navy && near(Math.abs(r.a[1] - r.b[1]), 0.78))
  assert.ok(crossed.length === 10 && crossed.every((r) => Math.min(r.a[0], r.b[0]) > at - width / 2 - 0.01))
  assert.equal(glass(front).length, 2)
  for (const u of brown.s.brows) assert.ok(front.triangles.some((q) => q.colour === brown.s.wall && near(q.pts[2][0], u)))
  // The window bay at 159 has three faces, under a hood in the colour of the roof.
  const yellow = wall('0053679', 0), box = draw(yellow.s, yellow.length, 6.4)
  const panes = box.quads.filter((q) => q.colour === 0x5d6872)
  assert.ok(panes.length === 3 && panes.every((q) => q.pts.every((v) => v[0] > yellow.length / 2)))
  assert.ok(panes[0].pts[0][2] < panes[0].pts[1][2] && near(panes[1].pts[0][2], panes[1].pts[1][2]))
  // 183 and 135 have an awning over the bay window, clear of the glass.
  for (const id of ['0098870', '0125256']) {
    const { s, length } = wall(id, 0), drawn = draw(s, length, 5.8), [pane] = glass(drawn)
    const awning = drawn.quads.filter((q) => q.colour === s.awning)
    assert.ok(awning.length === 1 && awning[0].pts.every((v) => v[1] > pane.y + pane.h && v[1] < 5.8), id)
  }
  assert.deepEqual(Object.keys(lakeshoreRows).filter((id) => meadowbrook[id] && lakeshoreRows[id].some(([, s]) => s.awning)).sort(),
    ['0098870', '0125256'])
  // 1200 has a two-car door at the west end, its front door under a canopy, and a low flat-roofed east part.
  const south = wall('0060493', 0), grey = draw(south.s, south.length, 5.5, (x) => x * 0.05)
  const [garage] = grey.faces.filter((f) => f.colour === south.s.door && f.h > 1)
  assert.ok(near(garage.w, 4.9) && near(garage.u + garage.w / 2, south.s.at))
  const [entry] = grey.faces.filter((f) => f.colour === south.s.entry), [over] = south.s.canopy
  assert.ok(near(entry.u + entry.w / 2, over) && near(entry.y, over * 0.05 + 0.85))
  const [stretch, drop] = south.s.cut
  for (const f of grey.faces) if (f.u > south.length - stretch) assert.ok(f.y + f.h < 5.5 - drop + 0.01)
  // The fence beside it follows the ground from the corner of 1250 to this house.
  const boards = grey.ledges.filter((q) => q.colour === south.s.fence[2] && near(q.h, 1.9))
  assert.equal(boards.length, 7)
  for (const q of boards) assert.ok(near(q.y - q.h / 2, q.u * 0.05 - 0.3) && q.u - q.w / 2 > -17.41 && q.u + q.w / 2 < -0.39)
  const [sx, sz] = [(south.b[0] - south.a[0]) / south.length, (south.b[1] - south.a[1]) / south.length]
  const foot = [south.a[0] - 17.4 * sx, south.a[1] - 17.4 * sz]
  assert.ok(found.get('0023808').some((v) => Math.hypot(v[0] - foot[0], v[1] - foot[1]) < 1.2))
  // One survey level spans five houses whose roofs step down the street, so none of it is drawn.
  const raw = readFileSync('public/world/clannos.bin'), whole = lots(true)
  const survey = new CityRoofs(new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4))
  const level = ['0079674', '0098870', '0074258', '0122179', '0122590']
  assert.deepEqual([...evenRoofs].slice(0, 9), [...level, '0070006', '0060084', '0076642', '0077218'])
  for (const id of level) {
    const lot = whole.get(id), fit = survey.fit(lot, lot.top, lot.base)
    assert.ok(fit?.cap && near(fit.level, 45.44) && !lakeshoreRoofs[id], id)
  }
})

test('between Meadowbrook and Forest View each front keeps the stairs, gate and roof the photographs show', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights, evenRoofs, CityRoofs } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, at = () => 0) => {
    const faces = [], quads = [], ledges = [], triangles = [], rods = []
    const batch = { at, quad: (key, colour, ...pts) => quads.push({ colour, pts }),
      triangle: (key, colour, ...pts) => triangles.push({ colour, pts }), rod: (colour, a, b) => rods.push({ colour, a, b }),
      box() {}, solid() {} }
    rowFront({
      b: batch, len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges, triangles, rods }
  }
  const near = (a, b, most = 0.01) => Math.abs(a - b) < most
  const glass = (drawn) => drawn.faces.filter((f) => f.colour === 0x5d6872 && f.w > 0.5)
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const mid = (id) => found.get(id).p.reduce((sum, v) => sum + v[1], 0) / found.get(id).p.length
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const east = ['0033447', ...Object.keys(forestView).sort((a, b) => mid(b) - mid(a)), '0041233']
  const west = ['0031427', ...Object.keys(meadowbrookEast).sort((a, b) => mid(a) - mid(b)), '0032808']
  assert.deepEqual(east.slice(1, -1), ['0083782', '0081341', '0078477', '0070006', '0082736', '0069786', '0084696',
    '0062181', '0066926', '0063407', '0069459', '0063487', '0059382'])
  assert.deepEqual(west.slice(1, -1), ['0046875', '0054905', '0065437', '0055871', '0065775', '0059972', '0060084',
    '0076642', '0067041', '0077218', '0062833', '0077150', '0078661'])
  for (let i = 1; i < east.length; i++) assert.ok(mid(east[i]) < mid(east[i - 1]), east[i] + ' is north of ' + east[i - 1])
  for (let i = 1; i < west.length; i++) assert.ok(mid(west[i]) > mid(west[i - 1]), west[i] + ' is south of ' + west[i - 1])
  // Every modelled wall is where it is listed, and no pane on it runs past its ends, over another or over a door.
  for (const [id, sides] of Object.entries({ ...forestView, ...meadowbrookEast, ...forestCorners })) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), drawn = draw(s, length, height(id)), panes = glass(drawn)
      const doors = drawn.faces.filter((f) => f.h > 1.8 && f.w > 0.8 && f.w < 1 && (s.doors ?? []).some((d) => d[1] === f.colour))
      assert.equal(doors.length, s.doors?.length ?? 0, id + ' ' + i)
      // One upper window of 190 looks out over its low front room, past the end of the wall.
      for (const f of panes) assert.ok(f.u > 0 && f.u + f.w < length + (id === '0032808' && !i ? 2.1 : 0), id + ' ' + i)
      for (const [j, f] of panes.entries()) for (const g of [...panes.slice(j + 1), ...doors])
        assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i + ' clear')
    })
  }
  // Steps climb to a door a storey up at the south end of 171 to 183 Forest View and of 172 and 178 Meadowbrook, and
  // at the north end of 147 to 159 Forest View. Those three stand open, with no wall across.
  const stairs = { '0083782': [0, 'S'], '0081341': [0, 'S'], '0078477': [0, 'S'], '0082736': [2, 'N'],
    '0069786': [0, 'N'], '0084696': [0, 'N'], '0062833': [0, 'S'], '0077150': [0, 'S'] }
  assert.deepEqual(Object.keys({ ...forestView, ...meadowbrookEast }).filter((id) => lakeshoreRows[id].some(([, s]) => s.pass !== undefined)).sort(),
    Object.keys(stairs).sort())
  for (const [id, [i, end]] of Object.entries(stairs)) {
    const { s, length, facing } = wall(id, i), [cut, fell, deep] = s.cut, top = height(id), drawn = draw(s, length, top)
    const from = cut < 0 ? 0 : length - cut, to = cut < 0 ? -cut : length, inside = (u) => u > from - 0.01 && u < to + 0.01
    assert.ok((cut < 0) === ((facing === 'E') === (end === 'S')) && !!s.inset === (end === 'N'), id)
    const steps = s.inset ? drawn.ledges.filter((q) => q.colour === s.pass) : drawn.faces.filter((q) => q.colour === s.pass)
    assert.ok(steps.length >= 6 && steps.every((q) => inside(s.inset ? q.u - q.w / 2 : q.u) && inside(s.inset ? q.u + q.w / 2 : q.u + q.w)), id)
    const [door] = drawn.faces.filter((f) => f.colour === (s.entry ?? 0x2f2c2a) && near(f.out, -deep + 0.04))
    assert.ok(door && door.y > 2.5 && inside(door.u) && inside(door.u + door.w), id)
    for (const pane of glass(drawn)) assert.ok(pane.u > to || pane.u + pane.w < from, id + ' has no window in its passage')
    const across = drawn.faces.filter((f) => f.colour === s.wall && near(f.y, 0) && near(f.u, from) && near(f.w, to - from))
    assert.equal(across.length, s.inset ? 0 : 1, id)
    if (!s.inset) assert.ok(near(across[0].h, top - fell), id)
    // The roof stays off it.
    assert.ok(lakeshoreRoofs[id], id)
  }
  // Each other house from 165 to 111 has its garage on the south half and a gate to the stair on the north half, and
  // each from 112 to 148 the same way round.
  for (const id of ['0070006', '0066926', '0063407', '0069459', '0063487', '0059382']) {
    const first = wall(id, 0), second = wall(id, 1)
    assert.ok(first.a[1] > second.a[1] && first.s.garage === undefined && first.s.gate === undefined, id)
    assert.ok(second.s.garage === false && second.s.gate !== undefined && first.s.wall === second.s.wall, id)
  }
  for (const id of ['0046875', '0054905', '0065437', '0065775', '0059972', '0060084', '0062181', '0076642']) {
    const { s, length } = wall(id, 0), south = id === '0062181' ? -1 : 1
    assert.ok(s.single === south && s.gate !== undefined, id)
    const doors = draw(s, length, height(id)).faces.filter((f) => f.colour === s.door && f.w > 2 && f.h > 1.5)
    assert.ok(doors.length === 1 && Math.sign(doors[0].u + doors[0].w / 2 - length / 2) === south, id)
  }
  // The survey puts the roof of 160 Meadowbrook 1.6 m over both its neighbours. In the photographs the eaves run on.
  assert.deepEqual(Object.keys(lakeshoreHeights).sort(), ['0009657', '0010098', '0012168', '0016038', '0016759',
    '0016903', '0019105', '0019282', '0019453', '0019610', '0019766', '0020213', '0020284', '0020501', '0021523',
    '0021695', '0021997', '0022283', '0023236', '0023239', '0023892', '0024497', '0024551', '0024581', '0024620',
    '0024687', '0024763', '0024955', '0024971', '0025136', '0025139', '0025295', '0025331', '0025718', '0025794',
    '0025942', '0026297', '0026505', '0026553', '0027156', '0027230', '0027491', '0027743', '0027904', '0027941',
    '0027963', '0028436', '0028559', '0028596', '0029307', '0029478', '0029787', '0029847', '0029988', '0030104',
    '0030189', '0030554', '0030584', '0030784', '0030985', '0031200', '0031237', '0031359', '0031600', '0031830',
    '0031946', '0032061', '0032206', '0032305', '0032541', '0032894', '0033014', '0033026', '0033318', '0033321',
    '0033488', '0033602', '0033967', '0034664', '0034725', '0034852', '0035985', '0036138', '0036639', '0036970',
    '0036998', '0037229', '0037354', '0037638', '0037674', '0037775', '0037925', '0038013', '0039128', '0039313',
    '0039813', '0040404', '0040572', '0040823', '0040838', '0040847', '0041378', '0041833', '0042714', '0043228',
    '0043373', '0043777', '0044795', '0045300', '0045619', '0046879', '0047353', '0047797', '0048229', '0049198',
    '0050917', '0051150', '0052343', '0052760', '0053622', '0054040', '0054291', '0054320', '0056537', '0056928',
    '0056964', '0058450', '0060751', '0062153', '0064177', '0064549', '0067041', '0068532', '0073212', '0073668',
    '0074107', '0074310', '0078203', '0085046', '0086236', '0096842', '0113488'])
  for (const id of ['0076642', '0077218']) {
    const survey = (id) => found.get(id).top - found.get(id).base
    assert.ok(survey('0067041') - survey(id) > 1.5 && near(height('0067041'), survey(id), 0.2), id)
  }
  // Curved blocks of glass turn the corner where the upper floor steps forward at 117 Forest View and 136 Meadowbrook.
  // At 80 Inverness Drive they turn the near corner of the bay.
  for (const id of ['0063487', '0065775', '0087385']) {
    const { s, length } = wall(id, 0), [at, run, out] = s.drum, drawn = draw(s, length, height(id))
    const blocks = drawn.quads.filter((q) => q.colour === 0xa4b2b6)
    assert.equal(blocks.length, 3, id)
    for (const v of blocks.flatMap((q) => q.pts))
      assert.ok((v[0] - at) * Math.sign(run) > 0 && near(Math.hypot((v[0] - at) / (Math.abs(run) + 0.03), v[2] / (out + 0.03)), 1, 0.05), id)
  }
  const rounded = (plain) => Object.keys(lakeshoreRows).filter((id) => lakeshoreRows[id].some(([, s]) => s.drum && !s.drum[3] === !plain)).sort()
  assert.deepEqual(rounded(false), ['0063487', '0065775', '0087385'])
  // The round corners of 27 and 83 Meadowbrook and 8 and 118 Inverness are plain wall.
  assert.deepEqual(rounded(true), ['0052280', '0061978', '0092836', '0107389'])
  for (const id of rounded(true)) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.drum), { s, length } = wall(id, i)
    assert.ok(draw(s, length, height(id)).quads.every((q) => q.colour !== 0xa4b2b6), id)
  }
  // 154 shades its window under the round gable alone, and 123 and 184 the one over the door.
  const shaded = { '0076642': [0, -1], '0069459': [1, 0], '0078661': [0, 0] }
  for (const [id, [i, half]] of Object.entries(shaded)) {
    const { s, length } = wall(id, i), drawn = draw(s, length, height(id)), hoods = drawn.quads.filter((q) => q.colour === s.awning)
    assert.equal(hoods.length, 1, id)
    if (half) assert.ok(hoods[0].pts.every((v) => Math.sign(v[0] - length / 2) === half), id)
  }
  assert.deepEqual(Object.keys({ ...forestView, ...meadowbrookEast }).filter((id) => lakeshoreRows[id].some(([, s]) => s.awning)).sort(),
    Object.keys(shaded).sort())
  // Chimneys stand against the street walls of 171, 141 and 148 and on the sides of 190 and 1100, clear of the glass.
  for (const [id, i] of [['0078477', 0], ['0062181', 1], ['0060084', 0], ['0032808', 3], ['0033447', 2], ['0031427', 2]]) {
    const { s, length } = wall(id, i), [[at, width, out, , rise]] = s.stacks, drawn = draw(s, length, height(id))
    assert.ok(out > 0.4 && rise > 0.8, id)
    for (const f of glass(drawn)) assert.ok(f.u > at + width / 2 || f.u + f.w < at - width / 2, id + ' chimney clears the windows')
  }
  // Dark pickets follow the ground round 1100 Eucalyptus and white ones round 101 Forest View, all on their own side
  // of the kerb. Boards run on from 1100 as far as 190 Meadowbrook.
  const fences = (id) => lakeshoreRows[id].flatMap(([, s], i) => (s.fences ?? []).map((q) => ({ ...wall(id, i), q })))
  assert.deepEqual(fences('0033447').map(({ facing, q }) => facing + ' ' + q[4]), ['E 0.9', 'S 0.9', 'S 0.9', 'S 1.8'])
  assert.deepEqual(fences('0041233').map(({ facing, q }) => facing + ' ' + q[4]), ['N 0.85', 'N 1.8', 'N 1.8', 'E 0.85'])
  // Along Ocean Avenue a gate, a wall in the colour of 101 and the fence of 100 close the whole gap between the two.
  const [, gate, plain] = fences('0041233'), [boarded] = fences('0031427')
  assert.ok(near(gate.q[1], plain.q[0]) && near(gate.q[0], gate.length) && plain.q[2] === plain.s.wall)
  const reach = ({ a, b, length, q }, u) => a.map((v, j) => v + (b[j] - v) * q[u] / length)
  const [end, start] = [reach(plain, 1), reach(boarded, 0)]
  assert.ok(Math.hypot(end[0] - start[0], end[1] - start[1]) < 1.6 && near(boarded.q[1], 0))
  const south = fences('0033447')[3], board = draw(south.s, south.length, 5.75, (x) => x * 0.05)
  const planks = board.ledges.filter((q) => q.colour === south.q[2] && near(q.h, 2))
  assert.ok(planks.length === 8 && planks.every((q) => near(q.y - q.h / 2, q.u * 0.05 - 0.2)))
  const [sx, sz] = [(south.b[0] - south.a[0]) / south.length, (south.b[1] - south.a[1]) / south.length]
  const foot = [south.a[0] + south.q[0] * sx, south.a[1] + south.q[0] * sz]
  assert.ok(found.get('0032808').p.some((v) => Math.hypot(v[0] - foot[0], v[1] - foot[1]) < 1.5))
  // The survey raises a part of four hipped roofs here that no photograph shows.
  const raw = readFileSync('public/world/clannos.bin')
  const survey = new CityRoofs(new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4))
  for (const id of ['0070006', '0060084', '0076642', '0077218']) {
    const lot = found.get(id)
    assert.ok(evenRoofs.has(id) && !lakeshoreRoofs[id] && survey.fit(lot, lot.top, lot.base)?.cap, id)
    assert.ok(lakeshoreRows[id].some(([, s]) => s.hip), id)
  }
})

test('between Forest View and Inverness each front keeps the gate, stair, third storey and fence of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights, evenRoofs, CityRoofs } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, at = () => 0) => {
    const faces = [], quads = [], ledges = []
    rowFront({
      b: { at, quad: (key, colour, ...pts) => quads.push({ colour, pts }), triangle() {}, rod() {}, box() {}, solid() {} },
      len, pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out) => ledges.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return { faces, quads, ledges }
  }
  const near = (a, b, most = 0.01) => Math.abs(a - b) < most
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const glass = (drawn, s) => drawn.faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4)
  const mid = (id) => found.get(id).p.reduce((sum, v) => sum + v[1], 0) / found.get(id).p.length
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  // The houses stand in the order of their numbers.
  const west = Object.keys(forestEast).sort((a, b) => mid(a) - mid(b)), east = Object.keys(inverness).sort((a, b) => mid(b) - mid(a))
  assert.deepEqual(west, ['0058582', '0055640', '0065764', '0067522', '0061873', '0063657', '0084228', '0086484', '0081680',
    '0082149', '0084891', '0086832', '0077384'])
  assert.deepEqual(east, ['0086140', '0108877', '0101128', '0100919', '0082365', '0096446', '0075227', '0100260', '0075581',
    '0101892', '0095917', '0100861', '0098783'])
  for (const [north, south] of [['0044468', '0039564'], ['0017626', '0031842']])
    for (const id of north === '0044468' ? west : east) assert.ok(mid(north) < mid(id) && mid(id) < mid(south), id)
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries({ ...forestEast, ...inverness, ...invernessCorners })) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), fills = (s.fill ?? []).flatMap((f) => [f[0], f[1]])
      const panes = glass(draw(s, length, height(id)), s).filter((f) => f.out > -0.3)
      for (const [j, f] of panes.entries()) {
        assert.ok(f.u > Math.min(0, ...fills) && f.u + f.w < Math.max(length, ...fills), id + ' ' + i + ' ' + f.u.toFixed(2))
        for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
      }
    })
  }
  // Along Inverness each garage is on the south half, with the way in under the north one.
  for (const id of east) {
    const [first, second] = [wall(id, 0), wall(id, 1)], split = second.facing === 'E'
    if (split) assert.ok(first.a[1] > second.a[1] && first.s.garage > 2 && second.s.garage === false && second.s.gate !== undefined, id)
    else assert.ok(first.s.single === -1 && (first.s.gate ?? first.s.entry) !== undefined, id)
  }
  // Across the block 116 and 128 to 140 Forest View have theirs on the south half too, and 110 on the north one.
  for (const id of ['0058582', '0055640', '0067522', '0061873', '0063657']) {
    const { s, length } = wall(id, 0), south = id === '0058582' ? -1 : 1
    const doors = draw(s, length, height(id)).faces.filter((f) => f.colour === s.door && f.w > 2 && f.w < 3 && f.h > 1.5)
    assert.ok(s.single === south && s.gate !== undefined && doors.length === 1, id)
    assert.equal(Math.sign(doors[0].u + doors[0].w / 2 - length / 2), south, id)
  }
  // A gate in a low wall closes the passage at the south end of 146, 152, 158 and 176, and the roof stays off it.
  const passages = Object.keys({ ...forestEast, ...inverness }).filter((id) => lakeshoreRows[id].some(([, s]) => s.pass !== undefined))
  assert.deepEqual(passages.sort(), ['0081680', '0084228', '0086484', '0086832'])
  for (const id of passages) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.pass !== undefined), { s, length, facing } = wall(id, i), [cut, fell] = s.cut
    assert.ok(facing === 'W' && cut > 0 && !s.inset && lakeshoreRoofs[id], id)
    const drawn = draw(s, length, height(id))
    assert.ok(drawn.faces.some((f) => f.colour === s.wall && near(f.u, length - cut) && near(f.w, cut) && near(f.h, height(id) - fell)), id)
    for (const f of glass(drawn, s)) assert.ok(f.u + f.w < length - cut, id + ' has no window over its gate')
  }
  // At the south end of 164, 170 and 182 the front steps back a full storey high, and fifteen steps climb there.
  const climbs = Object.keys(forestEast).filter((id) => lakeshoreRows[id].some(([, s]) => s.doors?.some((d) => d[2] > 9)))
  assert.deepEqual(climbs.sort(), ['0077384', '0082149', '0084891'])
  for (const id of climbs) {
    const front = wall(id, 0), back = wall(id, 1), [[at, paint, count]] = back.s.doors
    assert.ok(back.facing === 'W' && back.a[1] > front.b[1] - 0.5 && back.a[0] > front.b[0] + 2 && count === 15, id)
    const door = draw(back.s, back.length, height(id)).faces.find((f) => f.colour === paint && f.h > 1.8)
    assert.ok(door && door.y > 2.4 && near(door.u + door.w / 2, at, 0.05), id)
  }
  // 183 and 159 Inverness alone have a third storey, 3.8 m behind the street wall with a hipped roof in front of it.
  const all = { ...forestEast, ...inverness, ...invernessCorners }
  assert.deepEqual(Object.keys(all).filter((id) => lakeshoreRows[id].some(([, s]) => s.third)).sort(), ['0082365', '0086140'])
  for (const id of ['0082365', '0086140']) {
    const { s, length, a, b } = wall(id, 0), top = height(id) - s.drop, drawn = draw(s, length, height(id))
    const [from, to, set, deep, high] = s.attic
    assert.ok(set > 3.5 && near(high, s.drop, 0.05) && s.hip && s.bare, id)
    const panes = drawn.faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.out < -3)
    assert.ok(panes.length === 2 && panes.every((f) => f.y > top + 0.8 && f.y + f.h < top + high && f.u > from && f.u + f.w < to), id)
    // The surveyed level covers the set back storey alone, never the front rooms.
    const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
    for (const v of lakeshoreRoofs[id]) {
      const back = Math.abs((v[0] - a[0]) * dz - (v[1] - a[1]) * dx)
      assert.ok(back > set - 0.15 && back < set + deep + 0.15, id + ' ' + back.toFixed(2))
    }
  }
  // A wall and a hedge close the gap between the two corner houses on Ocean Avenue, each part in its own house colour.
  const fence = (id) => lakeshoreRows[id].flatMap(([, s], i) => (s.fences ?? []).map((q) => ({ ...wall(id, i), q })))
  const [tan] = fence('0044468'), [grey] = fence('0017626'), [gate] = fence('0039564')
  const reach = ({ a, b, length, q }, u) => a.map((v, j) => v + (b[j] - v) * q[u] / length)
  const [end, start] = [reach(grey, 1), reach(tan, 0)]
  assert.ok(Math.hypot(end[0] - start[0], end[1] - start[1]) < 0.6, 'the walls meet')
  assert.ok(near(grey.q[0], grey.length, 0.05) && near(tan.q[1], 0) && tan.facing === 'N' && grey.facing === 'N')
  // Along Eucalyptus Drive a tall hedge runs from 188 Forest View to 1000, broken by one gate.
  const [first, second] = gate.s.hedges
  assert.ok(gate.facing === 'S' && first[1] === gate.q[0] && second[0] === gate.q[1] && first[3] > 2)
  const foot = gate.a.map((v, j) => v + (gate.b[j] - v) * second[1] / gate.length)
  assert.ok(Math.min(...found.get('0031842').p.map((v) => Math.hypot(v[0] - foot[0], v[1] - foot[1]))) < 4)
  // The survey raises a part of eight hipped roofs here that no photograph shows.
  const raw = readFileSync('public/world/clannos.bin')
  const survey = new CityRoofs(new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4))
  const capped = Object.keys({ ...forestEast, ...inverness }).filter((id) => {
    const lot = found.get(id)
    return !lakeshoreRoofs[id] && survey.fit(lot, lot.top, lot.base)?.cap
  })
  assert.equal(capped.length, 8)
  for (const id of capped) assert.ok(evenRoofs.has(id) && lakeshoreRows[id].some(([, s]) => s.hip), id)
})

test('between Sylvan and Meadowbrook from Sloat to Ocean each front keeps the garage, stairs and roof of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, at = () => 0) => {
    const faces = []
    rowFront({
      b: { at, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }, len, pt: (u, y, out = 0) => [u, y, out], ledge() {},
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const glass = (faces, s) => faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4)
  const mid = (id) => found.get(id).p.reduce((sum, v) => sum + v[1], 0) / found.get(id).p.length
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...sylvanEast, ...meadowbrookWest, ...sloatCorners }
  // The houses stand in the order of their numbers, north to south on Sylvan and south to north on Meadowbrook.
  const west = Object.keys(sylvanEast).sort((a, b) => mid(a) - mid(b)), east = Object.keys(meadowbrookWest).sort((a, b) => mid(b) - mid(a))
  assert.deepEqual(west, ['0071728', '0072474', '0064849', '0054370', '0073914', '0065100', '0067476', '0062695', '0066496', '0032222',
    '0060665', '0068904', '0065876', '0063745', '0067526', '0060399', '0084989', '0087785', '0079015', '0085785', '0088024', '0063403'])
  assert.deepEqual(east, ['0105082', '0103269', '0107389', '0099274', '0102169', '0045090', '0110254', '0098515', '0068339', '0099840',
    '0100434', '0104185', '0094882', '0106367', '0063488', '0061124', '0061978', '0068516', '0056864', '0055483', '0058459', '0058062'])
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all)) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), fills = (s.fill ?? []).flatMap((f) => [f[0], f[1]])
      const panes = glass(draw(s, length, height(id)), s).filter((f) => f.out > -0.3)
      for (const [j, f] of panes.entries()) {
        assert.ok(f.u > Math.min(0, ...fills) && f.u + f.w < Math.max(length, ...fills), id + ' ' + i + ' ' + f.u.toFixed(2))
        for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
      }
    })
  }
  // Each house of both rows has one garage door. On Meadowbrook it is on the south half.
  for (const id of [...west, ...east]) {
    const garages = lakeshoreRows[id].flatMap((_, i) => {
      const { s, length, a } = wall(id, i)
      return s.garage ? [{ s, length, a, doors: draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > 1.8 && f.w < 2.9 && f.h > 1.5) }] : []
    })
    assert.ok(garages.length === 1 && garages[0].doors.length === 1, id)
    if (!(id in meadowbrookWest)) continue
    const [{ s, length, a, doors: [door] }] = garages, second = wall(id, 1)
    if (id === '0063488') assert.ok(door.u + door.w < 0, 'the south half of 35 is set back beside its bay')
    else if (second.facing === 'E') assert.ok(a[1] > second.a[1] && second.s.garage === false, id)
    else assert.ok(door.u + door.w / 2 < length / 2, id)
  }
  // At the south end of twelve Sylvan houses the plan leaves a gap in which a full flight climbs to the front door.
  const climbs = west.filter((id) => lakeshoreRows[id].some(([, s]) => s.doors?.some((d) => d[2] > 9)))
  assert.deepEqual(climbs, ['0071728', '0072474', '0064849', '0073914', '0065100', '0067476', '0062695', '0066496', '0032222', '0060399',
    '0088024', '0063403'])
  for (const id of climbs) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.doors?.some((d) => d[2] > 9)), front = wall(id, 0), gap = wall(id, i)
    assert.ok(gap.facing === 'W' && gap.length < 1.3 && gap.a[1] > front.b[1] - 0.6 && gap.a[0] > front.a[0] + 1, id)
  }
  // In seven others a gate in a low wall closes the passage, no window stands over it and the roof stays off it.
  const passages = west.filter((id) => lakeshoreRows[id].some(([, s]) => s.pass !== undefined))
  assert.deepEqual(passages, ['0054370', '0060665', '0068904', '0067526', '0084989', '0087785', '0079015'])
  for (const id of passages) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.pass !== undefined), { s, length, facing } = wall(id, i), [cut] = s.cut
    assert.ok(facing === 'W' && cut > 0 && lakeshoreRoofs[id], id)
    for (const f of glass(draw(s, length, height(id)), s)) assert.ok(f.u + f.w < length - cut, id)
  }
  // 92 Sylvan alone in the rows has a storey set back behind its hipped roof. At the corner 96 has one over its low front.
  assert.deepEqual(Object.keys(all).filter((id) => lakeshoreRows[id].some(([, s]) => s.attic && !(s.attic[0] < 0 || s.attic[0] > 11))).sort(),
    ['0024098', '0063403'])
  // The surveyed roof of a stepped house covers its tall part alone, never the low rooms on the corner.
  for (const [id, low] of [['0063403', 0], ['0024098', 0], ['0030921', 4], ['0037331', 2]]) {
    const { s, a, b, length } = wall(id, low), [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
    assert.ok(s.drop >= 1 && s.bare, id)
    const inward = (v) => (v[0] - a[0]) * dz - (v[1] - a[1]) * dx
    for (const v of lakeshoreRoofs[id]) assert.ok(inward(v) > 3.5, id + ' ' + inward(v).toFixed(2))
  }
  // 1255 and 1235 Sloat Boulevard have a two-car garage under two storeys, with one storey round the corner.
  for (const id of ['0030921', '0037331']) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.double), { s, facing, length } = wall(id, i)
    assert.ok(facing === 'N' && !s.drop && s.garage > 4 && s.garage < length, id)
  }
  // The catalogue of automatic bays gives way to a modelled front.
  const bays = JSON.parse(readFileSync('public/world/bay-garages.json', 'utf8'))
  assert.deepEqual(Object.keys(lakeshoreRows).filter((id) => bays[id]).sort(), ['0066496', '0083601', '0087785'])
  assert.match(readFileSync('src/world.ts', 'utf8'), /const projected = near && projection && !\(id in lakeshoreRows\) &&/)
})

test('on the east side of Meadowbrook from Sloat to Ocean each front keeps the garage, stairs and roof of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, solid) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad: (k, colour, ...v) => colour === spec.tile && solid?.push(...v), triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out], ledge() {},
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const glass = (faces, s) => faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4)
  const mid = (id) => found.get(id).p.reduce((sum, v) => sum + v[1], 0) / found.get(id).p.length
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...meadowbrookEven, ...meadowbrookEnds }
  // The houses stand in the order of their numbers, 8 to 92, north to south.
  const row = Object.keys(meadowbrookEven).sort((a, b) => mid(a) - mid(b))
  assert.deepEqual(row, ['0070731', '0067712', '0062194', '0067208', '0068175', '0063099', '0069469', '0068584', '0063156', '0061792',
    '0071200', '0071712', '0067987', '0061369', '0075535', '0094562', '0080412', '0087105', '0085166', '0086876', '0074016', '0072892'])
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all)) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), fills = (s.fill ?? []).flatMap((f) => [f[0], f[1]])
      const panes = glass(draw(s, length, height(id)), s).filter((f) => f.out > -0.3)
      for (const [j, f] of panes.entries()) {
        assert.ok(f.u > Math.min(0, ...fills) && f.u + f.w < Math.max(length, ...fills), id + ' ' + i + ' ' + f.u.toFixed(2))
        for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
      }
    })
  }
  // Each house of the row has one garage door, on its first wall.
  for (const id of row) {
    const garages = lakeshoreRows[id].flatMap(([, s], i) => s.garage ? [i] : [])
    assert.deepEqual(garages, [0], id)
    const { s, length, facing } = wall(id, 0)
    assert.equal(facing, 'W', id)
    assert.equal(draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > 1.7 && f.w < 2.9 && f.h > 1.5).length, 1, id)
  }
  // Six houses leave a gap at the south end in which a full flight climbs to the front door.
  const climbs = row.filter((id) => lakeshoreRows[id].some(([, s]) => s.doors?.some((d) => d[2] > 9)))
  assert.deepEqual(climbs, ['0067712', '0062194', '0068175', '0063156', '0071200', '0067987'])
  for (const id of climbs) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.doors?.some((d) => d[2] > 9)), front = wall(id, 0), gap = wall(id, i)
    assert.ok(gap.facing === 'W' && gap.length < 1.3 && gap.a[1] > front.b[1] - 0.6 && gap.a[0] > front.a[0] + 1, id)
  }
  // In the others a low passage wall closes it, no window stands over it and the roof stays off it.
  const passages = row.filter((id) => lakeshoreRows[id].some(([, s]) => s.pass !== undefined))
  assert.deepEqual(passages, ['0070731', '0067208', '0069469', '0061792', '0071712', '0061369', '0075535', '0094562',
    '0080412', '0087105', '0085166', '0086876', '0074016'])
  for (const id of passages) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.pass !== undefined), { s, length, facing } = wall(id, i), [cut] = s.cut
    assert.ok(facing === 'W' && cut > 0 && lakeshoreRoofs[id], id)
    for (const f of glass(draw(s, length, height(id)), s)) assert.ok(f.u + f.w < length - cut, id)
  }
  // 96 has an upper storey with a hipped roof over the garage on Ocean Avenue, set back behind a deck.
  const crowned = Object.keys(lakeshoreRows).filter((id) => lakeshoreRows[id].some(([, s]) => s.crest))
  assert.deepEqual(crowned, ['0043572', '0074310'])
  const i = lakeshoreRows['0043572'].findIndex(([, s]) => s.crest), upper = wall('0043572', i), slopes = [], flat = []
  assert.ok(upper.facing === 'S' && upper.s.double && upper.s.balcony, 'the garage of 96 faces Ocean Avenue')
  draw(upper.s, upper.length, height('0043572'), slopes)
  draw({ ...upper.s, crest: undefined }, upper.length, height('0043572'), flat)
  const peak = (v) => Math.max(...v.map((a) => a[1]))
  assert.ok(Math.abs(peak(slopes) - peak(flat) - upper.s.crest) < 0.35, String(peak(slopes) - peak(flat)))
  // 1225 Sloat Boulevard has a two-car garage under two storeys, with one storey round the corner.
  const j = lakeshoreRows['0034210'].findIndex(([, s]) => s.double), sloat = wall('0034210', j)
  assert.ok(sloat.facing === 'N' && !sloat.s.drop && sloat.s.garage < sloat.length)
  assert.ok(lakeshoreRows['0034210'].some(([, s], k) => wall('0034210', k).facing === 'W' && s.drop && s.hip))
})

test('on the west side of Inverness from Sloat to Ocean each front keeps the garage, stairs and roof of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, solid) => {
    const faces = []
    const keep = (...v) => solid?.push(...v.flat().filter(Array.isArray))
    rowFront({
      b: { at: () => 0, quad: (k, c, ...v) => keep(...v.map((x) => [x])), triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out], ledge() {},
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const glass = (faces, s) => faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4)
  const mid = (id) => found.get(id).p.reduce((sum, v) => sum + v[1], 0) / found.get(id).p.length
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...invernessOdd, ...invernessEnds }
  // The houses stand in the order of their numbers, 7 to 91, north to south.
  const row = Object.keys(invernessOdd).sort((a, b) => mid(a) - mid(b))
  assert.deepEqual(row, ['0067047', '0062219', '0052785', '0043303', '0065954', '0066171', '0068125', '0068894',
    '0064311', '0068063', '0066930', '0065065', '0072545', '0068473', '0071134', '0063792', '0065232', '0068220',
    '0069354', '0069122', '0052392', '0075269'])
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all)) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), fills = (s.fill ?? []).flatMap((f) => [f[0], f[1]])
      const panes = glass(draw(s, length, height(id)), s).filter((f) => f.out > -0.3)
      for (const [j, f] of panes.entries()) {
        assert.ok(f.u > Math.min(0, ...fills) && f.u + f.w < Math.max(length, ...fills), id + ' ' + i + ' ' + f.u.toFixed(2))
        for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
      }
    })
  }
  // Each house of the row has one garage door, on its first wall.
  for (const id of row) {
    const garages = lakeshoreRows[id].flatMap(([, s], i) => s.garage ? [i] : [])
    assert.deepEqual(garages, [0], id)
    const { s, length, facing } = wall(id, 0)
    assert.equal(facing, 'E', id)
    assert.equal(draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > 1.6 && f.w < 3 && f.h > 1.5).length, 1, id)
  }
  // Four houses leave a gap at the south end in which a full flight climbs to the front door.
  const climbs = row.filter((id) => lakeshoreRows[id].some(([, s]) => s.doors?.some((d) => d[2] > 9)))
  assert.deepEqual(climbs, ['0067047', '0068125', '0068063', '0065232'])
  for (const id of climbs) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.doors?.some((d) => d[2] > 9)), front = wall(id, 0), gap = wall(id, i)
    assert.ok(gap.facing === 'E' && gap.length < 1.3 && gap.b[1] > front.a[1] - 0.6 && gap.a[0] < front.a[0] - 1, id)
  }
  // In the others a low passage wall closes it, no window stands over it and the roof stays off it.
  const passages = row.filter((id) => lakeshoreRows[id].some(([, s]) => s.pass !== undefined))
  assert.deepEqual(passages, ['0052785', '0066171', '0065065', '0068473', '0063792', '0068220', '0052392', '0075269'])
  for (const id of passages) {
    const i = lakeshoreRows[id].findIndex(([, s]) => s.pass !== undefined), { s, length, facing } = wall(id, i), [cut] = s.cut
    assert.ok(facing === 'E' && cut < 0 && lakeshoreRoofs[id], id)
    for (const f of glass(draw(s, length, height(id)), s)) assert.ok(f.u > -cut, id)
  }
  // 63 and 83 have their round-headed windows, 71 the barn-roof face and the rows their overhanging rooms.
  assert.deepEqual(row.filter((id) => lakeshoreRows[id].some(([, s]) => s.gambrel)), ['0065232'])
  for (const id of ['0071134', '0069122']) assert.ok(lakeshoreRows[id][0][1].rounds?.some((r) => r[2] > 2 && r[6]), id)
  for (const id of row) for (const [i, [, s]] of lakeshoreRows[id].entries()) if (s.jut) {
    const { length } = wall(id, i)
    assert.ok(s.jut[1] - s.jut[0] > 2 && s.jut[0] > -1.2 && s.jut[1] < length + 1.35, id)
  }
  // 3500 Ocean Avenue has red upper bays on three sides, over two lower floors, and its garage in a low wing.
  const red = lakeshoreRows['0044916'].flatMap(([, s], i) => s.upper && s.jut ? [wall('0044916', i).facing] : [])
  assert.deepEqual(red, ['S', 'S', 'E', 'W'])
  const j = lakeshoreRows['0044916'].findIndex(([, s]) => s.garage), wing = wall('0044916', j)
  assert.ok(wing.facing === 'E' && wing.s.drop > 1.5 && height('0044916') > 7.5)
  // 1101 Sloat Boulevard keeps its wide garage under the upper floor and low rooms with hipped roofs at the corner.
  const k = lakeshoreRows['0032502'].findIndex(([, s]) => s.double), sloat = wall('0032502', k)
  assert.ok(sloat.facing === 'N' && !sloat.s.drop && sloat.s.garage < sloat.length)
  const low = lakeshoreRows['0032502'].flatMap(([, s], i) => s.drop && s.hip ? [wall('0032502', i).facing] : [])
  assert.deepEqual(low, ['E', 'N'])
})

test('round the bend of Country Club and Lakeshore drives each front keeps the garages, stairs and roof of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, steps) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out = 0) => steps?.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const glass = (faces, s) => faces.filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4)
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...countryBend, ...lakeshoreBend, ...oceanBend }
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all)) {
    assert.equal(lakeshoreRows[id].map((_, i) => wall(id, i).facing).join(''), sides, id)
    lakeshoreRows[id].forEach((_, i) => {
      const { s, length } = wall(id, i), panes = glass(draw(s, length, height(id)), s).filter((f) => f.out > -0.3)
      for (const [j, f] of panes.entries()) {
        assert.ok(f.u > 0 && f.u + f.w < length, id + ' ' + i + ' ' + f.u.toFixed(2))
        for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
      }
    })
  }
  // Each house stands beside the next number of its street, all the way round the bend.
  const odd = Object.keys(lakeshoreBend), even = Object.keys(countryBend)
  const middle = (id) => { const { a, b } = wall(id, 0); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
  for (const row of [odd, even]) row.slice(1).forEach((id, i) => {
    const [a, b] = [middle(row[i]), middle(id)], step = Math.hypot(a[0] - b[0], a[1] - b[1])
    assert.ok(step > 7 && step < 18, row[i] + ' ' + id + ' ' + step.toFixed(1))
  })
  // The garage doors are those of the photographs: two a house, one where half of the front is a low room or a wall, and
  // none at 391.
  const doors = (id) => lakeshoreRows[id].reduce((sum, [, s], i) => sum + (s.garage === false ? 0
    : draw(s, wall(id, i).length, height(id)).filter((f) => f.colour === s.door && f.w > 1.9 && f.w < 3.1 && f.h > 1.5).length), 0)
  assert.deepEqual([...even, ...odd].filter((id) => doors(id) === 1),
    ['0050935', '0048672', '0076496', '0064177', '0074657', '0073575', '0046811', '0063688', '0046446', '0093372'])
  assert.deepEqual([...even, ...odd].filter((id) => doors(id) !== 1 && doors(id) !== 2), ['0085258'])
  // A flight climbs back beside a house: on the viewer's left on Country Club Drive and up to 419 Lakeshore Drive, and
  // on the right from 435 on. It reaches the upper floor and keeps clear of both houses.
  const within = (p, v) => p.reduce((on, a, i) => {
    const b = p[(i + 1) % p.length]
    return (a[1] > v[1]) !== (b[1] > v[1]) && v[0] < a[0] + (v[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) ? !on : on
  }, false)
  const stairs = Object.keys(all).flatMap((id) => lakeshoreRows[id].flatMap(([, s], i) => s.alley ? [[id, i]] : []))
  assert.deepEqual(stairs.map(([id]) => id),
    ['0066158', '0048672', '0058508', '0059342', '0064059', '0074657', '0073575', '0095047', '0083317', '0093455',
      '0054230', '0096116', '0078846', '0095911', '0078822', '0070109', '0063525', '0040055', '0068907', '0064740',
      '0064779', '0081226', '0058280', '0086859', '0066337', '0060899', '0093372', '0093285', '0068583', '0065335'])
  for (const [id, i] of stairs) {
    const { s, a, b, length } = wall(id, i), [from, to, paint, set = 0.4] = s.alley, steps = []
    draw(s, length, height(id), steps)
    assert.equal(to <= 0 ? -1 : from >= length - 0.15 ? 1 : 0, even.includes(id) || odd.indexOf(id) < odd.indexOf('0070109') ? -1 : 1, id)
    const flight = steps.filter((q) => q.colour === paint && Math.abs(q.w - (to - from)) < 0.01), floor = height(id) - 2.96
    assert.ok(flight.length > 10 && Math.abs(Math.max(...flight.map((q) => q.y + q.h / 2)) - floor) < 0.01, id)
    const back = Math.max(...flight.map((q) => q.d / 2 - q.out)), dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length
    for (const u of [from + 0.05, (from + to) / 2, to - 0.05]) for (let o = set; o <= back; o += 0.5) {
      const v = [a[0] + dx * u + dz * o, a[1] + dz * u - dx * o], w = [a[0] + dx * u - dz * o, a[1] + dz * u + dx * o]
      const inner = within(found.get(id).p, [a[0] + dx * length / 2 - dz, a[1] + dz * length / 2 + dx]) ? w : v
      // Side walls that are not square to the front cover the inner end of some steps.
      for (const other of Object.keys(all)) if (other !== id || Math.max(-u, u - length) > 0.5)
        assert.ok(!within(found.get(other).p, inner), id + ' ' + other + ' ' + o.toFixed(1))
    }
  }
  // A roof stays off every low room, and only 360 has a third storey, whose height the survey gives for the whole house.
  const low = Object.keys(all).filter((id) => lakeshoreRows[id].some(([, s]) => s.cut?.length === 3))
  assert.deepEqual(low.filter((id) => !lakeshoreRoofs[id]), [])
  assert.deepEqual(Object.keys(all).filter((id) => lakeshoreRows[id].some(([, s]) => s.loft)), ['0064177'])
  const [set] = lakeshoreRows['0064177'][0][1].attic.slice(2), third = lakeshoreRows['0064177'][0][1].attic[4]
  assert.ok(set > 1 && height('0064177') + third > found.get('0064177').top - found.get('0064177').base)
  // The two corner houses are a storey high toward the drives and two storeys on the far half of Ocean Avenue.
  for (const id of Object.keys(oceanBend)) {
    const avenue = lakeshoreRows[id].findIndex(([, s], i) => s.garage !== false && wall(id, i).facing === 'S')
    const { s, length } = wall(id, avenue), [cut, fall] = s.cut, faces = draw(s, length, height(id))
    assert.ok(avenue > 0 && fall > 0.7 && Math.abs(Math.abs(cut) - length / 2) < 1, id)
    const far = id === '0029133' ? (f) => f.u > -cut : (f) => f.u + f.w < length - cut
    assert.ok(faces.filter((f) => f.colour === s.door && f.w > 1.9 && f.h > 1.5).every(far), id)
  }
})

test('between the drives down to Berkshire Way each front keeps the garages, stairs, boards and roofs of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, steps, quads) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad: (key, colour, ...p) => quads?.push({ colour, p }), triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out = 0) => steps?.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz),
      facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...innerLakeshore, ...innerCountry, ...berkshire }
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  const ids = (list) => [...new Set(list.map((w) => w.id))]
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  for (const { id, i, s, length } of walls) {
    const panes = draw(s, length, height(id)).filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4 && f.out > -0.3)
    for (const [j, f] of panes.entries()) {
      assert.ok(f.u > 0 && f.u + f.w < length, id + ' ' + i + ' ' + f.u.toFixed(2))
      for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
    }
  }
  // Each house stands beside the next number of its drive.
  const odd = Object.keys(innerLakeshore), even = Object.keys(innerCountry)
  const middle = (id) => {
    const p = found.get(id).p, [ox, oz] = p[0]
    let area = 0, x = 0, z = 0
    p.forEach((v, i) => {
      const w = p[(i + 1) % p.length], k = (v[0] - ox) * (w[1] - oz) - (w[0] - ox) * (v[1] - oz)
      area += k; x += (v[0] + w[0] - 2 * ox) * k; z += (v[1] + w[1] - 2 * oz) * k
    })
    return [ox + x / area / 3, oz + z / area / 3]
  }
  for (const row of [odd, even]) row.slice(1).forEach((id, i) => {
    const [a, b] = [middle(row[i]), middle(id)], step = Math.hypot(a[0] - b[0], a[1] - b[1])
    assert.ok(step > 9 && step < 13, row[i] + ' ' + id + ' ' + step.toFixed(1))
  })
  // The garage doors are those of the photographs: two a house, or one where half of the front is a low room.
  const doors = (id) => walls.filter((w) => w.id === id && w.s.garage !== false).reduce((sum, { s, length }) => sum
    + draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > 1.9 && f.w < 3.1 && f.h > 1.5).length, 0)
  assert.deepEqual([...odd, ...even].filter((id) => doors(id) === 1),
    ['0096186', '0059768', '0051895', '0050621', '0065710', '0051157', '0072738', '0085091', '0079097', '0074310',
      '0059250', '0054251', '0075661', '0050767', '0079716', '0097727'])
  assert.deepEqual([...odd, ...even].filter((id) => doors(id) !== 1 && doors(id) !== 2), [])
  // A flight climbs back beside a house, on the viewer's left on Lakeshore Drive and on the right on Country Club Drive.
  // It reaches the upper floor and keeps clear of both houses.
  const within = (p, v) => p.reduce((on, a, i) => {
    const b = p[(i + 1) % p.length]
    return (a[1] > v[1]) !== (b[1] > v[1]) && v[0] < a[0] + (v[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) ? !on : on
  }, false)
  const stairs = walls.filter((w) => w.s.alley)
  assert.deepEqual(ids(stairs),
    ['0058929', '0063750', '0051895', '0065710', '0057594', '0071512', '0096882', '0091018', '0090631', '0097058',
      '0050767', '0058829', '0065608'])
  for (const { id, s, a, b, length } of stairs) {
    const [from, to, paint, set = 0.4] = s.alley, steps = []
    draw(s, length, height(id), steps)
    assert.equal(to <= 0 ? -1 : from >= length - 0.15 ? 1 : 0, odd.includes(id) ? -1 : 1, id)
    const flight = steps.filter((q) => q.colour === paint && Math.abs(q.w - (to - from)) < 0.01), floor = height(id) - 2.96
    assert.ok(flight.length > 10 && Math.abs(Math.max(...flight.map((q) => q.y + q.h / 2)) - floor) < 0.01, id)
    const back = Math.max(...flight.map((q) => q.d / 2 - q.out)), dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length
    for (const u of [from + 0.05, (from + to) / 2, to - 0.05]) for (let o = set; o <= back; o += 0.5) {
      const v = [a[0] + dx * u + dz * o, a[1] + dz * u - dx * o], w = [a[0] + dx * u - dz * o, a[1] + dz * u + dx * o]
      const inner = within(found.get(id).p, [a[0] + dx * length / 2 - dz, a[1] + dz * length / 2 + dx]) ? w : v
      for (const other of Object.keys(all)) if (other !== id || Math.max(-u, u - length) > 0.5)
        assert.ok(!within(found.get(other).p, inner), id + ' ' + other + ' ' + o.toFixed(1))
    }
  }
  // A roof stays off every low room, and only 315 has a third storey, whose height the survey gives for the whole house.
  assert.deepEqual(ids(walls.filter((w) => w.s.cut?.length === 3)).filter((id) => !lakeshoreRoofs[id]), [])
  assert.deepEqual(ids(walls.filter((w) => w.s.attic)), ['0074310'])
  assert.ok(lakeshoreHeights['0074310'] + lakeshoreRows['0074310'].find(([, s]) => s.attic)[1].attic[4] > height('0091018'))
  // A roof that slopes on all four sides is closed: its eave is the far edge of the soffit, its flat top lies inside, and
  // a side against a taller part is upright.
  const roofed = walls.filter((w) => w.s.mansards)
  assert.ok(roofed.length > 20)
  for (const { id, s, length } of roofed) {
    const quads = []
    draw(s, length, height(id), undefined, quads)
    for (const [from, to, fall, rise, lean, out, deep, square] of s.mansards) {
      const lo = height(id) - fall, mine = quads.filter((q) => q.p.every(([u, y, o]) => u >= from - 1e-6 && u <= to + 1e-6
        && y >= lo - 1e-6 && y <= lo + rise + 1e-6 && o <= out + 1e-6 && o >= -deep - 1e-6))
      const flat = (y) => mine.filter((q) => q.p.every((v) => Math.abs(v[1] - y) < 1e-6))
      const [eave] = flat(lo), [head] = flat(lo + rise)
      assert.ok(eave && head && to > from && rise > 0, id)
      assert.deepEqual([Math.min(...eave.p.map((v) => v[0])), Math.max(...eave.p.map((v) => v[0]))], [from, to], id)
      const [l, r] = [Math.min(...head.p.map((v) => v[0])), Math.max(...head.p.map((v) => v[0]))]
      assert.ok(square === -1 ? l === from : l > from + 0.3, id)
      assert.ok(square === 1 ? r === to : r < to - 0.3, id)
      assert.ok(l <= r && Math.max(...head.p.map((v) => v[2])) < out && mine.length >= 6, id)
      assert.ok(Math.abs(lean) > 0 && deep >= 0)
    }
  }
  // Upright boards keep inside their own stretch of wall, and level boards lie on the face of the part that stands out.
  const grooved = walls.filter((w) => w.s.battens)
  assert.deepEqual(ids(grooved), ['0059768', '0051157', '0057594', '0097058', '0077568', '0100272', '0063228'])
  for (const { id, s, length } of grooved) for (const [from, to, step, paint, foot, high] of s.battens) {
    const lines = draw(s, length, height(id)).filter((f) => f.colour === paint && Math.abs(f.w - 0.04) < 1e-6)
    assert.ok(lines.length >= Math.floor((to - from) / step) - 1, id)
    assert.ok(lines.every((f) => f.u > 0 && f.u + f.w < length + 0.1), id + ' ' + to + ' ' + length.toFixed(2))
    assert.ok(high - foot < (s.peak?.[2] ?? 0.01) && foot <= height(id) + 0.01, id)
  }
  const clad = walls.filter((w) => w.s.courses && w.s.jut)
  assert.deepEqual(ids(clad), ['0051895', '0050621', '0095130', '0100272', '0077177'])
  for (const { id, s, length } of clad) {
    const lines = draw(s, length, height(id)).filter((f) => f.colour === s.courses[1] && Math.abs(f.h - 0.022) < 1e-6)
    assert.ok(lines.length > 4, id)
    for (const f of lines) {
      const on = f.u >= s.jut[0] - 1e-6 && f.u + f.w <= s.jut[1] + 1e-6
      assert.ok(on ? f.out > 0.35 : f.out < 0.1 && (f.u >= s.jut[1] - 0.2 || f.u + f.w <= s.jut[0] + 0.2), id)
    }
  }
  // Boards on a low room end at its eave, clear of the roof over it.
  for (const id of ['0051895', '0075661']) {
    const { s, length } = walls.find((w) => w.id === id && w.s.joints && w.s.cut && w.s.more), fell = s.cut[1]
    const lines = draw(s, length, height(id)).filter((f) => Math.abs(f.h - 0.035) < 1e-6)
    assert.ok(lines.length > 8 && lines.every((f) => f.y < height(id) - fell), id)
  }
  // Both corner houses turn two storeys to Berkshire Way, each with its one garage door there.
  for (const [id, sides] of Object.entries(berkshire)) {
    const south = walls.find((w) => w.id === id && w.i === sides.indexOf('S'))
    const faces = draw(south.s, south.length, height(id)), at = (f) => f.colour === (south.s.glass ?? 0x5d6872) && f.w > 0.4
    assert.ok(south.length > 15 && faces.some((f) => at(f) && f.y > height(id) - 2.96), id)
    assert.ok(south.s.garage !== false && walls.filter((w) => w.id === id && w.s.garage !== false).length === 1, id)
  }
})

test('at the bend of Country Club and Huntington Drives each front keeps the porches, garages and roofs of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, steps) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out = 0) => steps?.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...countryInner, ...huntington }, odd = Object.keys(countryInner), west = Object.keys(huntington)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  const ids = (list) => [...new Set(list.map((w) => w.id))]
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  for (const { id, i, s, length } of walls) {
    const panes = draw(s, length, height(id)).filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4 && f.out > -0.3)
    for (const [j, f] of panes.entries()) {
      assert.ok(f.u > 0 && f.u + f.w < length, id + ' ' + i + ' ' + f.u.toFixed(2))
      for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
    }
  }
  // Each house stands beside the next number of its drive. A path runs between 87 and 101 Huntington Drive.
  const middle = (id) => {
    const p = found.get(id).p, [ox, oz] = p[0]
    let area = 0, x = 0, z = 0
    p.forEach((v, i) => {
      const w = p[(i + 1) % p.length], k = (v[0] - ox) * (w[1] - oz) - (w[0] - ox) * (v[1] - oz)
      area += k; x += (v[0] + w[0] - 2 * ox) * k; z += (v[1] + w[1] - 2 * oz) * k
    })
    return [ox + x / area / 3, oz + z / area / 3]
  }
  for (const row of [odd.slice(1), west.slice(1)]) row.slice(1).forEach((id, i) => {
    const [a, b] = [middle(row[i]), middle(id)], step = Math.hypot(a[0] - b[0], a[1] - b[1])
    assert.ok(id === '0117084' ? step > 18 && step < 20 : step > 9 && step < 14, row[i] + ' ' + id + ' ' + step.toFixed(1))
  })
  // The garage doors are those of the photographs: seven fronts have two, and every other house has one door to the street.
  const doors = (id) => walls.filter((w) => w.id === id && w.s.garage !== false).reduce((sum, { s, length }) => sum
    + draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > 1.9 && f.w < 3.2 && f.h > 1.5 && f.y < 0.5 && f.out === 0.05).length, 0)
  assert.deepEqual(Object.keys(all).filter((id) => doors(id) === 2), ['0036574', '0036676',
    '0039489', '0039830', '0044401', '0037356', '0036629'])
  assert.deepEqual(Object.keys(all).filter((id) => doors(id) !== 1 && doors(id) !== 2), ['0034725'])
  // A recessed porch is a real opening: no wall is drawn across it, its back wall and door stand behind it, and it keeps
  // clear of the garage door and of the ends of the wall.
  const porched = walls.filter((w) => w.s.porches)
  assert.deepEqual(ids(porched),
    ['0041997', '0123842', '0119613', '0127940', '0122989', '0028436', '0034725', '0086639', '0093655', '0120433',
     '0085266', '0126172', '0121529', '0116611', '0057951', '0117084', '0088577', '0122808', '0128821', '0122149',
     '0121423', '0036099'])
  for (const { id, s, length } of porched) {
    const top = height(id), faces = draw(s, length, top), floor = top - (s.storey ?? 2.96)
    for (const { open: [from, to, deep, below], door, rise = 0.1 } of s.porches) {
      const head = floor - below
      assert.ok(from > 0.05 && to < length - 0.05 && to - from > 1.2 && deep >= 0.6 && head - rise > 1.9 && head < top, id)
      const mid = (from + to) / 2, eye = (rise + head) / 2
      const across = faces.filter((f) => f.u < mid && f.u + f.w > mid && f.y < eye && f.y + f.h > eye)
      assert.ok(across.length && across.every((f) => f.out < 0.1 - deep), id)
      for (const f of faces.filter((f) => f.colour === s.door && f.w > 1.9 && f.y < 0.5 && f.out === 0.05))
        assert.ok(f.u >= to || f.u + f.w <= from, id)
      if (door) assert.ok(door[0] - 0.4 > from - 0.01 && door[0] + 0.4 < to + 0.01
        && faces.some((f) => f.colour === door[1] && f.out < 0.1 - deep && f.out > -deep), id)
    }
  }
  // The steps of a raised porch climb inside it from the ground to its floor.
  const raised = porched.filter((w) => w.s.porches.some((q) => q.rise))
  assert.deepEqual(ids(raised), ['0041997', '0028436', '0034725'])
  for (const { id, s, length } of raised) for (const { open: [from, to, deep], rise, floor } of s.porches) {
    const steps = []
    draw(s, length, height(id), steps)
    const flight = steps.filter((q) => q.colour === floor && Math.abs(q.w - (to - from)) < 1e-6).sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2)
    assert.equal(flight.length, Math.round(rise / 0.17), id)
    assert.ok(Math.abs(flight.at(-1).y + flight.at(-1).h / 2 - rise) < 0.01, id)
    assert.ok(flight.every((q) => q.out + q.d / 2 < 0.1 && q.out - q.d / 2 > -deep - 0.1), id)
  }
  // The three corner houses are low, each under a roof of its own outline. The survey height of 1 Huntington Drive is below
  // the eave of its two storeys in the photographs, and that of 25 is above its eave.
  for (const id of ['0041997', '0028436', '0034725']) assert.ok(lakeshoreRoofs[id] && height(id) < 5.9, id)
  const survey = (id) => found.get(id).top - found.get(id).base
  assert.ok(lakeshoreHeights['0028436'] > survey('0028436') + 0.4 && lakeshoreHeights['0034725'] < survey('0034725') - 1)
  // Upright boards keep inside their own stretch of wall. At 429 Country Club Drive they are beside the garage, and on the
  // other houses over it or in a gable.
  for (const { id, s, length } of walls.filter((w) => w.s.battens)) for (const [from, to, step, paint] of s.battens) {
    const lines = draw(s, length, height(id)).filter((f) => f.colour === paint && Math.abs(f.w - 0.04) < 1e-6)
    assert.ok(lines.length >= Math.floor((to - from) / step) - 1, id)
    assert.ok(lines.every((f) => f.u > -0.1 && f.u + f.w < length + 0.1 && (f.y > height(id) - 3.1) === (id !== '0123842')), id)
  }
})

test('between Inverness Drive and 26th Avenue each front keeps the overhangs, gates, garages and roofs of the photographs', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, blocks) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out = 0) => blocks?.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const height = (id) => found.get(id).top - found.get(id).base
  const all = { ...invernessEven, ...oceanSloat, ...avenue26 }, row = Object.keys(invernessEven)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  const ids = (list) => [...new Set(list.map((w) => w.id))]
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  for (const { id, i, s, length } of walls) {
    const panes = draw(s, length, height(id)).filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4 && f.out > -0.3)
    for (const [j, f] of panes.entries()) {
      assert.ok(f.u > Math.min(0, ...(s.fill ?? []).map((q) => q[0])) && f.u + f.w < length, id + ' ' + i + ' ' + f.u.toFixed(2))
      for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
    }
  }
  // Nineteen houses stand side by side from 8 to 90 Inverness Drive, one for each even number that the photographs
  // leave between the legible 16, 38, 62 and 72.
  const middle = (id) => {
    const ends = found.get(id).p.flatMap((v, i, p) => {
      const w = p[(i + 1) % p.length]
      return w[1] - v[1] > Math.abs(w[0] - v[0]) ? [v[1], w[1]] : []
    })
    return (Math.min(...ends) + Math.max(...ends)) / 2
  }
  assert.equal(row.length, 19)
  row.slice(1).forEach((id, i) => { const step = middle(id) - middle(row[i]); assert.ok(step > 8.4 && step < 9.2, id + ' ' + step.toFixed(1)) })
  // Each of them has one garage door to the street. 96 and 1045 Sloat Boulevard have a double one, and on the other
  // corners and on 26th Avenue the photographs show none.
  const doors = (id, from, to) => walls.filter((w) => w.id === id && w.s.garage !== false).reduce((sum, { s, length }) => sum
    + draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > from && f.w < to && f.h > 1.5 && f.y < 0.5 && f.out === 0.05).length, 0)
  for (const id of row) assert.equal(doors(id, 1.9, 3.2), 1, id)
  for (const id of ['0042351', '0036270']) assert.equal(doors(id, 4, 4.5), 1, id)
  for (const id of ['0011721', '0020978', '0032820', '0034568']) assert.ok(walls.every((w) => w.id !== id || w.s.garage === false), id)
  // At 16, 30, 34 and 54 the footprint takes in the overhang of the upper floor. Nothing stands at that line below the
  // floor, and the garage storey runs on straight to the far end of the house.
  const hung = walls.filter((w) => w.s.hung !== undefined)
  assert.deepEqual(ids(hung), ['0053796', '0083186', '0089100', '0059360'])
  for (const { id, s, a, b, length, facing } of hung) {
    const blocks = [], floor = height(id) - 2.96
    const faces = draw(s, length, height(id), blocks)
    assert.ok(faces.length && faces.every((f) => f.y > floor - 0.15), id + ' ' + facing)
    const low = blocks.filter((q) => q.y - q.h / 2 < floor - 0.15)
    if (facing === 'W') {
      assert.equal(low.length, 0, id)
      const soffit = blocks.find((q) => q.d === s.hung && q.h === 0.1 && Math.abs(q.y - floor) < 1e-6)
      assert.ok(soffit && soffit.w === length && soffit.out === -s.hung / 2, id)
      const garage = walls.find((w) => w.id === id && w.s.garage !== false), run = [garage.b[0] - garage.a[0], garage.b[1] - garage.a[1]]
      const reach = (v) => ((v[0] - garage.a[0]) * run[0] + (v[1] - garage.a[1]) * run[1]) / garage.length
      assert.ok(Math.abs(Math.max(...garage.s.fill.map((f) => f[1])) - reach(b)) < 0.25, id + ' ' + reach(b).toFixed(2))
      const off = (v) => ((v[0] - garage.a[0]) * -run[1] + (v[1] - garage.a[1]) * run[0]) / garage.length
      assert.ok(Math.abs(off(a) - s.hung) < 0.25, id + ' ' + off(a).toFixed(2))
    } else if (facing === 'S') {
      assert.equal(low.length, 1, id)
      assert.ok(low[0].y - low[0].h / 2 < 0.01 && low[0].u - low[0].w / 2 > 0.6, id)
    } else assert.equal(low.length, 0, id)
  }
  // The way in is a real opening: no wall is drawn across it, its door stands behind it, and it keeps clear of the
  // garage door. At 64 the door is flush with the wall.
  const porched = walls.filter((w) => w.s.porches)
  assert.deepEqual(ids(porched), [...row.filter((id) => id !== '0083534'), '0036270'])
  for (const { id, s, length } of porched) {
    const top = height(id), faces = draw(s, length, top), floor = top - (s.storey ?? 2.96)
    for (const { open: [from, to, deep, below], door, rise = 0.1 } of s.porches) {
      const head = floor - below, mid = (from + to) / 2, eye = (rise + head) / 2
      assert.ok(from > 0.05 && to - from > 1.2 && deep >= 0.6 && head - rise > 1.9 && head < top, id)
      const across = faces.filter((f) => f.u < mid && f.u + f.w > mid && f.y < eye && f.y + f.h > eye && f.w > 0.1)
      assert.ok(across.length && across.every((f) => f.out < 0.1 - deep), id)
      for (const f of faces.filter((f) => f.colour === s.door && f.w > 1.9 && f.y < 0.5 && f.out === 0.05))
        assert.ok(f.u >= to || f.u + f.w <= from, id)
      if (door) assert.ok(door[0] - 0.4 > from - 0.01 && door[0] + 0.4 < to + 0.01
        && faces.some((f) => f.colour === door[1] && f.out < 0.1 - deep && f.out > -deep), id)
    }
  }
  // The half round pediments of 38 and 64 stand on the raised eave over their bays, and the shallow ones of the other
  // houses on the eave itself.
  for (const { id, s } of walls.filter((w) => w.s.arches)) for (const [at, , , lift = 0] of s.arches) {
    const eave = s.mansards.find(([from, to]) => at > from && at < to)
    assert.ok(lift >= -eave[2] && lift < 0.2 - eave[2], id)
  }
  assert.deepEqual(walls.filter((w) => w.s.arches?.some((a) => a[3])).map((w) => w.id), ['0089385', '0083534'])
  // The corners and the two cottages have low parts, so each has a roof of its own outline but for 1001 Sloat, whose
  // one roof covers the house.
  assert.deepEqual(Object.keys(all).filter((id) => lakeshoreRoofs[id]), ['0042351', '0036270', '0020978', '0032820', '0034568'])
})

test('the quiet streets of Lakeshore keep the bare pavement of the photographs', async () => {
  const { unlined, unlinedStreet } = await import('../src/lakeshoreStreets.ts')
  // Every listed stretch is one the painter would otherwise line: broad enough, simple and long.
  const roads = new Map()
  for (let x = -36; x <= -28; x++) for (let z = 20; z <= 23; z++) {
    const file = 'public/world/' + x + '_' + z + '.json'
    if (existsSync(file)) for (const [name, width, path, lanes] of JSON.parse(readFileSync(file)).r)
      roads.set(name + ',' + path[0], { name, width, path, lanes })
  }
  for (const key of unlined) {
    const road = roads.get(key)
    assert.ok(road && road.width >= 8 && road.path.length <= 3 && road.lanes === undefined, key)
    assert.ok(Math.hypot(road.path[0][0] - road.path.at(-1)[0], road.path[0][1] - road.path.at(-1)[1]) >= 34, key)
    assert.ok(unlinedStreet(road.name, ...road.path[0]), key)
  }
  // The avenues around them keep their lines.
  for (const { name, path } of roads.values()) if (['Ocean', 'Eucalyptus', 'Sloat'].includes(name)) assert.ok(!unlinedStreet(name, ...path[0]), name)
  // The painter asks before it draws the line.
  assert.match(readFileSync('src/world.ts', 'utf8'), /\|\| unlinedStreet\(name, ax, az\)\) continue/)
})

test('between Ocean Avenue and Eucalyptus Drive the Inverness Drive fronts and the corners keep what the photographs show', async (t) => {
  const { rowFront, lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const draw = (spec, len, top, blocks) => {
    const faces = []
    rowFront({
      b: { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }, len,
      pt: (u, y, out = 0) => [u, y, out],
      ledge: (colour, u, y, w, h, d, out = 0) => blocks?.push({ colour, u, y, w, h, d, out }),
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
    }, 0, top, true, spec)
    return faces
  }
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...invernessSouth, ...oceanEucalyptus, ...avenue26South }, row = Object.keys(invernessSouth)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  const ids = (list) => [...new Set(list.map((w) => w.id))]
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  for (const { id, i, s, length } of walls) {
    const panes = draw(s, length, height(id)).filter((f) => f.colour === (s.glass ?? 0x5d6872) && f.w > 0.4 && f.out > -0.3)
    for (const [j, f] of panes.entries()) {
      assert.ok(f.u > Math.min(0, ...(s.fill ?? []).map((q) => q[0])) && f.u + f.w < length, id + ' ' + i + ' ' + f.u.toFixed(2))
      for (const g of panes.slice(j + 1)) assert.ok(f.u > g.u + g.w || g.u > f.u + f.w || f.y > g.y + g.h || g.y > f.y + f.h, id + ' ' + i)
    }
  }
  // Eleven houses stand side by side from 110 to 182 Inverness Drive, counted from the legible 124, 158 and 174.
  const middle = (id) => {
    const ends = found.get(id).p.flatMap((v, i, p) => {
      const w = p[(i + 1) % p.length]
      return w[1] - v[1] > Math.abs(w[0] - v[0]) ? [v[1], w[1]] : []
    })
    return (Math.min(...ends) + Math.max(...ends)) / 2
  }
  assert.equal(row.length, 11)
  row.slice(1).forEach((id, i) => { const step = middle(id) - middle(row[i]); assert.ok(step > 8.4 && step < 9.2, id + ' ' + step.toFixed(1)) })
  // One garage door to each, and one on each corner: wide at 950 Eucalyptus and 3445 Ocean Avenue, round the back at
  // 3001 26th Avenue and on the west side of 3089. The cottages 3011 and 3021 show none.
  const doors = (id, from, to) => walls.filter((w) => w.id === id && w.s.garage !== false).reduce((sum, { s, length }) => sum
    + draw(s, length, height(id)).filter((f) => f.colour === s.door && f.w > from && f.w < to && f.h > 1.5 && f.y < 0.5 && f.out === 0.05).length, 0)
  for (const id of row) assert.equal(doors(id, 2, 3), 1, id)
  for (const [id, width, side] of [['0038850', 3.55, 'S'], ['0032601', 4.75, 'N'], ['0027963', 2.9, 'W'], ['0021757', 2.3, 'W']]) {
    assert.equal(doors(id, width - 0.01, width + 0.01), 1, id)
    assert.deepEqual(walls.filter((w) => w.id === id && w.s.garage !== false).map((w) => w.facing), [side], id)
  }
  for (const id of ['0031452', '0031934']) assert.ok(walls.every((w) => w.id !== id || w.s.garage === false), id)
  // On the drive the right half of each upper floor hangs out over the way in, which is a real opening with its door
  // behind a gate. Only 144 has no gate.
  const fronts = walls.filter((w) => row.includes(w.id) && w.facing === 'W')
  assert.deepEqual(fronts.map((w) => w.id), row)
  for (const { id, s, length } of fronts) {
    const top = height(id), floor = top - (s.drop ?? 0) - (s.storey ?? 2.96), faces = draw(s, length, top)
    const [{ open: [from, to, deep, below], door, gate, rise = 0.1 }] = s.porches, head = floor - below
    assert.ok(s.jut[0] > 2.9 && s.jut[0] < 4 && from > s.jut[0] && to < length && head - rise > 1.9 && head < floor, id)
    assert.equal(!gate, id === '0097644', id)
    const mid = (from + to) / 2, eye = (rise + head) / 2
    const across = faces.filter((f) => f.u < mid && f.u + f.w > mid && f.y < eye && f.y + f.h > eye && f.w > 0.1)
    assert.ok(across.length && across.every((f) => f.out < 0.1 - deep), id)
    assert.ok(s.at + s.garage / 2 < from && door[0] - 0.4 > from - 0.01 && door[0] + 0.4 < to + 0.01, id)
  }
  // The roofs over the two halves are hipped, the one over the overhang higher. At 118 and 130 a parapet stands there.
  const hips = (w) => (w.s.mansards ?? []).length
  assert.deepEqual(fronts.filter((w) => hips(w) === 1).map((w) => w.id), ['0092836', '0095902'])
  for (const { id, s } of fronts.filter((w) => hips(w) === 2)) assert.ok(s.mansards[1][2] < s.mansards[0][2] && s.mansards[1][0] < s.jut[0], id)
  // 3001 26th Avenue is lower than the survey has it, and its tiles fall to the avenue as well as to Ocean Avenue.
  const tiled = walls.find((w) => w.id === '0027963' && w.s.mansards)
  assert.ok(height('0027963') < found.get('0027963').top - found.get('0027963').base - 0.9 && !tiled.s.saddle && tiled.s.mansards[0][4] > 3)
  // The low rooms of the corners and the cottages have roofs of their own outline.
  assert.deepEqual(Object.keys(all).filter((id) => lakeshoreRoofs[id]), ['0038850', '0032601', '0031452', '0031934', '0021757'])
})

test('between 21st and 20th Avenues each front and corner keeps the windows, stairs and low rooms the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights, evenRoofs } = await load(t)
  const found = lots(true)
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const at = starts[0], a = p[at], b = p[(at + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, p, at, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const height = (id) => lakeshoreHeights[id] ?? found.get(id).top - found.get(id).base
  const all = { ...avenue20West, ...oceanAvenue21 }, row = Object.keys(avenue20West)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  // Every modelled wall is where it is listed, and no pane on it runs past its ends or over another.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const glass = [0x5d6872, 0x8d949a, 0x6d767e, 0x6d8096, 0x4e5862, 0xb4b9bd]
  for (const { id, i, s, length } of walls) {
    const panes = (s.slabs ?? []).filter(([from, to, , high, , paint]) => glass.includes(paint) && to - from > 0.3 && high > 0.3)
    const least = Math.min(0, ...(s.fill ?? []).map((q) => q[0])), most = Math.max(length, ...(s.jut ? [s.jut[1]] : []))
    for (const [j, [from, to, foot, high]] of panes.entries()) {
      assert.ok(from > least && to < most + 0.01 && foot < height(id), id + ' ' + i + ' ' + from)
      for (const [f, l, g, h] of panes.slice(j + 1)) assert.ok(from > l - 0.01 || f > to - 0.01 || foot - high > g - 0.01 || g - h > foot - 0.01, id + ' ' + i + ' ' + from)
    }
  }
  // Twelve houses stand side by side from 3007 to 3085 20th Avenue, counted from the legible 3029.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  assert.equal(row.length, 12)
  row.slice(1).forEach((id, i) => { const step = middle(id) - middle(row[i]); assert.ok(step > 9.8 && step < 12.2, id + ' ' + step.toFixed(1)) })
  // Nine of them have their stair in the notch on the north side, up to a door at the height of the main floor. Each
  // starts at the end of its front and its landing fits before the house widens again.
  const climbs = walls.filter((w) => w.s.alley)
  assert.deepEqual(climbs.map((w) => w.id), row.slice(0, 9))
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  for (const { id, s, p, at, a, b, length } of climbs) {
    const [from, to, , set = 0.4] = s.alley, mid = (from + to) / 2 / length
    assert.ok(from > length - 0.1 && from < length + 0.15 && to - from > 1 && to - from < 1.5, id)
    const roof = p.reduce((sum, v) => sum + ground(v), 0) / p.length + height(id)
    const rise = roof - (s.drop ?? 0) - s.storey - ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
    assert.ok(rise > 0.85 && rise < 2.2, id + ' ' + rise.toFixed(2))
    const back = ([x, z]) => Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / length
    const notch = back(p[(at + 2) % p.length]), door = set + Math.max(6, Math.round(rise / 0.19)) * 0.27 + 0.97
    assert.ok(notch > 3.7 && door < notch - 0.05, id + ' ' + (door - notch).toFixed(2))
  }
  // The three at the south end have a single low room in front and the storey over it set back more than two metres.
  for (const id of row.slice(9)) {
    const { s, length } = wall(id, 0)
    assert.ok(s.drop > 0.7 && s.drop < 1.6 && !s.alley && length < 6.8, id)
    assert.ok(found.get(id).top - found.get(id).base - height(id) > 0.7, id)
  }
  // The round stair towers of 2845 Ocean Avenue and 3090 21st Avenue each have an open arch under a cone of tiles.
  const towers = walls.filter((w) => w.s.turrets)
  assert.deepEqual(towers.map((w) => w.id), ['0031117', '0026046'])
  for (const { id, s } of towers) {
    const [[, out, radius, fall, cone, , [half, sill, spring]]] = s.turrets
    assert.ok(radius > 1 && radius < 1.4 && out < radius && cone > 0.7 && half < radius / 2 + 0.01 && sill > spring && spring > fall, id)
  }
  // 300 Eucalyptus Drive is one storey under one roof, with nothing raised on it.
  assert.ok(height('0025331') < 4.2 && evenRoofs.has('0025331') && !lakeshoreRoofs['0025331'])
  // The ten houses between the two corners on 21st Avenue are drawn by src/southernGables.ts.
  for (const id of ['0027625', '0033365', '0027597', '0036114', '0026234', '0032135', '0024546', '0023857', '0032981', '0023669']) {
    assert.ok(found.has(id) && !lakeshoreRows[id], id)
  }
  // Only the houses whose front and back roofs are level keep the outline of the footprint.
  assert.deepEqual(Object.keys(all).filter((id) => !lakeshoreRoofs[id]), ['0043444', '0044586', '0041995', '0025331'])
})

test('between 20th and 19th Avenues each front keeps the windows, stairs, set-back storeys and garage doors the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights, evenRoofs } = await load(t)
  const found = lots(true)
  const wall = (id, i) => {
    const p = found.get(id).p, [x, s] = lakeshoreRows[id][i]
    const starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const at = starts[0], a = p[at], b = p[(at + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }
  const all = { ...avenue20East, ...avenue19West }, row = Object.keys(avenue20East).slice(0, 9)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map((_, i) => ({ id, i, ...wall(id, i) })))
  // Every modelled wall is where it is listed, and no pane on it reaches into the ground or over another, save the paler
  // transoms within the tall windows of 3016.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const glass = [0x5d6872, 0x8d949a, 0x6d767e, 0x8d9a9c, 0x4f565d, 0x56606a, 0x9aa5a8, 0xaab0b5]
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    const panes = (s.slabs ?? []).filter(([from, to, , high, , paint]) => glass.includes(paint) && to - from > 0.3 && high > 0.3)
    count += panes.length
    for (const [j, [from, to, foot, high]] of panes.entries()) {
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
      for (const [f, l, g, h] of panes.slice(j + 1))
        assert.ok(id === '0030104' && f >= from && l <= to && g < foot || from > l - 0.01 || f > to - 0.01 || foot - high > g - 0.01 || g - h > foot - 0.01, id + ' ' + i + ' ' + from)
    }
  }
  assert.ok(count > 45, count)
  // Nine houses stand side by side from 3008 to 3068 20th Avenue, and 3090 lies beyond the garden south of them.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  row.slice(1).forEach((id, i) => { const step = middle(id) - middle(row[i]); assert.ok(step > 8.5 && step < 13, id + ' ' + step.toFixed(1)) })
  assert.ok(middle('0010098') - middle('0043228') > 25)
  // The raised doors of 3016, 3020 and 2755 Ocean Avenue are reached by a stair beside the house.
  assert.deepEqual(walls.filter((w) => w.s.alley).map((w) => w.id).sort(), ['0024497', '0029847', '0030104'])
  // On 19th Avenue four houses are low in front, and the storey over them starts more than four metres behind.
  for (const id of ['0041833', '0027904', '0030584', '0030784']) {
    const back = lakeshoreRows[id].flatMap(([, s]) => (s.mansards ?? []).filter((m) => m[5] < -4))
    assert.equal(back.length, 1, id)
    assert.ok(back[0][2] < -1.5 && lakeshoreRoofs[id], id)
  }
  // At 3063 no wall that bounds the low part is left at the full height, or its cornice hangs in the air over the roof.
  const low = found.get('0027904').p.map((v) => v[0]).filter((x) => !lakeshoreRows['0027904'].some(([a]) => a === x))
  assert.ok(low.length <= 2, low.join(' '))
  // 220 Eucalyptus Drive is one storey under one roof, with nothing raised on it.
  assert.ok(evenRoofs.has('0054040') && !lakeshoreRoofs['0054040'])
  // Three houses on 20th Avenue and two at the corners are at least a metre lower than the survey has them.
  for (const id of ['0045619', '0043228', '0010098', '0019105', '0041833'])
    assert.ok(found.get(id).top - found.get(id).base - lakeshoreHeights[id] > 1, id)
  // 3017, 3027, 3039 and 3051 19th Avenue stand behind trees in every photograph and are left as they were.
  for (const id of ['0040892', '0043712', '0028891', '0029192']) assert.ok(found.has(id) && !lakeshoreRows[id], id)
})

test('from Sloat Boulevard to Ocean Avenue each front on 20th Avenue keeps the gables, turret and stairs the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const all = { ...avenue20North, ...sloatOcean }, row = Object.keys(avenue20North)
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map(([x, s], i) => {
    const p = found.get(id).p, starts = p.flatMap((v, j) => (v[0] === x ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { id, i, s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }))
  // Every modelled wall is where it is listed, and its panes stay out of the ground and clear of each other.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const glass = [0xaab4bd, 0xc4ccd2, 0x93a8ae, 0x6f7f84, 0x8fa0a4, 0x7f97a0, 0x66788a, 0x7f8c98, 0x6a7480]
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    const panes = (s.slabs ?? []).filter(([from, to, , high, , paint]) => glass.includes(paint) && to - from > 0.3 && high > 0.3)
    count += panes.length
    for (const [j, [from, to, foot, high, out]] of panes.entries()) {
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
      for (const [f, l, g, h, o] of panes.slice(j + 1))
        assert.ok(o !== out || from > l - 0.01 || f > to - 0.01 || foot - high > g - 0.01 || g - h > foot - 0.01, id + ' ' + i + ' ' + from)
    }
  }
  assert.ok(count > 45, count)
  // The thirteen houses stand side by side from 2910 to 2992.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  row.slice(1).forEach((id, i) => { const step = middle(id) - middle(row[i]); assert.ok(step > 9.5 && step < 13, id + ' ' + step.toFixed(1)) })
  // The plaster gables of seven of them are flush with the wall under the tiles, without a shadow line across the front.
  for (const id of ['0023236', '0031237', '0042714', '0033488', '0033602', '0019282', '0040823'])
    assert.ok(walls.some((w) => w.id === id && w.facing === 'W' && w.s.saddle?.[6] === -0.27 && w.s.saddle[3] > 1.2), id)
  // 2930 has the one round turret, its cone higher than it is wide at the eave by less than half.
  const towers = walls.filter((w) => w.s.turrets)
  assert.deepEqual(towers.map((w) => w.id), ['0020284'])
  const [[, , radius, , cone]] = towers[0].s.turrets
  assert.ok(cone > radius && cone < radius * 2)
  // The coping on the south gable end of 2966 climbs away from the street and falls again.
  const coping = walls.filter((w) => w.id === '0033602').flatMap((w) => (w.s.struts ?? []).filter((v) => v[7] !== undefined))
  assert.ok(coping.length >= 2 && coping.every((v) => v[7] < v[4]) && coping.some((v) => v[3] < v[1]) && coping.some((v) => v[3] > v[1]))
  // At 2970 the slope runs down to the passage: the wall over it is the lowest of the house.
  assert.ok(lakeshoreRoofs['0019282'] && walls.find((w) => w.id === '0019282' && w.facing === 'W').s.slopes)
  // 2960 and 2966 are higher than the survey has them, 2946 and 2750 Ocean Avenue about a metre lower.
  const gain = (id) => lakeshoreHeights[id] - (found.get(id).top - found.get(id).base)
  for (const id of ['0033488', '0033602']) assert.ok(gain(id) > 0.7, id)
  for (const id of ['0042714', '0016759']) assert.ok(gain(id) < -0.9, id)
  // The nine houses on 19th Avenue stand behind trees in the one photograph of them, and the hut in the lot at 317 Sloat
  // Boulevard behind a fence. They are left as they were.
  for (const id of ['0023175', '0030908', '0020833', '0020986', '0038048', '0045345', '0038661', '0030663', '0026664', '0170151'])
    assert.ok(found.has(id) && !lakeshoreRows[id], id)
})

test('a slope along the wall, a gable set behind it and a coping running back are drawn where they are asked for', async (t) => {
  const { rowFront } = await load(t)
  const draw = (spec) => {
    const log = { quad: [], triangle: [], rod: [] }, skip = () => {}
    const b = { at: () => 0, box: skip, post: skip, solid: skip, quad: (k, c, ...v) => log.quad.push({ c, v }),
      triangle: (k, c, ...v) => log.triangle.push({ c, v }), rod: (c, v, u) => log.rod.push({ c, v: [v, u] }) }
    rowFront(new spec.Wall(b, 0, 0, 8, 0), 0, 6, true, { wall: 1, trim: 2, door: 1, garage: false, blank: 1, bare: true, solo: true, windows: [[1, 1], [1, 1]], ...spec.s })
    return log
  }
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => server.close())
  const { Wall } = await server.ssrLoadModule('/src/geometry.ts')
  // The wall runs along x at z 0, and the house lies to one side of it.
  const wall = new Wall({ at: () => 0 }, 0, 0, 8, 0), out = Math.sign(wall.pt(0, 0, 1)[2])
  const near = (a, b) => Math.abs(a - b) < 1e-6
  const slope = draw({ Wall, s: { tile: 77, slopes: [[1, 0.5, 5, 2.5, 6]] } }).quad.filter((q) => q.c === 77)
  assert.equal(slope.length, 1)
  for (const [x, y, z] of slope[0].v) {
    assert.ok(near(y, x < 3 ? 5.5 : 3.5), x + ' ' + y)
    assert.ok(near(z * out, 0.3) || near(z * out, -6), z)
  }
  const gable = (stand) => draw({ Wall, s: { tile: 77, end: 55, saddle: [1, 5, 6, 2, 0, false, stand] } }).triangle.filter((q) => q.c === 55)
  const front = (stand) => Math.max(...gable(stand).flatMap((q) => q.v.map((v) => v[2] * out)))
  assert.ok(gable(0).length && near(front(0) - front(-0.27), 0.27))
  const rods = draw({ Wall, s: { struts: [[2, 1, 2, 0, 0.1, 99, 0.2, -3], [4, 1, 5, 0, 0.1, 98, 0.2]] } }).rod
  const ends = (c) => rods.find((r) => r.c === c).v.map((v) => v[2] * out)
  assert.ok(near(ends(99)[0], 0.1) && near(ends(99)[1], -3) && near(ends(98)[0], 0.1) && near(ends(98)[1], 0.1))
})

test('from Sloat Boulevard to Ocean Avenue both sides of the block between 21st and 20th Avenues keep what the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const all = { ...avenue20NorthWest, ...avenue21North, ...sloatOcean21 }
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map(([x, s, z], i) => {
    const p = found.get(id).p, starts = p.flatMap((v, j) => (v[0] === x && (z === undefined || v[1] === z) ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { id, i, s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }))
  // Every modelled wall is where it is listed, and its panes stay out of the ground.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  // Glass is the blue-grey of these fronts: no channel far from the others, none very light or dark. The steps of 2924 are a grey of their own.
  const pane = (c) => { const v = [c >> 16, c >> 8 & 255, c & 255]; return v[2] >= v[0] && v[1] >= v[0] && v[0] > 60 && v[0] < 190 && v[2] - v[0] < 45 }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    for (const [from, to, foot, high, out, paint] of s.slabs ?? []) {
      if (!pane(paint) || to - from < 0.3 || high < 0.3 || out < 0 || paint === 0xb2b4b2) continue
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      count++
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
    }
  }
  assert.ok(count > 50, count)
  // The houses stand side by side along each avenue, 2915 to 2995 and 2900 to the white house before the corner.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  for (const row of [avenue20NorthWest, avenue21North]) Object.keys(row).slice(1).forEach((id, i) => {
    const step = middle(id) - middle(Object.keys(row)[i])
    assert.ok(step > 9 && step < 14.5, id + ' ' + step.toFixed(1))
  })
  // Seven houses have a round stair or entry tower, each with a cone or cap of tiles.
  const towers = walls.filter((w) => w.s.turrets)
  assert.deepEqual([...new Set(towers.map((w) => w.id))].sort(), ['0024581', '0026505', '0031200', '0031946', '0032206', '0032541', '0034664'])
  for (const { id, s } of towers) for (const [, , radius, , cone] of s.turrets) assert.ok(radius > 0.7 && radius < 2 && cone > 0.2 && cone < radius * 2, id)
  // The upper storey of 2935 is set back 7.4 m behind its porch wall, with an own gable, and nothing stands higher before it.
  const upper = walls.find((w) => w.id === '0032206' && w.facing === 'E' && w.s.saddle?.[6] < -5)
  assert.ok(upper && lakeshoreRoofs['0032206'])
  // Round windows may stand on a bow: those of 2915 follow it out, the middle pair furthest.
  const bow = walls.filter((w) => w.id === '0019453' && w.facing === 'E').flatMap((w) => w.s.rounds ?? []).filter((r) => r[7] !== undefined)
  const places = [...new Set(bow.map((r) => r[0]))].sort((a, b) => a - b).map((at) => Math.max(...bow.filter((r) => r[0] === at).map((r) => r[7])))
  assert.equal(places.length, 6)
  for (let j = 0; j < 3; j++) assert.ok(Math.abs(places[j] - places[5 - j]) < 0.05 && (j === 0 || places[j] > places[j - 1]), places.join(' '))
  // Its porch stands back behind the steps, with a gable of its own 4 m and more behind the front.
  assert.ok(walls.some((w) => w.id === '0019453' && w.s.slopes?.length === 2 && w.s.slopes.every((v) => v[5] < -4)))
  // 401 Sloat Boulevard and 2800 Ocean Avenue are higher than the survey has them, two eaves on 20th Avenue more than a metre lower.
  const gain = (id) => lakeshoreHeights[id] - (found.get(id).top - found.get(id).base)
  for (const id of ['0053622', '0086236']) assert.ok(gain(id) > 0.7, id)
  for (const id of ['0024955', '0024971']) assert.ok(gain(id) < -1.2, id)
})

test('a round window stands where it is asked to, and otherwise just before the wall', async (t) => {
  const { rowFront } = await load(t)
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => server.close())
  const { Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const tips = [], skip = () => {}
  const b = { at: () => 0, box: skip, post: skip, solid: skip, quad: skip, rod: skip, triangle: (k, c, ...v) => { if (c === 77 || c === 78) tips.push([c, ...v.map((p) => p[2])]) } }
  const wall = new Wall({ at: () => 0 }, 0, 0, 8, 0), out = Math.sign(wall.pt(0, 0, 1)[2])
  rowFront(new Wall(b, 0, 0, 8, 0), 0, 6, true, { wall: 1, trim: 2, door: 1, garage: false, blank: 1, bare: true, solo: true, windows: [[1, 1], [1, 1]],
    rounds: [[2, 3, 1, 2, 0.5, 77], [5, 3, 1, 2, 0.5, 78, undefined, 0.6]] })
  const stand = (c) => [...new Set(tips.filter((v) => v[0] === c).flatMap((v) => v.slice(1).map((z) => (z * out).toFixed(3))))]
  assert.deepEqual([stand(77), stand(78)], [['0.035'], ['0.600']])
})

test('from Sloat Boulevard to Ocean Avenue the fronts between 22nd and 21st Avenues keep what the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const all = { ...avenue21NorthWest, ...avenue22North, ...oceanAvenue22 }
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map(([x, s, z], i) => {
    const p = found.get(id).p, starts = p.flatMap((v, j) => (v[0] === x && (z === undefined || v[1] === z) ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { id, i, s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }))
  // Every modelled wall is where it is listed, and its panes stay out of the ground.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  // Glass is a grey of blue or green on these fronts, none very light or dark.
  const pane = (c) => { const v = [c >> 16, c >> 8 & 255, c & 255]; return v[1] >= v[0] && v[2] > v[0] && v[0] > 60 && v[0] < 190 && v[2] - v[0] < 45 }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    for (const [from, to, foot, high, out, paint] of s.slabs ?? []) {
      if (!pane(paint) || to - from < 0.3 || high < 0.5 || out < 0 || out > 0.3 || paint === s.wall) continue
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      count++
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
    }
  }
  assert.ok(count > 50, count)
  // 2901 to 2989 stand side by side along 21st Avenue, and 2946, 2950 and 2960 along 22nd.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  const order = (row) => Object.keys(row).sort((a, b) => middle(a) - middle(b))
  assert.deepEqual(order(avenue21NorthWest), ['0027941', '0073668', '0030985', '0037354', '0037674', '0035985', '0064549',
    '0046879', '0052760', '0033014', '0044795', '0033026', '0040572', '0036970'])
  assert.deepEqual(order(avenue22North), ['0028596', '0027230', '0037775'])
  // Round towers under a cone of tiles stand at 2955 21st Avenue and 2946 22nd Avenue, and only the second has an arch in it.
  const towers = walls.filter((w) => w.s.turrets)
  assert.deepEqual(towers.map((w) => [w.id, w.s.turrets.length, !!w.s.turrets[0][6]]), [['0052760', 1, false], ['0028596', 1, true]])
  // Three houses have an upper storey set back behind a low front: 2901 and 2985 21st Avenue and 2900 Ocean Avenue. At
  // 2998 22nd Avenue it is the third one. Each has a roof of its own 2.9 m and more behind the street wall.
  const inward = (id, facing, n) => {
    const w = walls.filter((v) => v.id === id && v.facing === facing).sort((a, b) => b.length - a.length)[n ?? 0]
    const [dx, dz] = [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length]
    const p = found.get(id).p, c = p.reduce(([x, z], v) => [x + v[0] / p.length, z + v[1] / p.length], [0, 0])
    const off = (v) => (v[0] - w.a[0]) * -dz + (v[1] - w.a[1]) * dx
    return Math.min(...lakeshoreRoofs[id].map((v) => off(v) * Math.sign(off(c))))
  }
  for (const [id, facing, least] of [['0027941', 'E', 5], ['0040572', 'E', 3.9], ['0021997', 'S', 4.8], ['0020213', 'S', 2.9]])
    assert.ok(inward(id, facing) > least && inward(id, facing) < least + 0.8, id + ' ' + inward(id, facing).toFixed(2))
  // 2985 has one gable over its window and another over the storey behind.
  const gables = walls.find((w) => w.id === '0040572' && w.facing === 'E' && w.s.saddle)
  assert.ok(gables.s.saddle[6] < -4 && gables.s.slopes.length === 4)
  // Windows of those storeys are flat on their walls: nothing behind the street wall is drawn deeper than it is but solid pieces and flues.
  for (const { id, s } of walls) for (const [from, to, , high, out, paint, deep] of s.slabs ?? [])
    if (out < -0.5) assert.ok(deep !== undefined && (!pane(paint) || high < 0.5 || paint === s.wall || deep <= 0.06), id + ' ' + from + ' ' + to + ' ' + high)
  // The corner houses and 2901 are taller than the survey has them, and five houses on 21st Avenue at least 0.7 m lower.
  const gain = (id) => lakeshoreHeights[id] - (found.get(id).top - found.get(id).base)
  for (const id of ['0027941', '0021997', '0020213']) assert.ok(gain(id) > 0.9, id)
  for (const id of ['0073668', '0037354', '0040572', '0036970']) assert.ok(gain(id) < -0.7, id)
})

test('south of Ocean Avenue the fronts between 22nd and 21st Avenues keep what the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights, evenRoofs, CityRoofs } = await load(t)
  const found = lots(true)
  const all = { ...avenue21SouthWest, ...avenue22South }
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map(([x, s, z], i) => {
    const p = found.get(id).p, starts = p.flatMap((v, j) => (v[0] === x && (z === undefined || v[1] === z) ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { id, i, s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }))
  // Every modelled wall is where it is listed, and its panes stay out of the ground.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  // Glass is a grey of blue or green on these fronts, none very light or dark.
  const pane = (c) => { const v = [c >> 16, c >> 8 & 255, c & 255]; return v[1] >= v[0] && v[2] > v[0] && v[0] > 60 && v[0] < 190 && v[2] - v[0] < 45 }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    for (const [from, to, foot, high, out, paint] of s.slabs ?? []) {
      if (!pane(paint) || to - from < 0.3 || high < 0.5 || out < 0 || out > 0.3 || paint === s.wall) continue
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      count++
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
    }
  }
  assert.ok(count > 50, count)
  // 3001 to 3089 stand side by side along 21st Avenue.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  assert.deepEqual(Object.keys(avenue21SouthWest).sort((a, b) => middle(a) - middle(b)), ['0024551', '0025794', '0073212',
    '0025718', '0054320', '0040847', '0062153', '0039813', '0040838'])
  // Five of them have a taller part set back behind a low front: 3.9 m at 3073, 5 to 5.5 m at 3001 and 3035, 10.5 m at
  // 3025, and 0.9 m behind the tiles at 3045.
  const inward = (id) => {
    const w = walls.filter((v) => v.id === id && v.facing === 'E' && v.length > 5).sort((a, b) => b.a[0] - a.a[0])[0]
    const [dx, dz] = [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length]
    const p = found.get(id).p, c = p.reduce(([x, z], v) => [x + v[0] / p.length, z + v[1] / p.length], [0, 0])
    const off = (v) => (v[0] - w.a[0]) * -dz + (v[1] - w.a[1]) * dx
    return Math.min(...lakeshoreRoofs[id].map((v) => off(v) * Math.sign(off(c))))
  }
  for (const [id, least] of [['0039813', 3.9], ['0024551', 5.53], ['0054320', 5.1], ['0025718', 10.5], ['0040847', 0.9]])
    assert.ok(Math.abs(inward(id) - least) < 0.15, id + ' ' + inward(id).toFixed(2))
  // Solid pieces behind the street wall have a depth of their own, and the panes on them are flat. The narrow grey ones are
  // the flues of 3035 and 3045.
  for (const { id, s } of walls) for (const [from, to, , high, out, paint, deep] of s.slabs ?? [])
    if (out < -0.5) assert.ok(deep !== undefined && (!pane(paint) || high < 0.5 || to - from < 0.45 || paint === s.wall || deep <= 0.06), id + ' ' + from + ' ' + to + ' ' + high)
  // 3073 is the tallest, two storeys over the garage and a third behind them, and 3089 and 3045 the lowest.
  const heights = Object.keys(avenue21SouthWest).sort((a, b) => lakeshoreHeights[b] - lakeshoreHeights[a])
  assert.equal(heights[0], '0039813')
  const gain = (id) => lakeshoreHeights[id] - (found.get(id).top - found.get(id).base)
  assert.ok(gain('0039813') > 2 && gain('0025718') > 2)
  // The city's roof survey has one level for 3001 and 3045, 0.7 and 0.25 m under the parapets, and the height
  // read from the photographs stands instead. No other house loses its surveyed level by that rule.
  const raw = readFileSync('public/world/clannos.bin')
  const survey = new CityRoofs(new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4))
  const replaced = [...evenRoofs].filter((id) => {
    const lot = found.get(id)
    if (!lot || !lakeshoreHeights[id]) return false
    const line = lot.p.reduce((sum, v) => sum + ground(v), 0) / lot.p.length + lakeshoreHeights[id]
    const fit = survey.fit(lot, line, Math.max(...lot.p.map(ground)))
    if (!fit || fit.cap) return false
    assert.ok(line - fit.level > 0.2, id)
    return true
  })
  assert.deepEqual(replaced.sort(), ['0024551', '0040847'])
  assert.match(readFileSync('src/world.ts', 'utf8'), /level\?\.cap \? .* : lakeshoreHeights\[id\] && evenRoofs\.has\(id\)/)
})

test('between 26th and 22nd Avenues the corner houses keep what the photographs show', async (t) => {
  const { lakeshoreRows, lakeshoreRoofs, lakeshoreHeights } = await load(t)
  const found = lots(true)
  const all = { ...eucalyptusEnds, ...oceanEnds }
  const walls = Object.keys(all).flatMap((id) => lakeshoreRows[id].map(([x, s, z], i) => {
    const p = found.get(id).p, starts = p.flatMap((v, j) => (v[0] === x && (z === undefined || v[1] === z) ? [j] : []))
    assert.equal(starts.length, 1, id + ' ' + x)
    const a = p[starts[0]], b = p[(starts[0] + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
    return { id, i, s, a, b, length: Math.hypot(dx, dz), facing: Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 'N' : 'S') : dz > 0 ? 'W' : 'E' }
  }))
  // Every modelled wall is where it is listed, and its panes stay out of the ground.
  for (const [id, sides] of Object.entries(all))
    assert.equal(walls.filter((w) => w.id === id).map((w) => w.facing).join(''), sides, id)
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin')), relief = new Int16Array(bytes.buffer)
  const [ox, oz, wide, , res] = JSON.parse(readFileSync('public/world/index.json')).grid
  const ground = ([x, z]) => {
    const u = (x - ox) / res, v = (z - oz) / res, k = Math.floor(u) + Math.floor(v) * wide, f = u % 1, g = v % 1
    return ((relief[k] * (1 - f) + relief[k + 1] * f) * (1 - g) + (relief[k + wide] * (1 - f) + relief[k + wide + 1] * f) * g) / 100
  }
  const pane = (c) => { const v = [c >> 16, c >> 8 & 255, c & 255]; return v[1] >= v[0] && v[2] > v[0] && v[0] > 60 && v[0] < 190 && v[2] - v[0] < 45 }
  let count = 0
  for (const { id, i, s, a, b, length } of walls) {
    const p = found.get(id).p, line = p.reduce((sum, v) => sum + ground(v), 0) / p.length + lakeshoreHeights[id] - (s.drop ?? 0)
    for (const [from, to, foot, high, out, paint] of s.slabs ?? []) {
      if (!pane(paint) || to - from < 0.3 || high < 0.5 || out < 0 || out > 0.3 || paint === s.wall) continue
      const mid = Math.max(0, Math.min(1, (from + to) / 2 / length)), low = ground([a[0] + (b[0] - a[0]) * mid, a[1] + (b[1] - a[1]) * mid])
      count++
      assert.ok(line - foot > low - 0.05, id + ' ' + i + ' ' + from + ' ' + (line - foot - low).toFixed(2))
    }
  }
  assert.ok(count > 130, count)
  // The houses follow each other up the avenues from Eucalyptus Drive and down 23rd Avenue from Ocean Avenue.
  const middle = (id) => {
    const z = found.get(id).p.map((v) => v[1])
    return (Math.min(...z) + Math.max(...z)) / 2
  }
  for (const row of [['0029787', '0037925', '0034852'], ['0023239', '0032894', '0025942'], ['0058450', '0036639', '0037229'],
    ['0056537', '0056928', '0096842'], ['0029988', '0024763', '0032061', '0019610'], ['0036998', '0068532'], ['0054291', '0045300'],
    ['0025295', '0032305', '0033321'], ['0026297', '0020501'], ['0030189', '0113488']])
    assert.deepEqual([...row].sort((a, b) => middle(a) - middle(b)), row)
  // Behind a low front the taller part begins 6.9 m from 26th Avenue at 3010, 9.2 m from 25th at 3000, and 11.7 m from
  // 24th at 3005.
  const inward = (id, facing) => {
    const w = walls.filter((v) => v.id === id && v.facing === facing).sort((a, b) => b.length - a.length)[0]
    const [dx, dz] = [(w.b[0] - w.a[0]) / w.length, (w.b[1] - w.a[1]) / w.length]
    const p = found.get(id).p, c = p.reduce(([x, z], v) => [x + v[0] / p.length, z + v[1] / p.length], [0, 0])
    const off = (v) => (v[0] - w.a[0]) * -dz + (v[1] - w.a[1]) * dx
    return Math.min(...lakeshoreRoofs[id].map((v) => off(v) * Math.sign(off(c))))
  }
  for (const [id, facing, least] of [['0113488', 'W', 6.9], ['0039313', 'W', 9.2], ['0024620', 'E', 11.7]])
    assert.ok(Math.abs(inward(id, facing) - least) < 0.25, id + ' ' + inward(id, facing).toFixed(2))
  // The balconies over the garages of 3005 24th Avenue have rails, and its two garage doors stand side by side.
  const north = walls.find((w) => w.id === '0024620' && w.facing === 'N')
  assert.ok((north.s.slabs ?? []).length > 30)
  // The one-storey houses on Eucalyptus Drive and at 22nd Avenue are the lowest, and 3010 26th Avenue and 800 Eucalyptus
  // Drive among the tallest.
  const order = Object.keys(all).sort((a, b) => lakeshoreHeights[a] - lakeshoreHeights[b])
  for (const id of ['0029988', '0019610', '0032061', '0012168', '0022283']) assert.ok(order.indexOf(id) < 6, id)
  for (const id of ['0113488', '0096842', '0024620', '0034852', '0039313']) assert.ok(order.indexOf(id) > 30, id)
})

test('the flat roof of a corner house stops short of its low wing', async (t) => {
  const { lakeshoreRoofs, lakeshoreRows } = await load(t)
  const found = lots()
  // The room in front of 150 Middlefield is low too, and so are the parts beside the front doors of 129 and 111
  // Meadowbrook, where the roof leaves only a small deck open, and the stair passages of the next two blocks east.
  // Two houses on Inverness have a third storey set back behind a roof of their own.
  const passages = ['0083782', '0081341', '0078477', '0082736', '0069786', '0084696', '0062833', '0077150', '0078661',
    '0084228', '0086484', '0081680', '0086832', '0086140', '0082365',
    '0054370', '0060665', '0068904', '0067526', '0084989', '0087785', '0079015', '0063403',
    '0070731', '0067208', '0063099', '0069469', '0068584', '0061792', '0071712', '0061369', '0075535', '0094562',
    '0080412', '0087105', '0085166', '0086876', '0074016',
    '0062219', '0052785', '0043303', '0066171', '0064311', '0066930', '0065065', '0068473', '0063792', '0068220',
    '0069354', '0052392', '0075269',
    '0050935', '0048672', '0076496', '0064177', '0074657', '0073575', '0029133', '0046811', '0063688', '0046446',
    '0028333',
    '0096186', '0059768', '0051895', '0050621', '0065710', '0051157', '0072738', '0085091', '0079097', '0059250',
    '0054251', '0088406', '0075661', '0050767', '0058829', '0079716', '0097727',
    '0041997', '0028436', '0034725',
    '0042351', '0036270', '0020978', '0032820', '0034568',
    '0038850', '0032601', '0031452', '0031934', '0021757',
    '0031117', '0026046', '0049198', '0041991', '0031525', '0034394', '0038013', '0028788', '0027533', '0040404',
    '0033318', '0036138',
    '0052343', '0047797', '0050917', '0051150', '0045619', '0043228', '0019105', '0041833', '0027904', '0030584',
    '0030784',
    '0020284', '0042714', '0031600', '0033488', '0033602', '0019282', '0040823', '0048229', '0016038', '0021695',
    '0053622', '0019453', '0026505', '0024955', '0032206', '0031830', '0056964', '0086236', '0025139', '0047353',
    '0021523', '0027491', '0078203', '0043777', '0085046', '0027743',
    '0027941', '0073668', '0030985', '0037354', '0037674', '0035985', '0064549', '0046879', '0052760', '0033014',
    '0044795', '0033026', '0040572', '0036970', '0021997', '0020213', '0028596', '0027230',
    '0024551', '0073212', '0025718', '0054320', '0040847', '0062153', '0039813', '0040838', '0009657', '0023892',
    '0028559', '0060751', '0045300', '0054291', '0034852', '0025942', '0023239', '0037229', '0036639', '0024763',
    '0096842', '0056928', '0068532', '0113488', '0016903', '0039313', '0024620']
  assert.deepEqual(Object.keys(lakeshoreRoofs).sort(), [...Object.keys(sideFronts), ...Object.keys(schoolCorners),
    ...Object.keys(sylvanCorners), '0068207', ...Object.keys(meadowbrookCorners), '0072139', '0091273',
    ...Object.keys(forestCorners), '0044468', '0017626', '0039564',
    '0024098', '0030921', '0037331', '0043572', '0034210', '0044916', '0032502', ...passages].sort())
  const area = (p) => Math.abs(p.reduce((sum, v, i) => {
    const w = p[(i + 1) % p.length]
    return sum + v[0] * w[1] - w[0] * v[1]
  }, 0)) / 2
  const line = (a, b, v) => ((v[0] - a[0]) * (b[1] - a[1]) - (v[1] - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
  for (const [id, roof] of Object.entries(lakeshoreRoofs)) {
    const p = found.get(id)
    const share = area(roof) / area(p)
    // It never reaches past the walls of its own house.
    const within = (v) => p.reduce((on, a, i) => {
      const b = p[(i + 1) % p.length]
      return (a[1] > v[1]) !== (b[1] > v[1]) && v[0] < a[0] + (v[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) ? !on : on
    }, false)
    const gap = (v) => Math.min(...p.map((a, i) => {
      const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((v[0] - a[0]) * dx + (v[1] - a[1]) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(v[0] - a[0] - t * dx, v[1] - a[1] - t * dz)
    }))
    for (const v of roof) assert.ok(within(v) || gap(v) < 0.1, id + ' ' + v + ' is ' + gap(v).toFixed(2) + ' m outside')
    // At 101 Forest View and 11 Inverness only the porch stands back, and at Ocean and Inverness the way in.
    // North of Ocean Avenue nothing but the porches and a stair stand back on 21st Avenue.
    const small = meadowbrook[id] !== undefined || passages.includes(id) || id === '0041233' || id === '0017626' ||
      avenue21North[id] !== undefined || id === '0027743'
    // Between 22nd and 21st Avenues the roof leaves out no more than the slope of a row of tiles at most houses.
    const tiles = avenue21NorthWest[id] !== undefined || avenue22North[id] !== undefined || id === '0040838' || id === '0068532'
    // At 1235 and 1101 Sloat Boulevard, 96 Meadowbrook Drive, 395 Country Club Drive, 1 Huntington Drive, 96
    // Inverness Drive, 1045 Sloat Boulevard, 950 Eucalyptus Drive and 3445 Ocean Avenue two storeys stand over the garage alone.
    // At 2725 Ocean Avenue only the west wing stands higher than the rest, and at 3063, 3075 and 3095 19th Avenue the
    // storey set back behind the low front. At 2960 20th Avenue it is the rear half alone, and at 2992 all but the porch
    // over the side stair. At 401 Sloat Boulevard, 2800 and 2900 Ocean Avenue and 2901 21st Avenue it is a quarter of the
    // house, and the third storey of 2998 22nd Avenue two fifths. The third storey of 3073 21st Avenue is a quarter, and
    // the small block behind the front of 3035 and the one over 2945 Ocean Avenue are a sixth and a tenth. At 3301 Ocean
    // Avenue it is the block towards 25th Avenue, at 3000 25th and 3005 24th Avenue the half away from the corner, and at
    // 3095 23rd Avenue the half behind the low front.
    assert.ok(share > (['0054320', '0009657'].includes(id) ? 0.1 : ['0027904', '0053622', '0086236', '0027941', '0021997', '0039813'].includes(id) ? 0.25 : id === '0060493' || id === '0034852' ? 0.49 : id === '0028333' || id === '0029133' ? 0.47 : id === '0037331' || id === '0032502' || id === '0042351' || id === '0036270' || id === '0020213' || id === '0016903' ? 0.35 : id === '0043572' || id === '0041997' || id === '0019105' || id === '0030584' ? 0.3 : id === '0034210' || id === '0028436' || id === '0038850' || id === '0032601' || id === '0030784' || id === '0024955' || id === '0024620' || id === '0039313' ? 0.44 : id === '0033488' ? 0.43 : 0.5) && share < (id === '0062219' ? 0.985 : id === '0048229' ? 0.995 : tiles ? 0.99 : small ? 0.975 : 0.9), id + ' ' + share.toFixed(2))
    const turn = Math.sign(p.reduce((sum, v, i) => {
      const w = p[(i + 1) % p.length]
      return sum + v[0] * w[1] - w[0] * v[1]
    }, 0))
    const walls = lakeshoreRows[id].map(([x, spec]) => {
      const i = p.findIndex((v) => v[0] === x)
      return { a: p[i], b: p[(i + 1) % p.length], spec }
    })
    // The taller part begins at the wall that closes a low room.
    const join = walls.flatMap(({ a, b, spec }) => (plainSide(spec) ? [a, b] : []))
    for (const { a, b, spec } of walls) {
      const into = (v) => -turn * line(a, b, v)
      const along = (v) => ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / Math.hypot(b[0] - a[0], b[1] - a[1])
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      const from = spec.wing === 1 && !spec.solo ? length / 2 : 0, to = spec.wing === -1 && !spec.solo ? length / 2 : length
      if (!spec.wing && !spec.drop) continue
      // At 401 Sloat Boulevard and 2800 Ocean Avenue the small upper storey steps along the low rooms, and at 2930, 2940
      // and 2998 21st Avenue the lower of two gables stands in line with the taller one.
      // The third storey of 2998 22nd Avenue rises straight from its north wall, and the western half of 3001 21st
      // Avenue from the one along Ocean Avenue.
      if (['0053622', '0086236', '0027491', '0043777', '0027743', '0020213', '0024551'].includes(id)) continue
      // The roof leaves the whole deck at 3845 Ocean Avenue open, 2.57 m from its outer edge.
      if (spec.terrace) {
        if (spec.terrace[1] === 0) assert.ok(roof.every((v) => into(v) > 2.5), id + ' deck is open')
        continue
      }
      // Along a low eave it keeps back to the ridge: 3.4 m behind a hip and 2.2 to 2.7 m behind a wing. The garage
      // front at 400 Gellert stands 2 m behind its wing.
      // At 96 Inverness Drive the taller rooms stand 1.6 m behind the long low side, and at 3089 26th Avenue 2.4 m
      // behind the window bay by the door.
      // Between 21st and 20th Avenues the step is closed by a wall 2.2 to 4 m behind the low front, and at 2845 Ocean
      // Avenue and 3090 21st Avenue it lies under the tiles 1.7 m behind the eave. Between 20th and 19th Avenues it is
      // 3.1 to 5.7 m behind the low front. North of Ocean Avenue the step is hidden under the tiles at 2946, 2966 and
      // 2978 20th Avenue, 1.7 to 2.2 m behind, and lies 3.2 to 5.4 m behind at the others. West of 20th Avenue it is
      // 1.7 m behind the porch of 2934 21st Avenue and at least 2.9 m behind at the rest. Across 21st Avenue it is hidden
      // under the tiles again, 1.1 to 2.4 m behind the front. South of Ocean Avenue a strip of tiles or a parapet hides
      // it 0.6 to 0.9 m behind the front at four houses, and a gable 2.5 and 3 m behind at 2945 Ocean and 3016 22nd Avenue.
      // Between 26th and 22nd Avenues it is 0.75 m behind the parapet of 400 Eucalyptus Drive, 1.3 to 1.6 m behind the
      // tiles of 3085 24th, 3075 25th and 95 Melba Avenue, 2.6 m behind the
      // wall at 3076 23rd Avenue and 3.2 m behind the entry at 3000 25th.
      const near = { '0073212': 0.65, '0054320': 0.6, '0040847': 0.85, '0062153': 0.7, '0009657': 2.4, '0023892': 2.95,
        '0028559': 0.7, '0036639': 1.25, '0056928': 1.5, '0045300': 1.55, '0023239': 2.55, '0039313': 3.15 }[id]
      const least = near ?? (avenue21NorthWest[id] ? 1.05 : id === '0042351' ? 1.55 : id === '0021757' ? 2.3 : avenue20West[id] ? 2.15 : oceanAvenue21[id] || avenue20North[id] || avenue21North[id] ? 1.65
        : avenue20NorthWest[id] ? 2.9 : avenue20East[id] || avenue19West[id] ? 3.05 : spec.drop ? 3.35 : 1.95)
      // The two side walls of 1400 and 1300 Eucalyptus and of 3801 Ocean Avenue are 0.6 to 0.9 m out of line, and
      // the roof steps with them.
      const step = ['0024226', '0025039'].includes(id) && spec.flush === -1 ? 0.3 : -0.1
      const stop = id === '0021231' && spec.flush === 1 ? -0.3 : 0.1
      // The taller block's own corner stands on the wall, at the end of the eave, or behind it by half a metre at 3901
      // Ocean Avenue and 0.8 m at 96 Sylvan Drive.
      for (const v of roof) if (along(v) > from + step && along(v) < to + stop && into(v) < 6 &&
        !join.some((q) => q[0] === v[0] && q[1] === v[1]) &&
        !(into(v) < (id === '0024098' ? 0.85 : 0.6) && (along(v) < from + 0.08 || along(v) > to - 0.08)))
        assert.ok(into(v) > least, id + ' ' + v + ' ' + into(v).toFixed(2))
    }
  }
})

test('a stepped Sylvan front has its garage south of a gated tunnel', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  const stepped = Object.entries(lakeshoreRows).filter(([id, fronts]) => fronts.length === 2 && sylvan.includes(id))
  assert.equal(stepped.length, 13)
  for (const [id, fronts] of stepped) {
    const p = found.get(id)
    const z = (x) => p.find((v) => v[0] === x)[1]
    const garage = fronts.find(([, spec]) => spec.garage !== false)
    const tunnel = fronts.find(([, spec]) => spec.garage === false)
    assert.ok(garage && tunnel, id)
    assert.ok(garage[1].solo && tunnel[1].solo, id)
    assert.ok(tunnel[1].gate !== undefined && garage[1].gate === undefined, id)
    assert.ok(z(garage[0]) > z(tunnel[0]), id + ' garage is south of its tunnel')
    // The tunnel half stands forward of the garage half.
    assert.ok(tunnel[0] > garage[0], id)
    assert.equal(garage[1].wall, lakeshoreRows[id][0][1].wall)
    assert.ok(garage[1].windows[0][0] > tunnel[1].windows[0][0], id)
  }
})

test('a gate closes the tunnel and a blank half has no window', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const draw = (spec, len) => {
    const faces = [], boxes = []
    const batch = { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }
    const wall = {
      b: batch,
      len,
      pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }
    rowFront(wall, 0, 5.8, true, spec)
    return { faces, boxes }
  }
  // Olive house: garage under the left half, gate under the right.
  const olive = lakeshoreRows['0078786'][0][1]
  const a = draw(olive, 7.6)
  const bars = a.faces.filter((f) => f.colour === olive.gate && f.w === 0.03)
  assert.equal(bars.length, 8)
  for (const bar of bars) assert.ok(bar.u > 3.8 && bar.y === 0 && bar.h > 2)
  assert.equal(a.faces.filter((f) => f.colour === olive.door && f.w === 2.9).length, 1)
  assert.ok(a.faces.find((f) => f.colour === olive.door && f.w === 2.9).u < 3.8)
  // Tan house with the green roof: one window, over the garage.
  const tan = lakeshoreRows['0087322'][0][1]
  const glass = draw(tan, 6.7).faces.filter((f) => f.colour === 0x5d6872)
  assert.equal(glass.length, 1)
  assert.ok(glass[0].u > 3.35)
  const both = draw({ ...tan, blank: undefined }, 6.7).faces.filter((f) => f.colour === 0x5d6872)
  assert.equal(both.length, 2)
  // A tunnel half draws no garage door.
  const [, tunnel] = lakeshoreRows['0063593'].find(([, spec]) => spec.garage === false)
  const t3 = draw(tunnel, 3)
  assert.equal(t3.faces.filter((f) => f.w === 2.9).length, 0)
  assert.equal(t3.faces.filter((f) => f.colour === tunnel.gate && f.w === 0.03).length, 8)
})

test('the school crossings at Middlefield, Riverton and Springfield are yellow on every tile that draws them', async (t) => {
  const { StreetDetail, paintCrossings } = await import('../src/streetDetail.ts')
  const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
  const streets = new StreetDetail(read('street-detail'), {})
  const drawn = (mark) => {
    const bars = []
    paintCrossings({
      save() {}, restore() {}, translate() {}, rotate() {},
      fillRect(x, y, w, h) { bars.push({ colour: this.fillStyle, x, y, w, h }) },
    }, { paint: [mark] })
    return bars
  }
  const found = new Map()
  for (const key of ['-32_22', '-32_23', '-31_22', '-31_23', '-32_21', '-33_21', '-30_22', '-29_22', '-28_22', '-28_23']) for (const mark of streets.tile(key, read(key).r).details?.paint ?? []) {
    const x = (mark[0] + mark[2]) / 2, z = (mark[1] + mark[3]) / 2, length = Math.hypot(mark[2] - mark[0], mark[3] - mark[1])
    const bars = drawn(mark), yellow = bars.every((b) => b.colour === '#eabb56')
    const site = Math.hypot(x + 7767.6, z - 5632.6) < 12 ? 'eucalyptus'
      : Math.hypot(x + 7830.3, z - 5473.6) < 13 ? 'riverton ocean'
      : Math.hypot(x + 7753.2, z - 5481.6) < 13 ? 'middlefield ocean'
      : Math.hypot(x + 7694.7, z - 5632.3) < 9 ? 'sylvan'
      : Math.hypot(x + 7614, z - 5641) < 11 ? 'meadowbrook'
      : Math.hypot(x + 7537, z - 5643.5) < 12 ? 'forest view'
      : Math.hypot(x + 7521.5, z - 5505) < 13 ? 'forest view ocean'
      : Math.hypot(x + 7458, z - 5649) < 12 ? 'inverness'
      : Math.hypot(x + 7384, z - 5658) < 15 ? '26th'
      : Math.hypot(x + 6933.3, z - 5567) < 14 ? '21st ocean'
      : Math.hypot(x + 7016.4, z - 5557.8) < 14 ? '22nd ocean'
      : Math.hypot(x + 6985.5, z - 5728) < 12 ? '22nd'
      : Math.hypot(x + 7151.6, z - 5698.6) < 11 ? '23rd'
      : Math.hypot(x + 6871.6, z - 5750.7) < 15 ? '20th'
      : Math.hypot(x + 6779.5, z - 5767.3) < 17 ? '19th'
      : [['riverton', -7843.8, 5617.8], ['springfield', -7919.5, 5589.4], ['middlefield', -7818.2, 5754.1],
        ['merced', -7820.9, 5769.2], ['gellert', -7826, 5740], ['21st', -6949.9, 5728.4], ['24th', -7225.5, 5678.9],
        ['melba', -7072.1, 5707.2]].find(([, a, b]) => Math.hypot(x - a, z - b) < 1)?.[0]
    // The crossings of Ocean Avenue at Everglade, Springfield and 25th and 23rd Avenues, white in the panoramas of
    // 2024, and those at 19th Avenue, white in 2023 and 2026, keep their white paint.
    if (!site) {
      const white = [[-7984, 5458], [-8050.6, 5451.5], [-6765, 5614], [-7290, 5530], [-7138, 5546]]
      if (white.some(([a, b]) => Math.hypot(x - a, z - b) < 15)) assert.ok(!yellow, x + ' ' + z)
      continue
    }
    found.set(site, (found.get(site) ?? new Set()).add(Math.round(x) + ',' + Math.round(z)))
    assert.ok(yellow && bars.every((b) => b.x >= 0 && b.x + b.w <= length + 0.01), site)
    if (site === 'gellert') assert.ok(bars.length === 2 && bars.every((b) => b.w > 8 && b.h === 0.2))
    else assert.ok(bars.length === Math.round(length / 1.2) && bars.every((b) => b.w === 0.6 && b.h === 3), site)
  }
  assert.deepEqual([...found].map(([site, set]) => [site, set.size]).sort(), [
    ['19th', 4], ['20th', 4], ['21st ocean', 4], ['21st', 1], ['22nd ocean', 4], ['22nd', 3], ['23rd', 3], ['24th', 1], ['26th', 3], ['eucalyptus', 4], ['forest view ocean', 4], ['forest view', 3], ['gellert', 1], ['inverness', 3], ['meadowbrook', 3], ['melba', 1], ['merced', 1], ['middlefield ocean', 4], ['middlefield', 1],
    ['riverton ocean', 4], ['riverton', 1], ['springfield', 1], ['sylvan', 2],
  ])
})
