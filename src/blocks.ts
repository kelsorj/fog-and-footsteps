import openReviews from '../docs/block-reviews.json'
import signoffs from '../docs/block-signoffs.json'
import { loadIndex } from './auditIndex'
import {
  curbStatus,
  attachSites,
  type Sites,
  auditBlocks,
  signedOff,
  reviewQueue,
  labels,
  type AuditBlock,
  type Geography,
  type Streets,
} from './blockAudit'
import { verifiedStreet, differences, inspected, obstructed } from './visualAudit'

const reviews: Record<string, { name: string; checked: string; open: string; evidence: string; place?: string }> =
  openReviews
const changes = [
  {
    code: '060750108002008',
    image: 'goldencitysupply',
    title: 'Golden City Building Supply',
    note: 'Two arches and a small arcade frame the loading opening, shop door and sign.',
    id: '0010780',
    shot: '573440133655871',
  },
  {
    code: '060750108002008',
    image: 'pacificportal',
    title: 'Arch and steps',
    note: 'A broad arch opens onto the stair below twin projecting windows.',
    id: '0088512',
    shot: '1497205690656102',
  },
  {
    code: '060750108002008',
    image: 'pacificstrips',
    title: 'Window bands',
    note: 'Two long bands of glazing sit above a garage with a door on each side.',
    id: '0039894',
    shot: '521627995599234',
  },
  {
    code: '060750108002008',
    image: 'pacificlow',
    title: 'Low garage',
    note: 'A gate beside a one-story garage replaces a full-height wall at the curb.',
    id: '0162321',
    shot: '112312238259331',
  },
  {
    code: '060750108002008',
    image: 'pacificochre',
    title: 'Ochre bays',
    note: 'A short stair rises between the garage and barred windows.',
    id: '0019361',
    shot: '129790749888650',
  },
  {
    code: '060750611021000',
    image: 'jacksontrading',
    title: '734 Jackson',
    note: 'Tung Shing and Wong Lee Bakery have separate openings under the balcony beside Jason Court.',
    id: '0009725',
    shot: '5563658257014479',
  },
  {
    code: '060750611021000',
    image: 'jackson754',
    title: '754 Jackson',
    note: 'Curved green marquee over display windows and two entrances. The pavement at Duncombe remains under review.',
    id: '0011602',
    shot: '691009919047963',
  },
  {
    code: '060750611021000',
    image: 'stocktonphoto',
    title: 'Photo Focus',
    note: 'A recessed entrance between shop windows replaces matching doors. A separate narrow entrance remains on the left.',
    id: '0012593',
    shot: '31322896144023588',
  },
  {
    code: '060750611021000',
    image: 'jacksonmovie',
    title: 'Filmstrip sign',
    note: 'A narrow central door separates the purple salon sign and blue filmstrip.',
    id: '0027171',
    shot: '967343547571186',
  },
  {
    code: '060750251002004',
    image: 'peraltapowder',
    title: 'Glazed garage',
    note: 'Two pairs of windows over a glazed garage and a sheltered entrance between planters.',
    id: '0149688',
    shot: '215168110028488',
  },
  {
    code: '060750251002004',
    image: 'peraltashutter',
    title: 'Shuttered gable',
    note: 'The timber entrance and fanlights are clearer in the adjoining street photograph.',
    id: '0132495',
    shot: '1127122161116277',
  },
  {
    code: '060750251002004',
    image: 'peraltalantern',
    title: 'Paired lights',
    note: 'Light blue walls and paired lights frame the garage. A second view shows the door behind the tree.',
    id: '0150149',
    shot: '158661966172252',
  },
  {
    code: '060750108003002',
    image: 'pacificstripe',
    title: 'Striped garage',
    note: 'Two horizontal window bands sit above the glazed entrance. The side door is inside the garage recess.',
    id: '0111624',
    shot: '131943872443164',
  },
  {
    code: '060750108003002',
    image: 'phoenixgreen',
    title: 'Phoenix gate',
    note: 'A high green gate and narrow side lights replace plain windows beside the terrace.',
    id: '0083884',
    shot: '970684593769099',
  },
  {
    code: '060750108003002',
    image: 'phoenixcourt',
    title: 'Phoenix Terrace',
    note: 'Three steps rise between the yellow corner and the pale garage. Restored trees suppressed by the former building edges.',
    id: '0092675',
    shot: '189184263596445',
  },
  {
    code: '060750108003002',
    image: 'pacificgray',
    title: 'Gray-green entrance',
    note: 'A raised stair leads to the recessed entrance beside a garage and narrow service door.',
    id: '0120396',
    shot: '189184263596445',
  },
  {
    code: '060750108003002',
    image: 'pacificarched',
    title: 'Arched stair',
    note: 'Three upper windows project over the brick garage and arched entrance.',
    id: '0119404',
    shot: '6429336957092909',
  },
  {
    code: '060750113001000',
    image: 'trentonproduce',
    title: 'Trenton produce stand',
    note: 'The red awning now spans the counter. The truck masks part of the ground floor.',
    id: '0036343',
    shot: '1334973488190033',
  },
  {
    code: '060750113001000',
    image: 'bedford818',
    title: '818 Jackson',
    note: 'The broad opening beside Bedford contains steps, handrails and a deep entrance.',
    id: '0034982',
    shot: '811466771564358',
  },
  {
    code: '060750113001000',
    image: 'stocktoncorner',
    title: 'Stockton corner market',
    note: 'A stepped entrance and produce display replace residential windows under the paired arches.',
    id: '0044280',
    shot: '31322896144023588',
  },
  {
    code: '060750113001000',
    image: 'stocktontian',
    title: '1117 Stockton',
    note: 'The teal sign extends over three recesses and produce counters below the fire escape.',
    id: '0011434',
    shot: '3972166186446894',
  },
  {
    code: '060750113001000',
    image: 'stocktonwing',
    title: '1125 Stockton',
    note: 'The shop now has a counter, red awning, projecting sign and balcony.',
    id: '0027432',
    shot: '1290199696231943',
  },
  {
    code: '060750113001000',
    image: 'stocktonfish',
    title: 'Stockton seafood counter',
    note: 'The open loading area and sign replace the white wall. The inner openings remain unclear.',
    id: '0009296',
    shot: '1126223022939533',
  },
  {
    code: '060750251002007',
    image: 'peraltalavender',
    title: 'Lavender siding',
    note: 'Two recessed garages and the brown door sit below four pairs of dark-framed windows.',
    id: '0136408',
    shot: '1325018251709172',
  },
  {
    code: '060750251002007',
    image: 'peraltaolive',
    title: 'Olive siding',
    note: 'Three metal canopies mark the glazed garage and two dark entrances.',
    id: '0116222',
    shot: '289758413883670',
  },
  {
    code: '060750251002007',
    image: 'peraltavent',
    title: 'Vented gable',
    note: 'The small gable rises over paired windows. The right grille still hides the inner door.',
    id: '0141709',
    shot: '1739202626506125',
  },
  {
    code: '060750251002007',
    image: 'peraltayard',
    title: 'Blue courtyard',
    note: 'The setback and fence separate the front yard from the pavement. Glazing is approximate.',
    id: '0099851',
    shot: '1479460149292123',
  },
  {
    code: '060750108003000',
    image: 'pacificyellow',
    title: 'Pacific crosswalks',
    note: 'The four marked crossings at Mason are yellow. The nearby Jackson stripes remain white.',
    id: '0033945',
    shot: '1043108099764651',
  },
  {
    code: '060750353003005',
    image: 'vicenteyellow',
    title: '40th and Vicente',
    note: 'Yellow stripe bands now mark the four approaches. The clubhouse across the road still needs work.',
    id: '0017347',
    shot: '1901752933928629',
  },
  {
    code: '060750113001001',
    image: 'powellgreen',
    title: 'Green awning',
    note: 'The low frontage has blue trim above a deep green awning. The door glass stops below it.',
    id: '0109266',
    shot: '3694186980889547',
  },
  {
    code: '060750113001001',
    image: 'powellbaby',
    title: 'Yellow store sign',
    note: 'The storefront sits between two gated openings. A central fire escape crosses the upper windows.',
    id: '0026509',
    shot: '1063209409130070',
  },
  {
    code: '060750113001001',
    image: 'jackson890',
    title: '890 Jackson',
    note: 'Recessed glazing and a brick base mark the office entrance. The service door opens onto Powell.',
    id: '0025228',
    shot: '2572175236463442',
  },
  {
    code: '060750113001001',
    image: 'adelegate',
    title: 'Adele Court gate',
    note: 'Green trim and a pale fire escape stand above an arched entry between the shops.',
    id: '0014565',
    shot: '3972819936343244',
  },
  {
    code: '060750113001001',
    image: 'trentonmarket',
    title: 'Market at Trenton',
    note: 'Two projecting signs and the canopy replace a plain ground floor. Removed two misplaced trees.',
    id: '0013978',
    shot: '1959310691502847',
  },
  {
    code: '060750108002000',
    image: 'pacifichimmeltimber',
    title: 'Himmelmann timber bays',
    note: 'Two basement grilles sit beside a recessed garage and stair under the timber bays.',
    id: '0045808',
    shot: '601293737547331',
  },
  {
    code: '060750108002000',
    image: 'pacificflat',
    title: 'Central stair',
    note: 'A stair leads into the pale front between glazed ground panels.',
    id: '0015718',
    shot: '403181988600830',
  },
  {
    code: '060750108002000',
    image: 'pacificbar',
    title: 'Red grilles',
    note: 'Red bars protect the ground openings under trimmed windows and projecting bays.',
    id: '0076156',
    shot: '882143409477850',
  },
  {
    code: '060750108002000',
    image: 'pacificglass',
    title: 'Raised glass building',
    note: 'The main roof now sits 11.4 m higher. The dark entrance still needs a clearer view.',
    id: '0021155',
    shot: '361248888983571',
  },
  {
    code: '060750108002000',
    image: 'pacificcornerglass',
    title: 'Shop at Mason',
    note: 'A rounded corner and glazed shop with a red base face the intersection. The shop was boarded in earlier views.',
    id: '0020841',
    shot: '1825044681189075',
  },
  {
    code: '060750251002008',
    image: 'peraltaoctagon',
    title: 'Octagonal panels',
    note: 'Two offset garage surrounds follow the hill under a single projecting frame.',
    id: '0110244',
    shot: '1357481681865807',
  },
  {
    code: '060750251002008',
    image: 'peraltarosepier',
    title: 'Rose entrance',
    note: 'A narrow window overlooks the planters beside the garage. The stair sits behind a grille on the left.',
    id: '0142940',
    shot: '1325018251709172',
  },
  {
    code: '060750251002008',
    image: 'peraltataupe',
    title: 'Recessed garage',
    note: 'The upper room projects over the entrance and dark garage between two planters.',
    id: '0149993',
    shot: '816221076914419',
  },
  {
    code: '060750251002008',
    image: 'peraltapane',
    title: 'Blue panels',
    note: 'An exposed paneled entrance and translucent garage share dark frames. A short driveway connects to the sidewalk.',
    id: '0148099',
    shot: '1739202626506125',
  },
  {
    code: '060750251002007',
    image: 'peraltacoral',
    title: 'Projecting coral room',
    note: 'The left room projects over two red garage frames. A screen at the stairs hides the entry.',
    id: '0107577',
    shot: '1494893804665082',
  },
  {
    code: '060750251002007',
    image: 'peraltaarch',
    title: 'Clipped arch',
    note: 'An ornamental grille sits in front of a red door under the clipped arch.',
    id: '0138876',
    shot: '594235722754904',
  },
  {
    code: '060750251002007',
    image: 'peraltanavy',
    title: 'Navy siding',
    note: 'A recessed yellow entrance and white rail flank the planter beside the garage.',
    id: '0136515',
    shot: '1028117181646952',
  },
  {
    code: '060750251002007',
    image: 'peraltatwin',
    title: 'Staggered green bays',
    note: 'The two upper rooms have divided windows, chocolate and green siding and shutters.',
    id: '0143359',
    shot: '1343920792997682',
  },
  {
    code: '060750251002007',
    image: 'peraltablue',
    title: 'Blue corner',
    note: 'The blue corner house sits above the last downhill garage. A narrow entry returns beside the side street.',
    id: '0145064',
    shot: '766150481985991',
  },
  {
    code: '060750108003000',
    image: 'pacificblue',
    title: 'Auburn corner shop',
    note: 'A dark blue awning projects over the corner entrance. The lettering is unclear.',
    id: '0155722',
    shot: '629458381352846',
  },
  {
    code: '060750108003000',
    image: 'pacificred',
    title: 'Pacific red garage',
    note: 'The red garage with inset panels moves back from the curb to make space for the sidewalk.',
    id: '0080117',
    shot: '2471136673073320',
  },
  {
    code: '060750108003000',
    image: 'pacificcream',
    title: 'Pacific cream bays',
    note: 'The divided windows project over the recessed garage. The entrance sits to its left.',
    id: '0074128',
    shot: '457114779694706',
  },
  {
    code: '060750108003000',
    image: 'pacificshop',
    title: 'Two bays over the shop',
    note: 'Dark bands of windows rise above a light sign and a centered doorway.',
    id: '0083824',
    shot: '130903829788270',
  },
  {
    code: '060750108003000',
    image: 'pacificmasonarch',
    title: 'Mason arch',
    note: 'Steps lead up to the tall arch on the right. A separate entrance faces the lower sidewalk.',
    id: '0068847',
    shot: '1332531994896554',
  },
  {
    code: '060750113001003',
    image: 'masonochre',
    title: 'Mason corner',
    note: 'The wide ochre panels and recessed entrance sit beside the curve of the cable car tracks.',
    id: '0006179',
    shot: '30452651201048139',
  },
  {
    code: '060750113001003',
    image: 'jacksonmustard',
    title: 'Raised bays',
    note: 'The yellow bays overhang a recessed entrance and a small garage. The door next door sits up a broad staircase.',
    id: '0059678',
    shot: '1827877331487744',
  },
  {
    code: '060750113001003',
    image: 'jacksonmint',
    title: 'Glazed garage',
    note: 'A mint frame spans the garage under twin bays alongside a dark arched entrance.',
    id: '0086681',
    shot: '1438951647382738',
  },
  {
    code: '060750113001003',
    image: 'jacksonredgate',
    title: 'Red double gate',
    note: 'Woh Hei Yuen Playground at 922 Jackson has a low clubhouse with red gates under the curved canopy.',
    id: '0038673',
    shot: '1254713946459414',
  },
  {
    code: '060750113001003',
    image: 'jacksonpowell',
    title: 'Jackson at Powell',
    note: 'Three tiers of ochre bays stand over the dark red street level, with the return facing Powell.',
    id: '0023240',
    shot: '1690777695012204',
  },
  {
    code: '060750112002000',
    image: 'dawsoncorner',
    title: 'Dawson at Mason',
    note: 'The curb now turns beside the stairs and leaves a sidewalk on the slope.',
    walk: './#walk--146_-169',
    shot: '1505595359949265',
  },
  {
    code: '060750112001002',
    image: 'shephardsouth',
    title: 'Shephard at Mason',
    note: 'The new curb rounds the entrance and follows the narrow lane past the garages.',
    walk: './#walk--151_-246',
    shot: '1884239095301417',
  },
  {
    code: '060750112001002',
    image: 'shephardnorth',
    title: 'Sidewalk outside the bay',
    note: 'The sidewalk now continues along the entrance behind the first corner.',
    walk: './#walk--150_-254',
    shot: '186930913885285',
  },
  {
    code: '060750251002011',
    image: 'peraltasix',
    title: 'Six window pairs',
    note: 'Six pairs of white window frames sit over a recessed entrance and wide garage.',
    id: '0147704',
    shot: '594235722754904',
  },
  {
    code: '060750251002011',
    image: 'peraltaslate',
    title: 'Stepped slate front',
    note: 'Two upper windows in contrasting surrounds project over a dark garage and gated entry.',
    id: '0135320',
    shot: '1291711311502332',
  },
  {
    code: '060750251002011',
    image: 'peraltapistachio',
    title: 'Pale green siding',
    note: 'Six small lights line the eave above a ribbed front and a white garage. The door behind the grille remains unclear.',
    id: '0135516',
    shot: '755509466406809',
  },
  {
    code: '060750251002011',
    image: 'peraltaplanter',
    title: 'Ribbon windows',
    note: 'Twin bands of glass face the hill above the broad garage and white entry planter.',
    id: '0139936',
    shot: '803883604822894',
  },
  {
    code: '060750251002011',
    image: 'peraltaochre',
    title: 'Ochre corner',
    note: 'The entrance sits under the overhang at the corner. Narrow white posts frame the garage.',
    id: '0142609',
    shot: '766150481985991',
  },
  {
    code: '060750108002000',
    image: 'himmelwalls',
    title: 'East side of Himmelmann',
    note: 'The projecting wall above the narrow strip of pavement no longer blocks the walker.',
    walk: './#walk--245_-504',
    shot: '114815157980008',
  },
  {
    code: '060750108002000',
    image: 'salmonwalls',
    title: 'East side of Salmon',
    note: 'The wall moves back from the curb, leaving the walkway open at the corner.',
    walk: './#walk--225_-505',
    shot: '658319009369905',
  },
  {
    code: '060750108003000',
    image: 'auburnwalls',
    title: 'Auburn sidewalk',
    note: 'Wall returns now follow the measured setback. The opposite building also has a corrected street front.',
    walk: './#walk--220_-411',
    shot: '1421779159055472',
  },
  {
    code: '060750132002006',
    image: 'bakerglass',
    title: 'Baker corner windows',
    note: 'Three bands of dark windows overlook two garages and the separate public steps.',
    id: '0024516',
    shot: '815728319707459',
  },
  {
    code: '060750132002006',
    image: 'bakerpoint',
    title: 'Pointed window',
    note: 'A sheltered stair climbs past a pointed window and a single pale garage door.',
    id: '0050928',
    shot: '1186462075191060',
  },
  {
    code: '060750132002006',
    image: 'bakerproject',
    title: 'Brown gable',
    note: 'The projecting gable now has timber trim and two small arches.',
    id: '0056472',
    shot: '333512308479240',
  },
  {
    code: '060750132002006',
    image: 'bakerrail',
    title: 'Balcony rails',
    note: 'A dark railing wraps the cream house above its paneled garage.',
    id: '0070797',
    shot: '333512308479240',
  },
  {
    code: '060750132002006',
    image: 'bakeryellow',
    title: 'Terrace steps',
    note: 'A yellow stair wall rises beside the twin garage arches. The upper garden entrance is hidden.',
    id: '0119374',
    shot: '195136613075775',
  },
  {
    code: '060750108003001',
    image: 'jacksonolive',
    title: 'Olive bays on Jackson',
    note: 'The olive front has a projecting bay and a dark arched garage. Red steps lead into the ornate house next door.',
    id: '0058134',
    shot: '1305856941144616',
  },
  {
    code: '060750108003001',
    image: 'jacksonauburn',
    title: 'Auburn gable',
    note: 'A covered entrance and a projecting bay face Jackson. The return wall follows Auburn.',
    id: '0062419',
    shot: '595756596704276',
  },
  {
    code: '060750108003001',
    image: 'taylorentry',
    title: 'Taylor storefront',
    note: 'Dark trim surrounds the shop and an adjoining stair entrance.',
    id: '0027084',
    shot: '150196087248581',
  },
  {
    code: '060750108003001',
    image: 'pacificgates',
    title: 'Paired entrances',
    note: 'Tall gates separate the covered stairs from neighboring garages.',
    id: '0098011',
    shot: '981075189534191',
  },
  {
    code: '060750108003001',
    image: 'pacificauburn',
    title: 'Pacific corner',
    note: 'The bay projects above a garage and a tall gate. The ground floor leaves the sidewalk clear.',
    id: '0029869',
    shot: '658319009369905',
  },
  {
    code: '060750251003009',
    image: 'bradgable',
    title: 'Gabled porch',
    note: 'Two doors share the raised porch. The outer steps lead up past the garage.',
    id: '0078388',
    shot: '1487480212050321',
  },
  {
    code: '060750251003009',
    image: 'powhattancorner',
    title: 'Lavender corner',
    note: 'The front faces Bradford and the side faces Powhattan. A white diamond separates the windows.',
    id: '0122171',
    shot: '340459135225619',
  },
  {
    code: '060750251003009',
    image: 'bradsand',
    title: 'Casement window',
    note: 'A projecting casement sits above the recessed door beside a glazed garage.',
    id: '0129309',
    shot: '3724080921153134',
  },
  {
    code: '060750251003009',
    image: 'bradgrille',
    title: 'Slate blue front',
    note: 'White grilles line the upper windows above the recessed garage.',
    id: '0157091',
    shot: '1404883337047883',
  },
  {
    code: '060750108002000',
    image: 'himmelmannlane',
    title: 'Himmelmann Place',
    note: 'The 2.29 m road has a raised edge. The east buildings still crowd the walkway.',
    walk: './#walk--245_-504',
    shot: '114815157980008',
  },
  {
    code: '060750108002000',
    image: 'salmonlane',
    title: 'Salmon Street',
    note: 'The curbs follow a 3.20 m lane. The buildings still need adjustment.',
    walk: './#walk--225_-505',
    shot: '658319009369905',
  },
  {
    code: '060750108003000',
    image: 'auburnlane',
    title: 'Auburn at Jackson',
    note: 'Both sidewalks flank a single 3.66 m lane. The west sidewalk is walkable. The east wall needs a separate check.',
    walk: './#walk--218_-411',
    shot: '1083978693697512',
  },
  {
    code: '060750108003000',
    image: 'auburnpacific',
    title: 'Auburn at Pacific',
    note: 'The short curb returns leave space between Auburn and the separate Salmon opening.',
    walk: './#walk--217_-505',
    shot: '540768557510179',
  },
  {
    code: '060750108003000',
    image: 'auburnjackson',
    title: 'Jackson corner',
    note: 'The sidewalk turns the corner into Auburn. The false yellow centre line is gone.',
    walk: './#walk--223_-398',
    shot: '595756596704276',
  },
  {
    code: '060750108003005',
    image: 'barnmason',
    title: 'Museum entrance',
    note: 'A shallow canopy covers the museum doors. Large arched windows face Mason above the brick belt.',
    id: '0000502',
    shot: '744823478488978',
  },
  {
    code: '060750108003005',
    image: 'barnservice',
    title: 'Barn service bay',
    note: 'The tall service opening has a brick arch and gridded industrial windows. The interior is approximate.',
    id: '0000502',
    shot: '2947488325434210',
  },
  {
    code: '060750108003005',
    image: 'taylorturn',
    title: 'Corner pediment',
    note: 'Steps lead to the Taylor entrance below the projecting white bays. The lower door on Washington has its own approach.',
    id: '0011810',
    shot: '268740158006206',
  },
  {
    code: '060750108003005',
    image: 'taylorfanframe',
    title: 'Fan grille',
    note: 'Steps climb to the ochre entry behind a fan-shaped iron frame.',
    id: '0013612',
    shot: '262890162044207',
  },
  {
    code: '060750108003005',
    image: 'taylorcourt',
    title: 'Courtyard arch',
    note: 'The orange wing has three levels of windows and a tall gated opening.',
    id: '0005512',
    shot: '970669967050195',
  },
  {
    code: '060750108003005',
    image: 'jacksoncourt',
    title: 'Jackson wing',
    note: 'Upper windows turn the corner beside the arched entrance. The garage faces Jackson.',
    id: '0004114',
    shot: '1338341427739770',
  },
  {
    code: '060750251003009',
    image: 'bradgrid',
    title: 'Green garage',
    note: 'A projecting green upper floor and a gridded garage now step above the cedar house.',
    id: '0097586',
    shot: '346915664364891',
  },
  {
    code: '060750251003009',
    image: 'bradcreamred',
    title: 'Red uprights',
    note: 'Four vertical red uprights divide the cream boards. The garage uses the closed appearance seen in 2016.',
    id: '0098168',
    shot: '346915664364891',
  },
  {
    code: '060750251003009',
    image: 'bradeight',
    title: 'Diamond lights',
    note: 'Eight diamond lights cross the white garage below the gray siding.',
    id: '0099436',
    shot: '663024745919129',
  },
  {
    code: '060750132002019',
    image: 'bakerhigh',
    title: 'Broadway landing',
    note: 'The sloped upper walk reaches Broadway. Retaining wall and street furniture still need work.',
    walk: './#walk--3094_-604',
    shot: '368074391372045',
  },
  {
    code: '060750132002006',
    image: 'bakertwin',
    title: 'Two Baker stairways',
    note: 'A short parking area gives way to a narrow entrance between two flights. Two yellow signs face Vallejo.',
    walk: './#walk--3084_-710',
    shot: '1213043692612506',
  },
  {
    code: '060750132002006',
    image: 'bakereast',
    title: 'Garage landing',
    note: 'The east stair crosses a driveway after 52 steps and continues another 150 steps beyond it.',
    walk: './#walk--3083_-710',
    shot: '815728319707459',
  },
  {
    code: '060750132002005',
    image: 'bakerwest',
    title: 'Baker at Vallejo',
    note: 'Straight public steps rise beside the curved private stair. A streetlamp and red box mark the foot.',
    walk: './#walk--3091_-709',
    shot: '608449906788094',
  },
  {
    code: '060750108003005',
    image: 'masonbluebays',
    title: 'Scalloped parapets',
    note: 'A blue facade with two arches and a single garage replaces the flat lower wall.',
    id: '0104792',
    shot: '1636623243685539',
  },
  {
    code: '060750108003005',
    image: 'masoncrossstair',
    title: 'Turquoise garage',
    note: 'The stair rises across the white frontage to a porch above the service entrance.',
    id: '0105274',
    shot: '1529766570859394',
  },
  {
    code: '060750108003005',
    image: 'masontanbay',
    title: 'Mail panel',
    note: 'The tan frontage has a low barred opening, an inset panel and a recessed gate.',
    id: '0081047',
    shot: '3625632644411996',
  },
  {
    code: '060750251003009',
    image: 'bradboard',
    title: 'Weathered boards',
    note: 'Vertical boards now stand over a dark gridded garage with an entry at the side.',
    id: '0097653',
    shot: '879751927004775',
  },
  {
    code: '060750251003009',
    image: 'bradcoral',
    title: 'Coral siding',
    note: 'The red upper floor sits above a recessed opening. The door behind the screen is unclear.',
    id: '0096985',
    shot: '278070555211886',
  },
  {
    code: '060750251003009',
    image: 'bradpale',
    title: 'Pale grille',
    note: 'The entrance is beside the garage under a mint upper floor with two wide sliders.',
    id: '0095014',
    shot: '3476632829241416',
  },
  {
    code: '060750251003009',
    image: 'bradcedar',
    title: 'Cedar siding',
    note: 'The uphill garage steps back under a timber front. The upper railing remains uncertain.',
    id: '0096981',
    shot: '315926977826401',
  },
  {
    code: '060750132002005',
    image: 'lyonmarker',
    title: 'Vallejo marker',
    note: 'The flat end of the turnaround faces a wooded bank. The two poles are separate.',
    walk: './#walk--3222_-706',
    shot: '115499394153395',
  },
  {
    code: '060750132002005',
    image: 'lyonreturn',
    title: 'Stair return',
    note: 'A low wall follows the slope, leaving a gap beside the stairway.',
    walk: './#walk--3222_-706',
    shot: '115499394153395',
  },
  {
    code: '060750132002019',
    image: 'lyonpresidio',
    title: 'Presidio gate',
    note: 'A closed iron gate and two piers stand beyond the short approach. The wooded bank rises to the south.',
    walk: './#walk--3224_-604',
    shot: '230758485608836',
  },
  {
    code: '060750132002019',
    image: 'lyonbroadway',
    title: 'Broadway corner',
    note: 'The wider pavement at the gate returns toward Lyon. The city line crosses the stair.',
    walk: './#walk--3224_-604',
    shot: '230758485608836',
  },
  {
    code: '060750251003009',
    image: 'bradblue',
    title: 'Corner siding',
    note: 'Blue siding and four window groups wrap the corner above the white Bradford garage.',
    id: '0092247',
    shot: '1051100796132775',
  },
  {
    code: '060750251003009',
    image: 'bradshade',
    title: 'Shadowed entry',
    note: 'The recessed entry is beside a white garage. Shadow hides the door detail.',
    id: '0102769',
    shot: '679496164154413',
  },
  {
    code: '060750251003009',
    image: 'bradwood',
    title: 'Timber door',
    note: 'A recessed door and screen sit beside the wide white garage on Cortland.',
    id: '0056111',
    shot: '997379731528959',
  },
  {
    code: '060750108003005',
    image: 'washingtonturn',
    title: 'Arched porch',
    note: 'A turning flight leads to a second arch above the garage. The uphill gate closes the gap.',
    id: '0028234',
    shot: '1099475352109417',
  },
  {
    code: '060750108003005',
    image: 'washingtonwest',
    title: 'Washington bays',
    note: 'Two bays and a dark cornice replace the extra projection and a photo with wires.',
    id: '0027839',
    shot: '1852149735518278',
  },
  {
    code: '060750108003005',
    image: 'washingtonmid',
    title: 'Recessed grille',
    note: 'The gated recess now sits between the two angled bays.',
    id: '0027215',
    shot: '621644590978643',
  },
  {
    code: '060750108003005',
    image: 'washingtoneast',
    title: 'End of the row',
    note: 'A smaller lower window, service panel and iron gate follow the downhill slope.',
    id: '0024843',
    shot: '735742222411778',
  },
  {
    code: '060750108003005',
    image: 'taylordiamond',
    title: 'Diamond transoms',
    note: 'Two bays rise above a dark garage and recessed door stair.',
    id: '0029606',
    shot: '2425008267652347',
  },
  {
    code: '060750108003005',
    image: 'taylorpeak',
    title: 'Peaked trim',
    note: 'The left stair and white posts sit beside a narrower garage.',
    id: '0026324',
    shot: '2425008267652347',
  },
  {
    code: '060750108003005',
    image: 'taylorsage',
    title: 'Sage porch',
    note: 'The stair sits under a globe lamp beside the inset garage.',
    id: '0025310',
    shot: '385501873005777',
  },
  {
    code: '060750108003005',
    image: 'taylorblush',
    title: 'Blush porch',
    note: 'A red base frames a wide stepped entry with timber doors.',
    id: '0024724',
    shot: '1370078460201460',
  },
  {
    code: '060750132002005',
    image: 'lyonwhite',
    title: 'Tall glass',
    note: 'Three dark glazed panels now rise above a recessed grille and a black slatted garage.',
    id: '0038731',
    shot: '136082585662602',
  },
  {
    code: '060750132002005',
    image: 'lyonbrown',
    title: 'Turning steps',
    note: 'Two garages frame the new stair. The doorway is still obscured.',
    id: '0056062',
    shot: '135958502578378',
  },
  {
    code: '060750132002005',
    image: 'lyonmansard',
    title: 'Mansard roof',
    note: 'The wall steps down to two dark doors, with trees obscuring the upper approach.',
    id: '0020360',
    shot: '204671928587451',
  },
  {
    code: '060750132002005',
    image: 'lyonbaker',
    title: 'Baker corner',
    note: 'The private stair curls uphill to the raised doorway. The rail wraps around the corner.',
    id: '0073677',
    shot: '608449906788094',
  },
  {
    code: '060750132002005',
    image: 'lyon-arches',
    title: '2460 Lyon',
    note: 'Paired arched doors and lamps replace a single blue entrance. The smaller service entrance is at the left.',
    id: '0009856',
    shot: '120815127505126',
  },
  {
    code: '060750132002005',
    image: 'lyon-roof',
    title: 'Garden frontage',
    note: 'The balcony, grilles and cornice face Vallejo. The private gate stands two steps above the garden.',
    id: '0009856',
    shot: '210092131362778',
  },
  {
    code: '060750132002005',
    image: 'lyon-grilles',
    title: 'Balcony grilles',
    note: 'Three iron grilles face the street above five small windows.',
    id: '0009856',
    shot: '553928513226037',
  },
  {
    code: '060750132002005',
    image: 'lyon-service',
    title: 'Side door',
    note: 'The end bay has a lower parapet and its own arched entry.',
    id: '0009856',
    shot: '533501728623717',
  },
  {
    code: '060750132002004',
    image: 'lyon-down',
    title: 'Below Vallejo',
    note: 'A hedge, light pole and central rail frame the two steep flights.',
    walk: './#walk--3222_-708',
    shot: '354467659505869',
  },
  {
    code: '060750132002004',
    image: 'lyon-green',
    title: 'Green approach',
    note: 'Separate ways lead past the planted island to the foot of the stairs.',
    walk: './#walk--3216_-815',
    shot: '224828763214458',
  },
  {
    code: '060750132002019',
    image: 'lyon-summit',
    title: 'Broadway stairhead',
    note: 'A central opening in the hedge leads down to the Bay overlook. Stair run elevations follow the survey.',
    walk: './#walk--3224_-604',
    shot: '230758485608836',
  },
  {
    code: '060750132002005',
    image: 'lyon-up',
    title: 'Vallejo entrance',
    note: 'The center flight reaches a name plaque below the terrace. The route splits left and right to rejoin above the garden.',
    walk: './#walk--3222_-706',
    shot: '115499394153395',
  },
  {
    code: '060750206011007',
    image: 'dolores-south',
    title: 'Concrete arch',
    note: 'The colored sides and concrete bridge now span the rail cut. The underside is estimated.',
    walk: './#walk--2224_3286',
    shot: '4740081269609581',
  },
  {
    code: '060750206011001',
    image: 'dolores-church',
    title: '19th promenade',
    note: 'The park approach now crosses above both tracks with concrete piers, globe lamps and steps.',
    walk: './#walk--2224_3280',
    shot: '1362202475783477',
  },
  {
    code: '060750206011001',
    image: 'dolores-north',
    title: 'Mesh screen',
    note: 'The crown rises above the deck. The tracks remain accessible below.',
    walk: './#walk--2224_3275',
    shot: '1354674633244955',
  },
  {
    code: '060750251003009',
    image: 'bradbalcony',
    title: 'Iron balcony',
    note: 'A narrow balcony crosses the two window groups above the garage and matching iron gate.',
    id: '0096560',
    shot: '1060561985122630',
  },
  {
    code: '060750251003009',
    image: 'bradsliders',
    title: 'Curtained windows',
    note: 'Two wide windows look down on a white garage and a recessed grilled doorway.',
    id: '0095108',
    shot: '871150344417858',
  },
  {
    code: '060750251003009',
    image: 'bradgreen',
    title: 'Diamond gate',
    note: 'The pale mint siding, green base and white fanlight garage replace a generic facade. The door behind the grille is in shadow.',
    id: '0107057',
    shot: '6756791377769892',
  },
  {
    code: '060750251003009',
    image: 'bradred',
    title: 'Rust siding',
    note: 'The solid panel in the white garage follows the 2023 photograph.',
    id: '0098863',
    shot: '6596078893854597',
  },
  {
    code: '060750112001003',
    image: 'ongdoors',
    title: 'Mason entry',
    note: 'Double doors and notices under the shallow canopy replace an opaque entrance.',
    id: '0000837',
    shot: '403314008588063',
  },
  {
    code: '060750112001003',
    image: 'ongtower',
    title: 'Mason tower',
    note: 'The stone tower stands beside three levels of glass, with the doors recessed under the canopy.',
    id: '0000837',
    shot: '725597793595247',
  },
  {
    code: '060750112001003',
    image: 'ongturn',
    title: 'Washington lobby',
    note: 'A transparent corner lobby and red shelter face Washington.',
    id: '0000837',
    shot: '423306950010766',
  },
  {
    code: '060750112001003',
    image: 'onggym',
    title: 'Gym windows',
    note: 'The gym wall steps back from the roof edge. Tilted sashes face Washington.',
    id: '0000837',
    shot: '2229685097474728',
  },
  {
    code: '060750251003001',
    image: 'bradvisor',
    title: 'Projecting shade',
    note: 'The entrance sits in shade beside a white panel garage. A low planter borders the uphill side.',
    id: '0149560',
    shot: '644485874229060',
  },
  {
    code: '060750251003001',
    image: 'bradfan',
    title: 'Garage fanlights',
    note: 'A stone ground floor carries pale siding above. Two fanlights face the street.',
    id: '0148811',
    shot: '855451269312204',
  },
  {
    code: '060750251003001',
    image: 'bradslate',
    title: 'Blue sidelight',
    note: 'A narrow sidelight and dark garage sit under two asymmetric window groups.',
    id: '0146761',
    shot: '325824000040144',
  },
  {
    code: '060750251003001',
    image: 'bradgate',
    title: 'Low garden wall',
    note: 'The grille and a pale garage replace blurred windows behind the clipped shrubs.',
    id: '0144449',
    shot: '3664675730483197',
  },
  {
    code: '060750206021008',
    image: 'sanchezstairs',
    title: '20th and Sanchez',
    note: 'The lower rail and stair run now stop behind the sidewalk. The flight still needs planting and landing details.',
    walk: './#walk--2426_3447',
    shot: '3205615836304801',
  },
  {
    code: '060750206021008',
    image: 'noestairs',
    title: 'Liberty and Noe',
    note: 'The cross street is clear. The alignment on the upper slope still needs work.',
    walk: './#walk--2633_3523',
    shot: '1693551662298994',
  },
  {
    code: '060750254023006',
    image: 'alemanyhill',
    title: 'Blue shed at Tompkins',
    note: 'The end panel shows green hills. Red piers rise behind the deck. A parked car hides part of the row.',
    walk: './#walk--964_6073',
    shot: '2976686802609876',
  },
  {
    code: '060750254023006',
    image: 'alemanypoles',
    title: 'Blue shed at Putnam',
    note: 'Beyond the floral sign, three red piers face the public aisle. The counter numbers are indistinct.',
    walk: './#walk--1155_6171',
    shot: '935111783914504',
  },
  {
    code: '060750254023006',
    image: 'alemanyslots',
    title: 'Putnam platform',
    note: 'Recesses break up the concrete edge of the outdoor platform. The game camera looks down more steeply than the photograph.',
    walk: './#walk--1145_6157',
    shot: '519278392788379',
  },
  {
    code: '060750254023006',
    image: 'alemanytail',
    title: 'End of the loading deck',
    note: 'The last section beyond the final recess is shorter than the others. The white parking labels face the opposite way.',
    walk: './#walk--1145_6157',
    shot: '519278392788379',
  },
  {
    code: '060750112001003',
    image: 'wash1151now',
    title: '1151 Washington',
    note: 'Pink paint, an iron balcony, a two-light garage and a separate entry sit beside the open yard.',
    id: '0139052',
    shot: '1270735654502711',
  },
  {
    code: '060750112001003',
    image: 'wash1151roof',
    title: 'Washington roofline',
    note: 'A short pitched ridge and chimney rise above the scored wall along the lane.',
    id: '0139052',
    shot: '5714796481930397',
  },
  {
    code: '060750251003001',
    image: 'powpickethome',
    title: 'Picket porch',
    note: 'A steep pale blue gable replaces the false tower. The gate stands open for the climb to the porch.',
    id: '0141893',
    shot: '3724080921153134',
  },
  {
    code: '060750251003001',
    image: 'powolivehome',
    title: 'Olive return',
    note: 'The white side door faces the recessed garage. The short awnings and glass blocks sit beside a cypress.',
    id: '0115358',
    shot: '1124889178482737',
  },
  {
    code: '060750251003001',
    image: 'powironhome',
    title: 'Arched ironwork',
    note: 'A blue bay projects over the dark garage. The ochre door with oval glass sits behind a curved grille.',
    id: '0095886',
    shot: '617840550557897',
  },
  {
    code: '060750251002009',
    image: 'mayflowerlane',
    title: 'Clear travel lane',
    note: 'The steel railing is gone. The timber steps now end behind the sidewalk, clear of the southbound lane.',
    walk: './#walk--886_5426',
    shot: '1423683854861242',
  },
  {
    code: '060750251002009',
    image: 'mayflowerflight',
    title: 'Timber steps',
    note: 'The narrow timber flight reaches a garden behind the sidewalk. The planting and upper alignment are approximate.',
    walk: './#walk--889_5435',
    shot: '3601030653550223',
  },
  {
    code: '060750251002009',
    image: 'mayflowergarden',
    title: 'Downhill planting',
    note: 'Low planting fills the opening on the opposite side of Bradford. The view toward the bay stays open.',
    walk: './#walk--889_5435',
    shot: '3601030653550223',
  },
  {
    code: '060750254023006',
    image: 'alemany34',
    title: 'Counter 34',
    note: 'In the photo, the counter is in shadow beside the truck. It lines up with 30 and 32.',
    walk: './#walk--979_6108',
    shot: '500303021152953',
  },
  {
    code: '060750254023006',
    image: 'alemany36',
    title: 'Counter 36',
    note: 'The opening between the painted piers reveals 36 beyond the loading deck.',
    walk: './#walk--1026_6163',
    shot: '187711363172203',
  },
  {
    code: '060750254023006',
    image: 'alemany46',
    title: 'Counter 46',
    note: 'The blue divider lines up with the center of the low counter in the right arch.',
    walk: './#walk--1010_6149',
    shot: '284521596636163',
  },
  {
    code: '060750254023006',
    image: 'alemany60',
    title: 'Counters 58 and 60',
    note: 'A yellow divider stands behind 58. Counter 60 sits to its left beside the crossing.',
    walk: './#walk--1023_6162',
    shot: '873415936575541',
  },
  {
    code: '060750254023006',
    image: 'alemany72',
    title: 'Counters 70 and 72',
    note: 'The first full arch reveals the blue divider behind 72. The oblique view from Putnam hid part of this counter.',
    walk: './#walk--1061_6183',
    shot: '475630146876856',
  },
  {
    code: '060750113002005',
    image: 'prattdeadend',
    title: 'End of Pratt',
    note: 'A lower pale wall with five small windows replaces a dark tower at the end of the lane.',
    id: '0003140',
    shot: '1271158888024641',
  },
  {
    code: '060750113002005',
    image: 'prattservice',
    title: 'Service gate',
    note: 'Barred doors and notice boards stand beneath the bay windows. The gate may still be high.',
    id: '0003140',
    shot: '1277757133792298',
  },
  {
    code: '060750113002005',
    image: 'prattescapes',
    title: 'Stockton bays',
    note: 'A fire escape drops between the shallow bays. Two basement windows face California.',
    id: '0008933',
    shot: '1284928295680160',
  },
  {
    code: '060750113002005',
    image: 'prattarches',
    title: 'Stockton arch',
    note: 'A stone arch and three garage doors step down the hill above the tunnel.',
    id: '0008933',
    shot: '494152500253043',
  },
  {
    code: '060750113002005',
    image: 'prattpink',
    title: 'Pink garage',
    note: 'The white projecting bay and escape stand over a pink base. A tree obscures part of the entrance.',
    id: '0075829',
    shot: '1076318627485980',
  },
  {
    code: '060750251002009',
    image: 'westbradteal',
    title: 'Teal bays',
    note: 'Two upper rooms project above a red-trimmed garage and brick piers. The lower side wall is blank.',
    id: '0127185',
    shot: '648153064148995',
  },
  {
    code: '060750251002009',
    image: 'westbradorange',
    title: 'Orange garage',
    note: 'A blue-gray upper floor projects over the orange garage and dark entry recess.',
    id: '0129837',
    shot: '1132768134369861',
  },
  {
    code: '060750251002009',
    image: 'westbraddiamond',
    title: 'Diamond inset',
    note: 'A diamond sits in the red wall by the white garage. A red grille screens the entry.',
    id: '0134918',
    shot: '272472882443186',
  },
  {
    code: '060750251002009',
    image: 'westbradthird',
    title: 'Third floor',
    note: 'Gray siding and a broad upper window replace the missing third story.',
    id: '0099824',
    shot: '1466229544163746',
  },
  {
    code: '060750251002009',
    image: 'westbradturn',
    title: 'Turning stair',
    note: 'The stair turns up to a raised wood door beside a projecting black-framed garage.',
    id: '0129041',
    shot: '889797178697355',
  },
  {
    code: '060750251002009',
    image: 'westbradcorner',
    title: 'Mayflower overhang',
    note: 'White roof and balcony edges wrap the dark corner house above a recessed door and garage.',
    id: '0114105',
    shot: '889797178697355',
  },
  {
    code: '060750254023006',
    image: 'alemany108',
    title: 'Counter 108',
    note: 'The short counter ends beside the floral market sign on the wall facing Putnam.',
    walk: './#walk--1131_6203',
    shot: '1379001659151116',
  },
  {
    code: '060750254023006',
    image: 'alemanygreen',
    title: 'Counters 96 to 108',
    note: 'The green, yellow and orange divider edges line up behind counters 104, 100 and 96.',
    walk: './#walk--1087_6196',
    shot: '1191632081289921',
  },
  {
    code: '060750254023006',
    image: 'alemanyred',
    title: 'Counters 84 to 96',
    note: 'The red dividers stand behind every other counter. The numbers sit on the low faces.',
    walk: './#walk--1087_6196',
    shot: '1191632081289921',
  },
  {
    code: '060750254023006',
    image: 'alemany74',
    title: 'Counters 74 to 92',
    note: 'The photo shows all of 74 and part of 72. The blue shed overlaps the end of 74 in the game.',
    walk: './#walk--1105_6202',
    shot: '285027329831481',
  },
  {
    code: '060750113002005',
    image: 'prattlane',
    title: 'Pratt Place',
    note: 'Surveyed curbs replace the centerline. Both sides have walkable pavement instead of asphalt against the walls.',
    walk: './#walk-97_-14',
    shot: '1271158888024641',
  },
  {
    code: '060750113002005',
    image: 'prattgrilles',
    title: 'East grilles',
    note: 'The footprint under the overhang now follows the surveyed wall. A cream cornice sits above the grilles.',
    id: '0008846',
    shot: '1271158888024641',
  },
  {
    code: '060750113002005',
    image: 'pratteast',
    title: 'East corner',
    note: 'Four angled bays and a central escape now stand above an arched door and a downhill garage.',
    id: '0008846',
    shot: '140559015435461',
  },
  {
    code: '060750113002005',
    image: 'pratt840',
    title: '840 California',
    note: 'Paired wings with dark trim flank the lower lobby and canopy. The entrance steps are walkable.',
    id: '0008594',
    shot: '5722981987820754',
  },
  {
    code: '060750113002005',
    image: 'prattwest',
    title: 'Pratt canopy',
    note: 'A bracketed canopy and paired basement windows now break up the west wall.',
    id: '0008594',
    shot: '1271158888024641',
  },
  {
    code: '060750254023006',
    image: 'alemanyarches',
    title: 'Loading arches',
    note: 'The white edge continues under the blue roof. The first arch spans spaces 9 and 11.',
    walk: './#walk--994_6129',
    shot: '518262702515894',
  },
  {
    code: '060750254023006',
    image: 'alemanygap',
    title: 'Gap after 43',
    note: 'The loading deck stops between 43 and 45. The passage leads to the crossing in the opposite shed.',
    walk: './#walk--1016_6155',
    shot: '498163598045010',
  },
  {
    code: '060750254023006',
    image: 'alemanyupper',
    title: 'Putnam arches',
    note: 'Seven arches cover spaces 45 through 71 on the uphill side of the passage.',
    walk: './#walk--1061_6183',
    shot: '475630146876856',
  },
  {
    code: '060750254023006',
    image: 'alemany103',
    title: 'Space 103',
    note: 'In the foreground, the platform and paved parking area continue beyond the roof to space 103.',
    walk: './#walk--1119_6202',
    shot: '469486921000999',
  },
  {
    code: '060750254023006',
    image: 'alemanyend',
    title: 'Office end wall',
    note: 'A strip of high windows stands over a red base. The planting and end wall still need a clearer view.',
    id: '0036667',
    shot: '381076709740380',
  },
  {
    code: '060750254023006',
    image: 'alemanyoffice',
    title: 'Market office',
    note: 'The restroom doors flank the market sign. A brick screen with three openings stands beside the nearer door.',
    walk: './#walk--1023_6162',
    shot: '873415936575541',
  },
  {
    code: '060750113002004',
    image: 'powellbrackets',
    title: 'Powell canopy',
    note: 'The stair sits below a curved canopy. The apartment windows now have arches and the left garage is recessed.',
    id: '0002936',
    shot: '920762365574951',
  },
  {
    code: '060750113002004',
    image: 'powellsteps25',
    title: 'Powell steps',
    note: 'A second angle shows the pale steps under the canopy with a fire escape overhead.',
    id: '0002936',
    shot: '1263772315227829',
  },
  {
    code: '060750113002004',
    image: 'joicerounded',
    title: 'Rounded openings',
    note: 'Pale siding stands over a dark base with narrow openings beside the pole.',
    id: '0118140',
    shot: '3684080375053805',
  },
  {
    code: '060750113002004',
    image: 'joicegable',
    title: 'Joice gable',
    note: 'The projecting bay and gable now frame the shallow entry.',
    id: '0044794',
    shot: '162446779135306',
  },
  {
    code: '060750251002008',
    image: 'eastbradfordblue',
    title: 'Yellow entry',
    note: 'A raised blue upper room spans the garage and the yellow door beside red steps.',
    id: '0073740',
    shot: '1423683854861242',
  },
  {
    code: '060750251002008',
    image: 'eastbradfordpink',
    title: 'Blush projection',
    note: 'A timber garage and a recessed entry sit below the projecting room.',
    id: '0153147',
    shot: '1132768134369861',
  },
  {
    code: '060750251002008',
    image: 'eastbradfordshutters',
    title: 'Blue shutters',
    note: 'White shutters flank the windows above a blue garage and dark gate.',
    id: '0148198',
    shot: '1466229544163746',
  },
  {
    code: '060750251002008',
    image: 'eastbradfordvine',
    title: 'Flowering vine',
    note: 'A gable and a flowering vine above a garage replace the flat wall.',
    id: '0149473',
    shot: '272472882443186',
  },
  {
    code: '060750113002004',
    image: 'sac850',
    title: '850 Powell',
    note: 'Two arched recesses flank the numbered dark entrance on Powell.',
    id: '0003722',
    shot: '883543339338231',
  },
  {
    code: '060750113002004',
    image: 'sacgarage',
    title: 'Sacramento garage',
    note: 'Low windows now follow the hill. The garage opens onto Sacramento.',
    id: '0003722',
    shot: '616789671465727',
  },
  {
    code: '060750113002004',
    image: 'sacbrick',
    title: 'Brick and trees',
    note: 'A tall brick wall reaches the sidewalk behind the street trees.',
    id: '0005269',
    shot: '204089932200737',
  },
  {
    code: '060750113002004',
    image: 'sacred',
    title: 'Shop canopy',
    note: 'The shop has red doors and a dark canopy with transom panes above it.',
    id: '0038854',
    shot: '714726733342176',
  },
  {
    code: '060750113002004',
    image: 'saccorner',
    title: 'Joice corner',
    note: 'Angled windows now project over a dark two-door base on the corner.',
    id: '0049833',
    shot: '2056216454976153',
  },
  {
    code: '060750251002010',
    image: 'bradfordred',
    title: 'Red garage',
    note: 'A red garage replaces a ground-floor window. Steps lead under the overhang beside a planter.',
    id: '0150943',
    shot: '276834351380324',
  },
  {
    code: '060750251002010',
    image: 'bradfordcharcoal',
    title: 'Charcoal gable',
    note: 'The upper window sits in the gable above a stone-framed grille. Flower pots stand above the garage.',
    id: '0148079',
    shot: '1584655632067957',
  },
  {
    code: '060750251002010',
    image: 'bradfordangled',
    title: 'Angled windows',
    note: 'Vertical siding and two angled window walls follow the corner above brick planting beds.',
    id: '0029641',
    shot: '1477506309712906',
  },
  {
    code: '060750254023006',
    image: 'alemanyparking',
    title: 'Vendor parking',
    note: 'The parking platform has marked faces at spaces 1, 3, 5 and 7.',
    walk: './#walk--985_6115',
    shot: '3405285859697736',
  },
  {
    code: '060750254023006',
    image: 'alemanysecond',
    title: 'Counters 18 to 32',
    note: 'The next eight counters now have low front numbers, dark caps and a corrugated awning.',
    walk: './#walk--979_6108',
    shot: '500303021152953',
  },
  {
    code: '060750113002004',
    image: 'clubpowell',
    title: 'University Club',
    note: 'The old arches reached the sidewalk. A setback brick wall now surrounds a recessed entrance, canopy, flags and low hedge.',
    id: '0004352',
    shot: '142389228290275',
  },
  {
    code: '060750113002004',
    image: 'clubcalifornia',
    title: 'California arches',
    note: 'Four upper arches per row stand above rectangular windows and a hedge facing the tracks.',
    id: '0004352',
    shot: '765997283039651',
  },
  {
    code: '060750113002004',
    image: 'powelltwin',
    title: 'Twin bays',
    note: 'The paired bays stand over a fenced ground-floor window and a recessed stair on the right.',
    id: '0102456',
    shot: '1286349275200027',
  },
  {
    code: '060750113002004',
    image: 'joicegarage',
    title: 'Joice service doors',
    note: 'Two red doors and two posts stand beside the broad garage.',
    id: '0017320',
    shot: '1413689703237933',
  },
  {
    code: '060750113002004',
    image: 'joicesac',
    title: 'Sacramento bays',
    note: 'Two angled bays project from the pale front above a dark base.',
    id: '0017320',
    shot: '1522369175412624',
  },
  {
    code: '060750251002010',
    image: 'mayflowerwhite',
    title: 'Mayflower corner',
    note: 'A white projecting room shelters the door and stair beside the garage.',
    id: '0150647',
    shot: '7417855764896284',
  },
  {
    code: '060750251002010',
    image: 'mayflowernavy',
    title: 'Bradford planters',
    note: 'The navy house now has white corner trim, short steps between planters and a separate garage.',
    id: '0149917',
    shot: '707164324774570',
  },
  {
    code: '060750251002010',
    image: 'mayflowerblue',
    title: 'Bradford rail',
    note: 'The adjacent blue house has a projecting room above the entry, a rail and a paneled garage.',
    id: '0136628',
    shot: '1675579366255353',
  },
  {
    code: '060750254023006',
    image: 'alemanycounter',
    title: 'Counters 2 to 16',
    note: 'White numbers sit low on the counters under a corrugated awning. The first counter is shorter.',
    walk: './#walk--972_6088',
    shot: '129652385855477',
  },
  {
    code: '060750113002003',
    image: 'millerlane',
    title: 'Miller Place',
    note: 'The false curb and fourteen trees blocking the concrete lane are gone. Raised walks flank the road.',
    walk: './#walk-31_-113',
    shot: '616789671465727',
  },
  {
    code: '060750113002003',
    image: 'millerapron',
    title: 'Miller lobby',
    note: 'A red apron runs from the garage to the recessed entrance and the planters.',
    walk: './#walk-31_-113',
    shot: '616789671465727',
  },
  {
    code: '060750251002011',
    image: 'bradfordgable',
    title: 'Blue gable',
    note: 'The checkered gable, blue siding, dark steps and palm now face the sloping sidewalk.',
    id: '0130175',
    shot: '231646793251399',
  },
  {
    code: '060750251002011',
    image: 'bradfordcream',
    title: 'Cream gable',
    note: 'A low garage sits under the cream gable beside the long exterior stair.',
    id: '0111510',
    shot: '1346369502649807',
  },
  {
    code: '060750251002011',
    image: 'bradfordpair',
    title: 'Bradford pair',
    note: 'Paired bays under red tile sit uphill from the separate garage doors.',
    id: '0021030',
    shot: '707164324774570',
  },
  {
    code: '060750251002011',
    image: 'bradfordcap',
    title: 'Metal cap',
    note: 'A ribbed parapet and metal stairs replace the square dark facade.',
    id: '0104297',
    shot: '1477506309712906',
  },
  {
    code: '060750113002003',
    image: 'powellywca',
    title: 'YWCA on Powell',
    note: 'Stone arches, lettering and a single rounded canopy replace a blank wall and a duplicate entrance.',
    id: '0002997',
    shot: '1080929012597607',
  },
  {
    code: '060750113002003',
    image: 'powellcream',
    title: 'Cream stair',
    note: 'An inset stair and three escape platforms face Powell above the grilles.',
    id: '0019204',
    shot: '1282926023314403',
  },
  {
    code: '060750113002003',
    image: 'powellpair',
    title: 'Arched gate',
    note: 'A rounded gate and four fire escape landings replace a dark brick elevation.',
    id: '0131489',
    shot: '1135733525144287',
  },
  {
    code: '060750113002003',
    image: 'powell900',
    title: '900 Powell',
    note: 'The numbered canopy shelters steps behind the tiled eaves.',
    id: '0013954',
    shot: '1204781451416245',
  },
  {
    code: '060750113002003',
    image: 'powellsac',
    title: 'Sacramento return',
    note: 'A fire escape climbs above the sloped basement and grilles.',
    id: '0013954',
    shot: '30494747363503762',
  },
  {
    code: '060750113002003',
    image: 'millerscreen',
    title: '10 Miller Place',
    note: 'The garage and perforated screens now follow the Sacramento grade.',
    id: '0007082',
    shot: '760786929738221',
  },
  {
    code: '060750113002003',
    image: 'joicebays',
    title: 'Joice bays',
    note: 'Two paneled bays frame an inset stair and a painted fire escape.',
    id: '0015103',
    shot: '24231305203216501',
  },
  {
    code: '060750112001000',
    image: 'codmanalley',
    title: 'Washington at Codman',
    note: 'The concrete alley ends at the stairs. Cars can no longer drive through to Clay.',
    walk: './#walk--32_-303',
    shot: '435384888802041',
  },
  {
    code: '060750112001000',
    image: 'codmanstairs',
    title: 'Codman steps',
    note: 'A stair and a narrow passage connect the alley to Clay on foot.',
    walk: './#walk--32_-263',
    plan: 'https://www.sfstairways.com/stairways/codman-place/',
  },
  {
    code: '060750113002003',
    image: 'powellstudios',
    title: 'Powell shops',
    note: 'Three recessed shops and a separate gated entrance stand below the projecting cornice.',
    id: '0009216',
    shot: '1406326270596370',
  },
  {
    code: '060750113002003',
    image: 'powellturn',
    title: 'Corner clearance',
    note: 'Setting back the ground wall to the laser survey leaves room to walk around the corner.',
    id: '0009216',
    shot: '1242919690369197',
  },
  {
    code: '060750254023006',
    image: 'alemanyeven',
    title: 'Even stalls',
    note: 'The longer row faces the shared aisle. The crossing below stalls 16 and 18 runs through the first gap.',
    id: '0003202',
    plan: 'https://www.sf.gov/sites/default/files/2024-03/LEASE%20OF%20REAL%20PROPERTY%20RED%20%E2%80%93%20RFP24%20%E2%80%93%20001%20AFM.pdf#page=69',
  },
  {
    code: '060750254023006',
    image: 'alemanyodd',
    title: 'Odd stalls',
    note: 'The gap between 43 and 45 faces the gap between 60 and 62. The city plan records vendor numbers. The signs are estimates.',
    id: '0002891',
    plan: 'https://www.sf.gov/sites/default/files/2024-03/LEASE%20OF%20REAL%20PROPERTY%20RED%20%E2%80%93%20RFP24%20%E2%80%93%20001%20AFM.pdf#page=69',
  },
  {
    code: '060750313013009',
    image: 'graftonred',
    title: 'Grafton corner',
    note: 'A red upper wing projects above the double garage.',
    id: '0040407',
    shot: '1700561930127889',
  },
  {
    code: '060750313013009',
    image: 'orizabadeck',
    title: 'Timber deck',
    note: 'A timber deck shelters a sloped carport. Its depth is approximate.',
    id: '0095907',
    shot: '787347681919422',
  },
  {
    code: '060750313013009',
    image: 'orizabaslate',
    title: 'Slate siding',
    note: 'The divided upper windows and recessed stair step up the hill.',
    id: '0065935',
    shot: '285590023241184',
  },
  {
    code: '060750313013009',
    image: 'ashtonblue',
    title: 'Blue house on Ashton',
    note: 'The low garage and entrance canopy face Ashton.',
    id: '0094472',
    shot: '5582684711804406',
  },
  {
    code: '060750113001006',
    image: 'powelltwinstairs',
    title: 'Powell brick stairs',
    note: 'Both flights turn back to the center door above the two lower arches.',
    id: '0003945',
    shot: '699333471419181',
  },
  {
    code: '060750113001006',
    image: 'washtiled',
    title: 'Tiled porch',
    note: 'The roof tiles and upper porch follow the step between the two wings.',
    id: '0047024',
    shot: '1508083227220445',
  },
  {
    code: '060750113001006',
    image: 'washyellow',
    title: 'Yellow recess',
    note: 'The entrance sits between bay windows, above the sidewalk and back from the street.',
    id: '0020766',
    shot: '1273693067878862',
  },
  {
    code: '060750113001006',
    image: 'washbrickarch',
    title: 'Rounded bays',
    note: 'A red surround frames the stacked bays and meets the brick entrance arch below.',
    id: '0094939',
    shot: '734499209286179',
  },
  {
    code: '060750113001006',
    image: 'masoncolumn',
    title: 'Mason columns',
    note: 'A light stair rises between the angled bay and the supporting column.',
    id: '0043753',
    shot: '133762875616272',
  },
  {
    code: '060750113001006',
    image: 'masonsalmon',
    title: 'Mason shop',
    note: 'The salmon bays rise above two shop windows alongside a separate recessed entrance.',
    id: '0022560',
    shot: '540226077241713',
  },
  {
    code: '060750108003006',
    image: 'washgable',
    title: 'Gabled entry',
    note: 'A brick surround, steps and recessed landing sit under a tiled gable.',
    id: '0008485',
    shot: '1936917787085634',
  },
  {
    code: '060750108003006',
    image: 'taylorochre',
    title: 'Twin garages',
    note: 'Glazed doors and a transom sit between matching garage fans.',
    id: '0012443',
    shot: '722377357362533',
  },
  {
    code: '060750108003006',
    image: 'jacksoncedar',
    title: 'Jackson bays',
    note: 'Two brown projections stand over a garage and a sheltered entrance.',
    id: '0022118',
    shot: '203985438688096',
  },
  {
    code: '060750108003006',
    image: 'jacksonred',
    title: 'Red arch on Jackson',
    note: 'The front bay stands on a red arch beside the garage.',
    id: '0070035',
    shot: '1970143750395988',
  },
  {
    code: '060750112001002',
    image: 'shephardgate',
    title: 'Shephard gate',
    note: 'The gate and return meet the upper corner of the alley.',
    id: '0048431',
    shot: '186930913885285',
  },
  {
    code: '060750112001002',
    image: 'washmason',
    title: 'Washington arch',
    note: 'The corner stair and arch meet the steep sidewalk.',
    id: '0013584',
    shot: '1144929347491621',
  },
  {
    code: '060750112001002',
    image: 'shephardend',
    title: 'Shephard arches',
    note: 'The arched windows and garage now close the view down the alley.',
    id: '0096540',
    shot: '640649005112006',
  },
  {
    code: '060750112001001',
    image: 'washgrille',
    title: 'Arched grille',
    note: 'A dark ground floor gives the curved bays a separate garage and high grille.',
    id: '0048529',
    shot: '1206186344578444',
  },
  {
    code: '060750112001001',
    image: 'washposts',
    title: 'Red posts',
    note: 'The entry beneath the upper floors now has its own framing and supports.',
    id: '0116390',
    shot: '365116828610082',
  },
  {
    code: '060750112001000',
    image: 'cablecarcorner',
    title: 'Cable Car Corner',
    note: 'Two blue shopfronts wrap the foot of the brick corner.',
    id: '0017882',
    shot: '757402766691371',
  },
  {
    code: '060750112001000',
    image: 'powellred',
    title: 'Powell red sign',
    note: 'A long red sign sits above two entrances beneath the bay.',
    id: '0100147',
    shot: '1735969967799022',
  },
  {
    code: '060750112001000',
    image: 'ruralramen',
    title: 'Powell shop',
    note: 'A restaurant frontage sits below the fire escape.',
    id: '0107380',
    shot: '671121172054662',
  },
  {
    code: '060750254011005',
    image: 'appletontruck',
    title: 'Truck removed',
    note: 'The moving truck no longer covers the wall. The side stairs are provisional.',
    id: '0009524',
    shot: '291601739237594',
  },
  {
    code: '060750254011005',
    image: 'pattonstairs',
    title: 'Patton stairs',
    note: 'The apartment stairways replace rows of small ground-level windows.',
    id: '0007870',
    shot: '236893261562711',
  },
  {
    code: '060750254011005',
    image: 'highlanddoors',
    title: 'Highland steps',
    note: 'The shared entrances have separate landings above the slope.',
    id: '0009316',
    shot: '2301117300020077',
  },
  {
    code: '060750254011005',
    image: 'appletongates',
    title: 'Appleton doors',
    note: 'Separate stair flights lead to doors above the sidewalk.',
    id: '0013103',
    shot: '1117882418691310',
  },
  {
    code: '060750254023006',
    image: 'alemanylong',
    title: 'Alemany covered aisle',
    note: 'The longer row has an ochre fascia, painted panels, a continuous covered walk and split counters.',
    id: '0003202',
    shot: '739950093338837',
  },
  {
    code: '060750254023006',
    image: 'alemanyblue',
    title: 'Blue canopy',
    note: 'The shorter, broader row has flared supports beneath a blue roof. The flower panel and its placement are approximate.',
    id: '0002891',
    shot: '3405285859697736',
  },
  {
    code: '060750112001004',
    image: 'sixgarages',
    title: 'Taylor garages',
    note: 'Six garage doors follow the slope under the brick walls and projecting bays.',
    id: '0008343',
    shot: '1080710213553877',
  },
  {
    code: '060750112001004',
    image: 'amberclay',
    title: 'Amber panels',
    note: 'The small tree stands uphill of the driveway. The inner entrance is hidden by a grille.',
    id: '0019776',
    shot: '1254299946071080',
  },
  {
    code: '060750112001004',
    image: 'creamclay',
    title: 'Cream bays',
    note: 'The ground floor and projecting upper bays follow the uphill frontage.',
    id: '0009489',
    shot: '766264735972555',
  },
  {
    code: '060750112001004',
    image: 'claypassage',
    title: 'Clay passage',
    note: 'The passage continues through the former solid wall. The rear footprint stays unverified.',
    id: '0164800',
    shot: '727701639863915',
  },
  {
    code: '060750112001000',
    image: 'powellflower',
    title: 'Flower corner',
    note: 'A continuous lower storefront and an upper lightwell replace the full-height slot. The flower design is simplified.',
    id: '0007876',
    shot: '1471519873879316',
  },
  {
    code: '060750112001000',
    image: 'powellbrick',
    title: 'Powell brick',
    note: 'Three projecting bays, two fire escapes and a pair of garage doors follow the steep street.',
    id: '0013703',
    shot: '1790930225194536',
  },
  {
    code: '060750112001001',
    image: 'wetmorestair',
    title: 'Wetmore stair',
    note: 'Raised corner bays reveal an inset stair and a divided transom.',
    id: '0058953',
    shot: '520744353297209',
  },
  {
    code: '060750112001001',
    image: 'ovalclay',
    title: 'Olive frontage',
    note: 'Two gates follow the hillside beneath olive bays with gold trim. An oval window sits uphill.',
    id: '0053933',
    shot: '406578384927033',
  },
  {
    code: '060750112001002',
    image: 'roundclay',
    title: 'Round bays',
    note: 'A deep stair rises beneath the right rounded bay beside two pairs of lower windows.',
    id: '0065730',
    shot: '159900872831611',
  },
  {
    code: '060750112001002',
    image: 'brickclay',
    title: 'Blue bays',
    note: 'Blue windows project over a brick base, gate and garage.',
    id: '0035231',
    shot: '5676597485766119',
  },
  {
    code: '060750112001002',
    image: 'recessmason',
    title: 'Mason recess',
    note: 'The dark green windows flank an open fire escape above a sheltered entrance.',
    id: '0041989',
    shot: '1026377868761237',
  },
  {
    code: '060750112001004',
    image: 'washmotor',
    title: 'Washington court',
    note: 'The red screen spans an open, walkable court with a garage and an entrance at the back.',
    id: '0014150',
    shot: '1297544872095747',
  },
  {
    code: '060750112001004',
    image: 'washgate',
    title: 'Tiled cap',
    note: 'The high iron gate and garage now follow the slope below the two bays. The inner door remains hidden.',
    id: '0013377',
    shot: '2991641391108789',
  },
  {
    code: '060750112001004',
    image: 'taylorhood',
    title: 'Taylor canopy',
    note: 'A stair with a blue canopy replaces the flat entrance on the opposite side.',
    id: '0021563',
    shot: '687939803064037',
  },
  {
    code: '060750112001004',
    image: 'washstair',
    title: 'Washington arched stair',
    note: 'The landing sits above a broad stair between garages on the hill.',
    id: '0011000',
    shot: '1502597630736441',
  },
  {
    code: '060750112001004',
    image: 'washcorner',
    title: 'White balconies',
    note: 'The balcony returns around the corner. The later street view shows the entrance without the former canopy.',
    id: '0009311',
    shot: '4012228722365167',
  },
  {
    code: '060750251002012',
    image: 'bernalblue',
    title: 'Blue siding',
    note: 'Wide upstairs windows above blue siding and a white garage.',
    id: '0096945',
    shot: '1325473231408461',
  },
  {
    code: '060750251002012',
    image: 'bernaledge',
    title: 'Downhill end',
    note: 'A low, dark fascia caps the last home above the slope.',
    id: '0096356',
    shot: '976062243492113',
  },
  {
    code: '060750251002012',
    image: 'powhattanwhite',
    title: 'Powhattan garages',
    note: 'Paired garage doors below horizontal rows of windows on the hill.',
    id: '0146451',
    shot: '316698156478084',
  },
  {
    code: '060750251002012',
    image: 'bradfordend',
    title: 'Bradford end',
    note: 'The recessed front door is blue in the closer street view.',
    id: '0143678',
    shot: '777671034124685',
  },
  {
    code: '060750259001011',
    image: 'baconfence',
    title: 'Bacon fence',
    note: 'A tall wooden fence and lattice screen the rear lot. The view points toward the house beyond it. The roof check is separate.',
    id: '0174491',
    shot: '832083354382047',
  },
  {
    code: '060750112004000',
    image: 'sprouleinfill',
    title: 'Missing Sproule corner',
    note: 'This separate city parcel had no source footprint. Both garages and the projecting glass bays are visible from Clay. The side entrance is provisional.',
    walk: './#walk--232_-206',
    shot: '2978385035794646',
  },
  {
    code: '060750112004000',
    image: 'claydesign',
    title: 'Clay shopfront',
    note: 'The diagonal red entrance and glazed display windows sit beneath two rows of bays.',
    id: '0014273',
    shot: '130114963208556',
  },
  {
    code: '060750112004000',
    image: 'claylettering',
    title: 'Studio windows',
    note: 'The lettering follows the shop window in a July 2025 sidewalk photograph.',
    id: '0014273',
    shot: '1345060824294526',
  },
  {
    code: '060750112004000',
    image: 'claycasements',
    title: 'Casements and rails',
    note: 'The railings stand clear of the retained photo. The inner door behind the iron gate remains unresolved.',
    id: '0089342',
    shot: '653943079740269',
  },
  {
    code: '060750112002000',
    image: 'clay1083',
    title: '1083 Clay',
    note: 'Central steps and railings replace two shallow entrances between the trees.',
    id: '0012240',
    shot: '1327852844710060',
  },
  {
    code: '060750112002000',
    image: 'wetmoreolive',
    title: 'Wetmore corner',
    note: 'The olive house steps down toward the tiled arch.',
    id: '0023952',
    shot: '864258314593996',
  },
  {
    code: '060750112002000',
    image: 'clayblue',
    title: 'Blue window band',
    note: 'A garage and a distinct entry now sit below the horizontal glazing.',
    id: '0080073',
    shot: '406578384927033',
  },
  {
    code: '060750112002000',
    image: 'powellsalon',
    title: 'Powell salon',
    note: 'The shop occupies a lower frontage next to the taller apartment house.',
    id: '0047681',
    shot: '1554437241668969',
  },
  {
    code: '060750112002000',
    image: 'powellescape',
    title: 'Powell fire escape',
    note: 'A fire escape and boarded windows sit beside the low salon.',
    id: '0019043',
    shot: '1812972492974562',
  },
  {
    code: '060750259001011',
    image: 'oxfordarches',
    title: 'Three arches',
    note: 'The tiled balcony has a triple arch above the garage and a narrow gated entrance at left.',
    id: '0037648',
    shot: '371492044175790',
  },
  {
    code: '060750259001011',
    image: 'oxfordright',
    title: 'Oxford steps',
    note: 'The brick garage and separate right-hand stair replace a cut-off facade image.',
    id: '0133265',
    shot: '874440409802867',
  },
  {
    code: '060750259001011',
    image: 'baconedge',
    title: 'Bacon and Oxford',
    note: 'The corner house has a shingle band above the entrance steps.',
    id: '0135525',
    shot: '874440409802867',
  },
  {
    code: '060750259001011',
    image: 'waylandpink',
    title: 'Wayland gables',
    note: 'Two small red gables sit above a pink garage.',
    id: '0079173',
    shot: '137800235031591',
  },
  {
    code: '060750259001011',
    image: 'cambridgegables',
    title: 'Cambridge gables',
    note: 'The paired gables and entrance replace a plain wall of apartment windows.',
    id: '0079252',
    shot: '286522879780518',
  },
  {
    code: '060750112004001',
    image: 'vjgrocery',
    title: 'V J Grocery',
    note: 'Green bays and the arched residential entry now sit over the grocery and neighboring storefronts.',
    id: '0015252',
    shot: '1601761853604658',
  },
  {
    code: '060750112004001',
    image: 'claywhite',
    title: 'White porch',
    note: 'The raised bays sit above a recessed entrance, garage and utility door.',
    id: '0057607',
    shot: '1090763954885576',
  },
  {
    code: '060750112004001',
    image: 'claysage',
    title: 'Sage arch',
    note: 'The arched recess and garage meet the sidewalk at different heights.',
    id: '0037550',
    shot: '138151515686643',
  },
  {
    code: '060750112004001',
    image: 'sprouleturret',
    title: 'Sproule Lane',
    note: 'A projecting corner bay sits over the garage. The inner door behind the gate is unresolved.',
    id: '0014401',
    shot: '878945620119611',
  },
  {
    code: '060750112004001',
    image: 'claybuff',
    title: 'Buff brick gate',
    note: 'The brick base follows the grade across three distinct openings.',
    id: '0037841',
    shot: '1506134853221968',
  },
  {
    code: '060750112002000',
    image: 'clayround',
    title: 'Clay and Mason',
    note: 'The arch opens onto a deep stair beside the garage and a curved corner bay.',
    id: '0036221',
    shot: '3182023935393209',
  },
  {
    code: '060750112002000',
    image: 'masondawson',
    title: 'Above Dawson Place',
    note: 'The principal stair is separated from the low downhill door by the gray basement wall.',
    id: '0020854',
    shot: '188670153188515',
  },
  {
    code: '060750112002000',
    image: 'dawsonsteps',
    title: 'Dawson steps',
    note: 'The narrow house has a stair beside the large window and shrubs at the alley.',
    id: '0097544',
    shot: '1505595359949265',
  },
  {
    code: '060759805011001',
    image: 'yosemitemarsh',
    title: 'Yosemite Marsh',
    note: 'The low curved restroom now stands beside the park court. The door arrangement is provisional.',
    id: '0162981',
    shot: '2592816737685153',
  },
  {
    code: '060750259001011',
    image: 'oxfordpeaks',
    title: 'Oxford twin gables',
    note: 'Two short tile gables cap the projecting upper windows above a double garage.',
    id: '0079900',
    shot: '508400227018291',
  },
  {
    code: '060750259001011',
    image: 'oxfordmint',
    title: 'Oxford mint bay',
    note: 'The stepped projection, garage and side entry follow the house across from the park.',
    id: '0066165',
    shot: '270564998090162',
  },
  {
    code: '060750259001011',
    image: 'oxfordcorner',
    title: 'Wayland corner',
    note: 'The front door and garage face Oxford. The side bay follows Wayland.',
    id: '0071166',
    shot: '206962834572255',
  },
  {
    code: '060750112002000',
    image: 'brocklebankgarage',
    title: 'Brocklebank Garage',
    note: 'A recessed drive at 1040 Sacramento replaces a brick apartment wall.',
    id: '0002020',
    shot: '1492511987909807',
  },
  {
    code: '060750112002000',
    image: 'sacramentoarch',
    title: 'Arched stair',
    note: 'Climb the steps beneath the high arch at the uphill house.',
    id: '0050113',
    shot: '1207940986765316',
  },
  {
    code: '060750112002000',
    image: 'sacramentosteps',
    title: 'Paired doors',
    note: 'A recessed flight and paired doors sit beneath the angled bays.',
    id: '0043058',
    shot: '1276085819907946',
  },
  {
    code: '060750112002000',
    image: 'powellcorner',
    title: 'Powell corner',
    note: 'A walkable portico and lower garage meet the sloping street beneath the photographed balcony.',
    id: '0009401',
    shot: '804417722746597',
  },
  {
    code: '060750112002000',
    image: 'powellgarage',
    title: '925 Powell',
    note: 'The ribbed shutters and separate pedestrian entrance face the cable tracks.',
    id: '0004361',
    shot: '2067506223778289',
  },
  {
    code: '060750112004000',
    image: 'clayroundels',
    title: 'Clay ironwork',
    note: 'Roundels mark the street gate beside the garden and garage. The middle bay extends lower.',
    id: '0030455',
    shot: '100588619545606',
  },
  {
    code: '060750112004000',
    image: 'claygrilles',
    title: 'Clay fire escape',
    note: 'Two balconies above the street gate connect by a ladder. Window bars now follow the actual openings.',
    id: '0036784',
    shot: '197754502731374',
  },
  {
    code: '060750112004000',
    image: 'claystair',
    title: 'Clay arch',
    note: 'Walk up the six steps inside the arch beside the garage.',
    id: '0098422',
    shot: '365825341857308',
  },
  {
    code: '060750112004001',
    image: 'sacramento1170',
    title: '1170 Sacramento',
    note: 'Follow the steps to the recessed gate, or walk through the two open drives beside it.',
    id: '0003110',
    shot: '1512618816572881',
  },
  {
    code: '060750112002001',
    image: 'fairmontentry',
    title: 'Fairmont Hotel',
    note: 'A curved canopy with script lettering covers the Mason arrival court. Flower boxes leave the central route open.',
    id: '0000210',
    shot: '159885549843916',
  },
  {
    code: '060750112002001',
    image: 'fairmontgarage',
    title: 'Fairmont Garage',
    note: 'Drive lanes replace windows on Powell. The low garage no longer has a duplicate tower.',
    id: '0000776',
    shot: '2601640323510075',
  },
  {
    code: '060750112002001',
    image: 'fairmonttower',
    title: 'Fairmont Tower',
    note: 'The service side on Sacramento has a roll-up shutter. The high slab stands behind a planted retaining wall along Powell.',
    id: '0003060',
    shot: '202325665578582',
  },
  {
    code: '060750112004001',
    image: 'sacramento1190',
    title: '1190 Sacramento',
    note: 'Balconies and a curved entrance canopy now face Sacramento. Service doors face Taylor.',
    id: '0073334',
    shot: '1808088603389354',
  },
  {
    code: '060750112004001',
    image: 'sacramentoarches',
    title: 'Sacramento arches',
    note: 'Three timber-framed grilles sit beneath the ornate balcony.',
    id: '0143184',
    shot: '1042422039827437',
  },
  {
    code: '060750112004001',
    image: 'taylorbuff',
    title: 'Buff twins on Taylor',
    note: 'Two canted bays rise above the basement. Climb the short flight at right to reach the paired doors.',
    id: '0058428',
    shot: '2170414129805238',
  },
  {
    code: '060750112004001',
    image: 'taylormint',
    title: 'Taylor arch',
    note: 'A flight of steps leads through the arch beside the garage. The upper door is still hidden from the street.',
    id: '0051475',
    shot: '502767995139918',
  },
  {
    code: '060750112004001',
    image: 'taylorblue',
    title: 'Blue bay on Taylor',
    note: 'The upper bay clears a separate garage and arched gate.',
    id: '0131066',
    shot: '913037145957334',
  },
  {
    code: '060750112004001',
    image: 'taylorcottage',
    title: 'Taylor cottage',
    note: 'Low gable, barred windows and a narrow street gate. The door behind the gate is still hidden.',
    id: '0084072',
    shot: '1195931270996226',
  },
  {
    code: '060750112004001',
    image: 'taylorrose',
    title: 'Rose bays on Taylor',
    note: 'Two tiers of angled bays above a dark entrance and a second red door.',
    id: '0057225',
    shot: '2659035384232770',
  },
  {
    code: '060750112004001',
    image: 'taylorgray',
    title: 'Taylor steps',
    note: 'The square bay sits above a basement beside a recessed stair you can climb.',
    id: '0082819',
    shot: '834089434310003',
  },
  {
    code: '060750112004000',
    image: 'malvinamason',
    title: '1040 Mason',
    note: 'Three upper bays flank a numbered arch on the slope. The sidewalk extends uphill and Malvina has its narrower mouth.',
    id: '0005574',
    shot: '151893160920499',
  },
  {
    code: '060750112002003',
    image: 'huntingtonpark',
    title: 'Huntington Park',
    note: 'A low tiled maintenance building stands behind the hedge. The Taylor entry now has steps. The hedge hides the door in the source, so the building remains open.',
    id: '0163816',
    shot: '674054974985832',
  },
  {
    code: '060750112002004',
    image: 'chapterhouse',
    title: 'Chapter House',
    note: 'The open passage at 1231 Sacramento runs beneath the upper rooms. You can walk through from either side.',
    id: '0000706',
    shot: '4028161213951588',
  },
  {
    code: '060750112002004',
    image: 'gracecathedral',
    title: 'Grace Cathedral',
    note: 'The California portal moved west to the crossing. Paired lancets and stone piers replace the plain rectangular openings.',
    id: '0000550',
    shot: '3289722694616698',
  },
  {
    code: '060750119012000',
    image: 'gramercy',
    title: 'Gramercy Towers',
    note: 'Lanterns and open gates lead across the patterned drive to the recessed lobby. The Pine garage roof sits far below the apartments.',
    id: '0001003',
    shot: '451673057038274',
  },
  {
    code: '060750119012000',
    image: 'masonic',
    title: 'The Masonic',
    note: 'Two rows of columns frame the glass entrance. Five clear routes lead up the stairs. The relief and terrace trees are simplified.',
    id: '0000391',
    shot: '256488829646984',
  },
  {
    code: '060750119012000',
    image: 'pinewhite',
    title: 'White apartments',
    note: 'The recessed double doors sit to the left of the garage under twin white bays.',
    id: '0049288',
    shot: '195560949263029',
  },
  {
    code: '060750119012000',
    image: 'jonesrose',
    title: 'Jones corner',
    note: 'The corner now has arched windows on both sides, a projecting entrance and separate planters.',
    id: '0013133',
    shot: '1087038613379391',
  },
  {
    code: '060750119012000',
    image: 'pinebows',
    title: 'Pale bays',
    note: 'The new stair is beside the iron driveway gate. The escape descends between two unequal bows.',
    id: '0039787',
    shot: '529206465050204',
  },
  {
    code: '060750119012000',
    image: 'pineroses',
    title: 'Raised porch',
    note: 'The working stair rises past flowering shrubs. The garage sits below the longer stack of windows.',
    id: '0037907',
    shot: '338553434506287',
  },
  {
    code: '060750119012000',
    image: 'pineblue',
    title: 'Blue apartments',
    note: 'The paint was red in 2021. The July 2025 view shows blue, a gated base and a black escape.',
    id: '0018298',
    shot: '729853316422674',
  },
  {
    code: '060750119012000',
    image: 'pineolive',
    title: 'Olive bays',
    note: 'The ironwork, cornice and lower entry are separate from the adjacent blue house.',
    id: '0023134',
    shot: '2448791408836903',
  },
  {
    code: '060750119012000',
    image: 'pinearch',
    title: 'Pine arch',
    note: 'The round transom is above a single door. Red trim and a pale escape frame the upper rooms.',
    id: '0014959',
    shot: '24196334426687590',
  },
  {
    code: '060750119012000',
    image: 'innpine',
    title: 'Nob Hill Inn',
    note: 'The domed awning sits between a rounded turret and a three-sided bay. The One Thousand Pine lettering is on the sides.',
    id: '0026817',
    shot: '1878490586044113',
  },
  {
    code: '060750119012000',
    image: 'innwing',
    title: 'West wing',
    note: 'The left bow extends down to the basement grilles. A hedge and lattice screen the window below the right bay.',
    id: '0052447',
    shot: '1122169256482744',
  },
  {
    code: '060750119012000',
    image: 'yellowcleaners',
    title: 'Pine cleaners',
    note: 'Two angled yellow bays project over a narrow shop with separate doors to either side.',
    id: '0047445',
    shot: '216018323672264',
  },
  {
    code: '060750119012000',
    image: 'glasspine',
    title: 'Glass bays',
    note: 'Two glass stacks replace the brick towers. The barred vehicle entrance sits to the right of the lobby.',
    id: '0022791',
    shot: '24050113004651577',
  },
  {
    code: '060750119021003',
    image: 'huntington',
    title: 'Huntington Hotel',
    note: 'The canopy stands on two posts. Four steps lead up to the doors. The green and gold finish follows the restoration.',
    id: '0001838',
    shot: '1738904882962377',
  },
  {
    code: '060750119021003',
    image: 'nobgate',
    title: 'Nob Hill Place',
    note: 'Two unequal iron gates, a tree, a plaque and barred windows replace the scrollwork panel. The private door remains hidden.',
    id: '0058920',
    shot: '2228237474048722',
  },
  {
    code: '060750119021003',
    image: 'californiawest',
    title: 'California lamps',
    note: 'Two lamps stand by the curb. The arch sits between six barred windows below a projecting balcony. The sidewalk behind the lamps stays clear.',
    id: '0004653',
    shot: '1447763273094262',
  },
  {
    code: '060750119021003',
    image: 'california',
    title: 'California townhouse',
    note: 'The narrow ochre house now has its own arch, three steps, upper rail and a lower front roof. The canopy belongs next door.',
    id: '0137942',
    shot: '647487567028560',
  },
  {
    code: '060750119021003',
    image: 'californialobby',
    title: 'California lobby',
    note: 'The lobby has five steps beneath a curved canopy. A permanently parked car had blocked the sidewalk beside the steps.',
    id: '0006767',
    shot: '1729841827403537',
  },
  {
    code: '060750119021003',
    image: 'pinetaylor',
    title: 'Pine at Taylor',
    note: 'The market has its awning again. Next door, a high iron gate and smaller barred entrance replace two plain doors.',
    id: '0036938',
    shot: '1783194739215417',
  },
  {
    code: '060750119021003',
    image: 'pinebays',
    title: 'Pine stair',
    note: 'The porch sits behind nine climbable steps beneath curved windows. The neighboring blue building has a separate arched gate and barred lower windows.',
    id: '0025344',
    shot: '2440390693013666',
  },
  {
    code: '060750119021003',
    image: 'pinevine',
    title: 'Pine at Vine',
    note: 'The tall lobby is behind a curved canopy, stair and two planters. The balconies are recessed below dark divided windows.',
    id: '0001845',
    shot: '1037257948395082',
  },
  {
    code: '060759803001033',
    image: 'goldman',
    title: 'Goldman Tennis Center',
    note: 'The clubhouse now faces a sunken stadium court. All 16 full courts and five mini courts have markings, nets and fenced surrounds. The entrance passed its street check. The grounds remain open for review.',
    id: '0011349',
    shot: '167877286260345',
  },
  {
    code: '060750112002002',
    image: 'club',
    title: 'Pacific-Union Club',
    note: 'The brick storefronts at Mason and Sacramento are gone. The club now has brownstone wings, a fenced garden and a formal stair.',
    id: '0001136',
    shot: '206589228393805',
  },
  {
    code: '060750112002002',
    image: 'cushman',
    title: 'Cushman sidewalk',
    note: 'The club wall used to extend into the street. The hedge and piers now sit behind the surveyed curb. The sidewalk is open from California to Sacramento. This is a recheck of the same building.',
    id: '0001136',
    shot: '615415061326059',
  },
  {
    code: '060750119021003',
    image: 'garage',
    title: 'Crocker Garage',
    note: 'Both driveways open into the first parking bay. The concrete screen, central planter and name band replace apartment windows.',
    id: '0001900',
    shot: '859010995339378',
  },
]
const num = (n: number) => n.toLocaleString('en-US')
function el<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}
function node(tag: string, text: string) {
  const s = document.createElement(tag)
  s.textContent = text
  return s
}
function link(text: string, url: string) {
  const a = document.createElement('a')
  a.textContent = text
  a.href = url
  return a
}
const search = el<HTMLInputElement>('search'),
  area = el<HTMLSelectElement>('district'),
  status = el<HTMLSelectElement>('status')
const prev = el<HTMLButtonElement>('prev'),
  next = el<HTMLButtonElement>('next')
async function start() {
  const [streets, geo, sites] = await Promise.all([
    loadIndex<Streets>('streets'),
    loadIndex<Geography>('blocks'),
    loadIndex<Sites>('sites'),
  ])
  const { blocks, counts, total } = auditBlocks(streets, geo, {
    verified: verifiedStreet,
    obstructed,
    inspected,
    differences,
  })
  const properties = attachSites(blocks, sites)
  const complete = (b: AuditBlock) => !reviews[b.code] && signedOff(b, signoffs)
  const all = [...blocks.values()].sort(
    (a, b) => b.passed - a.passed || b.checked - a.checked || a.code.localeCompare(b.code),
  )
  const boundary = all.filter((b) => b.code.startsWith('06081'))
  const withoutBuildings = all.filter((b) => !b.rows.length)
  const parkPasses = [...properties.values()].filter((parts) => parts.every(complete)).length
  const nodes = Object.entries(sites.nodes)
  const unassigned = nodes.filter(([, n]) => !n.blocks.length)
  const discrepancy = (id: string) => sites.nodes[id].status === 'discrepancy'
  const summary = el('curb-summary')
  summary.textContent =
    num(nodes.filter(([id]) => discrepancy(id)).length) +
    ' of ' +
    num(nodes.length) +
    ' street nodes have a measured curb discrepancy. ' +
    num(unassigned.length) +
    ' have no SF land block within 21 m. These measurements do not verify a street view.'
  function corner(id: string) {
    const n = sites.nodes[id]
    const a = link('', './#walk-' + n.at.join('_'))
    a.className = 'row'
    const name = node('span', n.streets)
    name.append(node('small', 'City node ' + id))
    const status = node('span', curbStatus[n.status] + ' ↗')
    if (discrepancy(id)) status.className = 'mismatch'
    a.append(name, status)
    return a
  }
  el('unassigned').append(...unassigned.map(([id]) => corner(id)))
  const stats: [string, string][] = [
    ['Buildings with five checks', num(counts.verified) + ' / ' + num(total)],
    ['Street checks outstanding', num(total - counts.verified)],
    ['Views blocked', num(counts.blocked)],
    ['Overhead only', num(counts.overhead)],
    ['Park records signed off', num(parkPasses) + ' / ' + num(properties.size)],
    ['Blocks signed off', num(all.filter(complete).length) + ' / ' + num(all.length)],
  ]
  for (const [title, count] of stats) {
    const box = node('div', title)
    box.prepend(node('strong', count))
    el('totals').append(box)
  }
  el('rule').textContent =
    ((counts.verified * 100) / total).toFixed(4) +
    '% of buildings verified · ' +
    (counts.verified - 1086).toLocaleString('en-US', { signDisplay: 'always' }) +
    ' since the 1,086 baseline · How blocks are counted'
  el('region').textContent =
    num(Object.keys(sites.land).length) +
    ' San Francisco blocks contain land, including ' +
    num(withoutBuildings.length) +
    ' with no game buildings. ' +
    num(all.filter((b) => b.land === null).length) +
    ' are beyond the terrain. The tracker retains ' +
    num(all.filter((b) => b.code.startsWith('06075') && b.land === undefined).length) +
    ' SF blocks with a footprint but no recorded land area, plus ' +
    num(boundary.length) +
    ' San Mateo County blocks with ' +
    num(boundary.reduce((n, b) => n + b.rows.length, 0)) +
    ' buildings. Blocks with five checks for every building · ' +
    num(all.filter((b) => b.rows.length && b.rows.length === b.passed).length)
  const queues = new Map(all.map((b) => [b.code, reviewQueue(b, complete(b))]))
  for (const [value, title] of [
    ['perimeter', 'Buildings passed, block open'],
    ['near', '1–2 buildings left'],
  ]) {
    const count = all.filter((b) => queues.get(b.code) === value).length
    status.add(new Option(title + ' · ' + num(count) + ' blocks', value))
  }
  const initial = new URLSearchParams(location.search).get('queue')
  if (initial === 'perimeter' || initial === 'near') status.value = initial
  status.add(new Option('Park property · ' + num(all.filter((b) => b.parks?.length).length) + ' blocks', 'park'))
  status.add(
    new Option('Curb mismatch · ' + num(all.filter((b) => b.nodes?.some(discrepancy)).length) + ' blocks', 'curb'),
  )
  status.add(new Option('No game buildings · ' + num(withoutBuildings.length) + ' blocks', 'empty'))
  status.add(new Option('Outside terrain · ' + num(all.filter((b) => b.land === null).length) + ' blocks', 'outside'))
  for (const district of [...streets.districts].sort()) area.add(new Option(district, district))
  for (const [key, label] of Object.entries(labels))
    status.add(new Option(label + ' · ' + num(counts[key as keyof typeof labels]), key))
  let page = 0
  const size = 10
  let selected = location.hash.slice(1) || changes[0].code
  let list: AuditBlock[] = []
  let shownBlock = ''
  function render() {
    const block = list.find((b) => b.code === selected)
    const results = el('results'),
      rows = el('buildings')
    rows.replaceChildren()
    results.replaceChildren()
    el('sites').replaceChildren()
    el('corners').replaceChildren()
    el('found').textContent = num(list.length) + (list.length === 1 ? ' matching block' : ' matching blocks')
    prev.disabled = !page
    next.disabled = (page + 1) * size >= list.length
    for (const b of list.slice(page * size, (page + 1) * size)) {
      const button = document.createElement('button')
      button.className = 'row'
      button.setAttribute('aria-pressed', String(b.code === selected))
      const detail = node('span', '')
      const streets = [...new Set(b.rows.map((r) => r.street))]
      if (!streets.length) streets.push(...(b.parks ?? []).map((p) => p.name))
      if (!streets.length) streets.push(b.land ? 'Land without game buildings' : 'Outside terrain')
      detail.append(
        node('b', streets.slice(0, 2).join(' · ') + (streets.length > 2 ? ' …' : '')),
        node(
          'small',
          b.code + ' · ' + (b.code.startsWith('06081') ? 'San Mateo County' : (b.rows[0]?.district ?? 'San Francisco')),
        ),
      )
      button.append(
        detail,
        node('span', b.rows.length ? b.passed + ' / ' + b.rows.length : complete(b) ? 'Signed off' : 'Open'),
      )
      button.onclick = () => {
        selected = b.code
        render()
      }
      results.append(button)
    }
    el('selected').textContent = block ? 'Block ' + selected : 'No matching blocks'
    el('summary').textContent = block
      ? (block.rows.length
          ? block.passed +
            ' of ' +
            block.rows.length +
            ' buildings passed · ' +
            block.checked +
            ' with a street comparison · '
          : 'No game buildings · ') + (complete(block) ? 'Signed off' : 'Block open')
      : 'Try another street or clear the filters.'
    if (!block) return
    const url = new URL(location.href)
    url.hash = selected
    if (status.value === 'perimeter' || status.value === 'near') url.searchParams.set('queue', status.value)
    else url.searchParams.delete('queue')
    history.replaceState(null, '', url)
    if (shownBlock !== selected) {
      const comparison = changes.find((c) => c.code === selected)
      if (comparison) show(comparison)
    }
    if (block.nodes?.length) {
      const count = block.nodes.filter(discrepancy).length
      const details = node('details', '')
      details.append(
        node(
          'summary',
          'Nearby street nodes · ' + block.nodes.length + ' checked for curb geometry · ' + count + ' mismatches',
        ),
      )
      details.append(...block.nodes.map(corner))
      el('corners').append(details)
    }
    const panel = el('sites')
    const review = reviews[block.code]
    if (review) {
      panel.append(
        node('b', review.name),
        node('p', review.checked),
        node('p', 'Still open · ' + review.open),
        link('Street evidence ↗', review.evidence),
      )
      if (review.place) panel.append(link('Explore in 3D ↗', './#' + review.place))
    }
    if (block.land === null) panel.append(node('p', 'Outside the playable terrain. Retained for review.'))
    else if (block.land === undefined && block.code.startsWith('06075'))
      panel.append(node('p', 'No Census land area. Check the mapped footprint against the shoreline.'))
    else if (!block.rows.length && block.land) panel.append(link('Visit block ↗', './#walk-' + block.land.join('_')))
    for (const park of block.parks ?? []) {
      const label = park.name + ' · ' + (park.area < 1 ? '<1' : num(Math.round(park.area))) + ' m² in block'
      panel.append(park.at ? link(label + ' ↗', './#walk-' + park.at.join('_')) : node('p', label))
    }

    for (const r of block.rows) {
      const a = link('', './survey.html#' + r.segment + '/' + r.id)
      a.className = 'row'
      const detail = node('span', '')
      detail.append(node('b', r.street + ' · ' + r.side), node('small', 'Building ' + r.id))
      const state = node('span', labels[r.status] + ' ↗')
      state.className = r.status
      a.append(detail, state)
      rows.append(a)
    }
    rows.scrollTop = 0
  }
  function filter() {
    const q = search.value.trim().toUpperCase()
    list = all.filter((b) => {
      const state = status.value
      if (
        ((state === 'perimeter' || state === 'near') && queues.get(b.code) !== state) ||
        (state === 'empty' && b.rows.length) ||
        (state === 'curb' && !b.nodes?.some(discrepancy)) ||
        (state === 'park' && !b.parks?.length) ||
        (state === 'outside' && b.land !== null)
      )
        return false
      const match =
        !q ||
        b.code.includes(q) ||
        b.nodes?.some((id) => id === q || sites.nodes[id].streets.includes(q)) ||
        reviews[b.code]?.name.toUpperCase().includes(q) ||
        b.parks?.some((p) => p.name.toUpperCase().includes(q))
      const byBuilding = Object.hasOwn(labels, state)
      if (!b.rows.length) return !byBuilding && !area.value && match
      return b.rows.some(
        (r) =>
          (!area.value || r.district === area.value) &&
          (!byBuilding || r.status === state) &&
          (match || r.id.includes(q) || r.street.toUpperCase().includes(q)),
      )
    })
    const index = list.findIndex((b) => b.code === selected)
    page = index < 0 ? 0 : Math.floor(index / size)
    if (index < 0) selected = list[0]?.code ?? ''
    render()
  }
  function show(c: (typeof changes)[number]) {
    shownBlock = c.code
    el('title').textContent = c.title
    el('change').textContent = c.note
    for (const side of ['before', 'after']) {
      const url = './audit/changes/' + c.image + '-' + side + '.png'
      el<HTMLImageElement>(side).src = url
      el<HTMLAnchorElement>(side + '-full').href = url
    }
    const r = blocks.get(c.code)!.rows.find((b) => b.id === c.id)
    el('actions').replaceChildren(
      r ? link('Survey record', './survey.html#' + r.segment + '/' + r.id) : link('Walk here', c.walk!),
      c.plan
        ? link(c.code === '060750254023006' ? 'City stall plan ↗' : 'Stairway photos ↗', c.plan)
        : link('Street photo ↗', 'https://www.mapillary.com/app/?pKey=' + c.shot),
    )
    if (c.code === '060750254023006')
      el('actions').append(link('Explore market ↗', './#alemany-market'))
    if (c.image === 'goldman') el('actions').append(link('Explore courts ↗', './#goldman-tennis'))
    const choices = el('switches')
    for (const button of choices.children)
      button.setAttribute('aria-pressed', String(button.getAttribute('data-view') === c.image))
    // Scroll only the list. Selecting a block must not move the whole page.
    const active = choices.querySelector('button[aria-pressed="true"]')
    if (active) {
      const bounds = choices.getBoundingClientRect()
      const item = active.getBoundingClientRect()
      if (item.top < bounds.top || item.bottom > bounds.bottom)
        choices.scrollTop += item.top - bounds.top - (bounds.height - item.height) / 2
    }
  }
  for (const c of changes) {
    const b = document.createElement('button')
    b.dataset.view = c.image
    b.textContent = c.title
    b.onclick = () => {
      if (!list.some((block) => block.code === c.code)) search.value = area.value = status.value = ''
      selected = c.code
      show(c)
      filter()
    }
    el('switches').append(b)
  }
  for (const input of [search, area, status]) input.oninput = filter
  for (const b of [prev, next])
    b.onclick = () => {
      page += b === prev ? -1 : 1
      selected = list[page * size].code
      render()
      el('results').scrollTop = 0
    }
  el('message').hidden = true
  document.querySelector('main')!.hidden = false
  show(changes.find((c) => c.code === selected) ?? changes[0])
  filter()
}
void start().catch((e) => {
  el('message').textContent = 'Cannot load the block inventory. ' + e.message
})
