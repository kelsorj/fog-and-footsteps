import { Wall, roof, type Batch, type Point } from './geometry'
import { railing, shrub, ridge } from './houseDetails'

// Country Club at Huntington, Mapillary 425457578485430. Relative heights
// and colours estimated from the street. Preserve the measured footprint.
export function countryClubFront(b: Batch, p: Point[], base: number, top: number, near: boolean) {
  const trim = 0xeeeae2
  const rear: Point = [-8570.38,5575]
  const upper = [p[0],p[1],p[2],rear]
  roof(b,upper,top+1.42,0x635e5b,'roof')
  for (let i=0; i<4; i++) {
    const w = new Wall(b,...upper[i],...upper[(i+1)%4])
    w.face('flat',0xb5b2af,0,top,w.len,1.42)
    w.ledge(0x514e4b,w.len/2,top+1.42,w.len+0.38,0.16,0.55,0.16)
  }
  for (const i of [0,4,5,6,7,8]) {
    const w = new Wall(b,...p[i],...p[(i+1)%p.length])
    const h = i === 0 ? top+1.42 : top
    w.face('flat',i === 0 ? 0xb5b2af : 0xa29b94,0,base,w.len,top-base)
    if (i !== 0) w.ledge(0x534c45,w.len/2,h,w.len,0.18,0.85,0.25)
    if (i === 0 && near) {
      for (let y=h-3.2; y<h; y+=0.18)
        w.face('flat',0x807f80,0,y,w.len,0.016,0.03)
      shrub(w,0.65,1.2,3.9)
    }
    if (i === 6) {
      w.face('flat',0x995e48,0,base,w.len,top-base-3.6,0.02)
      if (near) {
        for (let y=top-3.68;y>base;y-=0.09) w.face('flat',0xc5a894,0,y,w.len,0.012,0.04)
        for (const u of [0.1,5]) shrub(w,u,1.1,3.5)
      }
    }
    if (i !== 0 && i !== 4 && i !== 6) continue
    const width = i===6 ? 3.25 : 1.88
    const height = i===4 ? 2.27 : 1.35
    for (const center of i===0 ? [2.65,6.7] : [i===4 ? 1.14 : 2.68]) {
      if (i===0) {
        const [gx,,gz] = w.pt(center,0)
        const grade = b.at(gx,gz)
        w.face('flat',0x655f5c,center-1.64,grade-0.38,3.28,3.04,0.04)
        w.face('flat',0xe6e2da,center-1.55,grade-0.38,3.1,2.95,0.06)
        if (near) {
          for (let j=0;j<4;j++) {
            w.face('flat',0x575350,center-1.42+j*0.76,grade+2.12,0.55,0.22,0.08)
            w.face('flat',0xb0aaa0,center-1.55,grade+0.52+j*0.49,3.1,0.024,0.08)
          }
          for(const offset of [-1.33,0.94])
            w.face('flat',0x32373a,center+offset,h-2.1,0.39,1.6,0.06)
        }
      }
      const x=center-width/2, y=h-height-0.57
      w.face('flat',trim,x,y,width,height,0.07)
      w.face('flat',0x38424d,x+0.09,y+0.09,width-0.18,height-0.18,0.09)
      if (near) {
        for(let j=1;j<4;j++) w.face('flat',trim,x+j*width/4,y,0.045,height,0.11)
        w.face('flat',trim,x,y+height/2,width,0.035,0.12)
        w.ledge(trim,center,y-0.06,width+0.12,0.11,0.24,0.12)
      }
    }
  }
}

type Side = -1 | 1
type PairStyle = 'balcony' | 'cream' | 'gable' | 'peach' | 'porch'

// The survey car carried four cameras and its recorded positions trail
// the car by most of a house. Footprints were matched by the wide gap
// north of 0050524, the tall 0061902 and the Huntington corner, not by
// the centre of each frame. 1145074729252501 looks south, so the blue
// gable and the peach house stand across the street from this block.
// Each entry names the first corner of the wall that faces the street.
export const pairedFronts: Record<string, [number, PairStyle]> = {
  '0039573': [-8628.8, 'balcony'],
  '0080012': [-8677.11, 'cream'],
  '0069979': [-8619.59, 'gable'],
  '0087392': [-8609.56, 'peach'],
  '0059766': [-8684.38, 'porch'],
}

// Country Club Drive frontages, Mapillary 752831168603034,
// 926829021224446, 1145074729252501 and 836920153839649. Keep the
// original side walls and roof heights.
export function pairedGarageFront(w: Wall, base: number, top: number, near: boolean, style: PairStyle) {
  const balcony = style === 'balcony'
  const gable = style === 'gable'
  const peach = style === 'peach'
  const porchHouse = style === 'porch'
  const ivory = 0xe7e3dc
  const blue = 0x354463
  const wall = balcony ? 0xbbbdbc : peach ? 0xe1c1ad : porchHouse ? 0xc4bfb1 : 0xe3dbcc
  const mid = w.len / 2
  w.face('flat',wall,0,base,w.len,top-base)
  w.ledge(0x59493e,mid,top,w.len+0.34,0.21,0.98,0.38)
  w.ledge(balcony ? blue : ivory,mid,top-2.88,w.len,0.18,0.64,0.28)
  if (gable) {
    const center = mid / 2
    w.face('flat',0x7c999f,0,top-2.86,w.len,2.86,0.02)
    if (near) for (let j=1;j<19;j++)
      w.face('flat',0x607c84,0,top-j*0.15,w.len,0.018,0.035)
    const peak = w.pt(center,top+1.33,0.28)
    const left = w.pt(0,top,0.28), right = w.pt(mid,top,0.28)
    w.b.triangle('flat',ivory,left,right,peak)
    for (const edge of [left,right]) w.b.rod(0x6f7371,edge,peak,0.13)
    w.face('flat',0x5b7379,center-0.2,top+0.46,0.4,0.4,0.31)
  }
  for (const side of [-1,1]) {
    const u = mid + side * w.len * 0.226
    const door = balcony ? 2.97 : 3.1
    const finish = gable ? 0xe3ebec : peach ? 0xdbc7af : balcony ? 0x898687 : 0xcac3b8
    w.face('flat',0x4f4c49,u-door/2-0.09,base,door+0.18,top-base-3.08,0.03)
    w.face('flat',finish,u-door/2,base,door,top-base-3.18,0.05)
    if (near) for (let i=0;i<4;i++) {
      w.face('flat',0x746e67,u-door/2,top-3.68-i*0.49,door,0.025,0.07)
      if (!balcony && !peach) w.face('flat',0x3b3c42,u-door/2+0.11+i*door/4,top-3.59,0.55,0.29,0.08)
    }
    const porch = balcony && side===1
    const height = porch ? 2.26 : 1.65
    w.face('flat',ivory,u-1.26,top-0.43-height,2.52,height,0.06)
    w.face('flat',0x63717d,u-1.17,top-0.34-height,2.34,height-0.18,0.08)
    for (const dx of [-0.64,0.64]) w.face('flat',ivory,u+dx,top-height-0.43,0.06,height,0.1)
    if (gable) {
      w.ledge(ivory,u,top-2.12,2.86,0.09,0.3,0.14)
      w.ledge(ivory,u,top-0.39,2.86,0.11,0.32,0.14)
      w.face('flat',0x4e747b,u-0.04,base,0.08,top-base-3.18,0.1)
    } else if (porchHouse && side===1) {
      for (const x of [-1.64,1.64]) w.ledge(ivory,u+x,top-1.45,0.12,2.9,0.15,0.44)
      w.ledge(ivory,u,top-2.31,3.38,0.48,0.22,0.44)
    } else if (porch) {
      w.ledge(blue,u,top-2.78,3.8,0.18,1.18,0.55)
      for (const dx of [-1.76,1.76]) w.ledge(blue,u+dx,top-1.42,0.12,2.8,0.12,1.06)
      if (near) railing(w,u,top-2.69,3.54,1.06,blue)
    } else if (near) {
      for (const dx of [-1.64,1.26]) w.face('flat',balcony ? blue : 0xb2aba4,u+dx,top-2.08,0.38,1.65,0.1)
    }
  }
}

// A recessed entrance porch in the garage storey.
export type Porch = {
  // Where it starts and ends along the wall, how deep it goes, and how far its
  // head lies below the upper floor.
  open: [number, number, number, number]
  // Its inner walls and its floor where they differ from the garage storey.
  wall?: number
  floor?: number
  // Height of that floor above the ground, with steps up to it inside the porch.
  rise?: number
  // Front door in the back wall: centre and colour.
  door?: [number, number]
  // Colour of the posts and rails.
  paint?: number
  // Posts in the opening: centre and width.
  posts?: [number, number][]
  // Low walls across the opening: start, end, height, and a colour of their own.
  sills?: [number, number, number, number?][]
  // Crossed rails: start, end, foot above the ground and height.
  rails?: [number, number, number, number][]
  // An iron gate: start, end and colour.
  gate?: [number, number, number]
  // Radius of its rounded corners, or the rise of a round head where that is
  // more than a third of the width.
  arch?: number
}

export type RowFront = {
  wall: number
  trim: number
  door: number
  frame?: number
  // Colour of the glazed row across each garage door.
  lights?: number
  // Bars that divide each garage door: columns, rows, the row that is glazed
  // where it is not the top one, and the colour of the bars.
  grid?: [number, number, number?, number?]
  // A lone garage door under one half.
  single?: Side
  // Each garage door is a two-car door, or with 2 a pair of doors side by side.
  double?: true | 2
  // Half whose upper floor overhangs the garage. Zero overhangs both.
  bay?: Side | 0
  // Zero spans the whole front.
  gable?: Side | 0
  // Half that stops short of the roof line under a hipped roof. A wall of
  // its own has the taller part past its first corner, or with -1 past its last.
  wing?: Side
  // How far the eave of the wing lies below the roof line: 0.86 m unless given.
  eave?: number
  // Depth of the hip at the outer end of the wing's roof where another wall
  // takes the roof on: that wall's own slope round a corner, zero in a line.
  // The roof of a low part that slopes is hipped this far in at its free ends.
  // Zero beside a taller half closes the free end with a gable wall.
  turn?: number
  // A hipped roof across the whole front, or over one half beside a wing.
  hip?: true | Side
  // The end of a low hip that stops square against a taller block, or with
  // zero a roof whose two ends are upright gables.
  flush?: Side | 0
  end?: number
  tile?: number
  // Roof edge where it differs from the trim.
  fascia?: number
  // Garage storey where brick or paint differs from the wall above.
  lower?: number
  // Overhanging bay where it differs from the wall.
  upper?: number
  // Width and height of the left and right upper windows.
  windows: [[number, number], [number, number]]
  glass?: number
  shutters?: number
  shelf?: Side
  // Balcony before one window, or zero for a posted gallery across the front.
  // White rails are braced, painted ones plain.
  rail?: Side | 0
  iron?: number
  brick?: number
  plants?: number[]
  // Height of a taller block behind the eave.
  drop?: number
  // A narrow wall drawn as one half, with or without its garage.
  solo?: true
  // False for a wall without a garage, or the width of a door that is not the usual one.
  garage?: false | number
  // Front door in a recessed porch on the half without a garage.
  entry?: number
  // The front door stands at this end of its half, with the windows beside it.
  porch?: Side
  porches?: Porch[]
  // Steps in this colour up to a front door raised above the street.
  steps?: number
  // Centre of the garage doors, measured from the first corner of the wall,
  // where they are not under the middle of their half.
  at?: number
  // Further windows: the centre from the first corner, the sill below the
  // eave, the width and the height.
  // The last value puts a shutter on that side.
  more?: [number, number, number, number, Side?][]
  // Instead of a roof, a deck this deep behind a screen in this colour. The
  // taller part of the house begins at the far end of the wall.
  terrace?: [number, number]
  // The last metres of a plain wall, or with a negative length the first, and
  // how far they stop below the rest: the side of a low room. A third number
  // finishes the low part with a roof edge and a flat roof this deep, or with
  // a slope a tiled one that climbs so far.
  cut?: [number, number, number?]
  // Steps up to the front door where there are more than five.
  climb?: number
  // A metal awning in this colour over the window of the bay, or of a solo wall.
  awning?: number
  // The window on this half stands out from the wall as a canted box.
  oriel?: Side
  // A balcony at the upper floor apart from any window: its centre from the
  // first corner, its width and colour, and whether the rails are crossed.
  balcony?: [number, number, number, boolean?]
  // How far a hipped roof runs on past the two ends of the wall, over the
  // parts of the front that stand back from it.
  spread?: [number, number]
  // Centres of small gables along the eave of a hipped roof.
  brows?: number[]
  // Stretches of the wall in another finish: start, length and colour. With 1
  // the garage storey alone has it, with -1 the upper one.
  panels?: [number, number, number, Side?][]
  // A board fence with a lattice top in line with the wall: where it starts
  // and ends, measured from the first corner, and its colour.
  fence?: [number, number, number]
  // A flat slab over the front door: its centre, width and distance below the
  // roof line, and where the first of four rods up to the eave stands. The
  // door stands under its middle.
  canopy?: [number, number, number, number?]
  // Distance between the two windows on each half, zero for a half with one.
  pair?: [number, number]
  // The window on this half has no shutters.
  plain?: Side
  // The balcony repeats before the other window.
  twin?: true
  // The hipped roof rises steeply from the eave, as a mansard does.
  steep?: true
  // Windows of a third storey in the taller block: one centred, or one over
  // each half, or none for a blank wall. Under a steep roof they stand out
  // of the slope as dormers.
  third?: [number, number][]
  // The third storey opens onto a balcony the width of the house, or of one
  // half. An open one has a rail alone, with no posts up to the roof.
  deck?: true | Side
  open?: true
  // The third storey has a gable of its own over this half, or with zero a
  // narrower one over the middle.
  crown?: Side | 0
  // How far a steep roof climbs where the taller block shows above it.
  slope?: number
  // Under a steep roof, a gable this wide and high whose sides break as those
  // of a barn do, in place of the dormers.
  barn?: [number, number]
  // The taller half beside a wing has one storey more than the wing: the
  // window between its garage storey and its top one. The floors are counted
  // from the eave of the wing.
  tower?: [number, number]
  // A low wall in this colour along the half without a garage.
  planter?: number
  // Each half has its own gable, or one half has its own before the gable
  // across the front.
  gables?: true | Side
  // An iron gate closes the entry tunnel on the half without a garage.
  gate?: number
  // No window over this half, or with zero over either.
  blank?: Side | 0
  // How far the upper floor lies below the eave: 2.96 m unless given. A house
  // of one storey has only the depth of its door heads here.
  storey?: number
  // Window frames where they differ from the trim.
  sash?: number
  // Blocks of this colour up both edges of the upper wall, or of its bay or jut alone.
  quoins?: number
  // A boarded balcony front in this colour across the house under the
  // upper windows, with slim posts up to the eave.
  band?: number
  // A window this wide and high where the half without a garage was made
  // into a room, over a low wall in the third colour where one is given.
  room?: [number, number, number?]
  // A boarded apron in this colour under each window, from the floor line
  // up to the sill.
  apron?: number
  // The taller block behind the eave where it differs from the wall.
  block?: number
  // Rise of a gable over one half, 1.25 m unless given, or of a steep roof.
  rise?: number
  // Gable edges where they differ from the trim.
  rake?: number
  // Centre of the upper window of each half where it is not under the middle.
  mid?: [number, number]
  // Curved pediments standing on the eave: centre, width, rise, and how far
  // they stand above the roof line where the eave is raised.
  arches?: [number, number, number, number?][]
  // A gable along the eave that fills no half exactly: centre, width and rise.
  peak?: [number, number, number]
  // Chimneys: centre, width, how far the front face stands out from the wall,
  // or with a negative number back on the roof, the foot above the upper
  // floor, the head above the roof line, and the width there if it tapers.
  stacks?: [number, number, number, number, number, number?][]
  // The chimneys where they differ from the wall.
  flue?: number
  // Steps in this colour climb through the low part of the wall, behind the
  // gate where one is given. The front door is at the far end, a storey up.
  pass?: number
  // That passage has no wall across it, only the steps.
  inset?: true
  // The gate or passage has a rounded head.
  arched?: true
  // Plain doors: centre, colour and the steps up to each, none at the level of
  // the garage.
  doors?: [number, number, number?][]
  // A balcony between two lattice screens that reach up to the eave: centre,
  // width and colour.
  lattice?: [number, number, number]
  // A rounded corner of glass blocks where the upper floor steps forward: the
  // place of the step, how far the curve runs along the wall, negative toward
  // the first corner, and how far it comes forward. A plain one has no glass.
  drum?: [number, number, number, true?]
  // A flat roof stands behind a wall this high above the eave.
  parapet?: number
  // The awning shades this half, which is no bay, or with zero both.
  shade?: Side | 0
  // No edge of a flat roof: a gabled one of its own stands over the wall. With
  // a drop, nothing taller stands right behind the eave.
  bare?: true
  // Height of the ridge of a hipped roof over its eave: 1.1 m unless given.
  pitch?: number
  // A drawn blind in this colour behind the upper windows.
  blind?: number
  // The side of this taller part over a low roof past its first corner, or
  // with a negative depth past its last: how deep it is and how far down it
  // shows.
  flank?: [number, number]
  // A gabled roof from one point along the wall to another, this deep and
  // high, its eave so far below the roof line. The ridge runs back from the
  // wall, or along it if the sixth value is true. The seventh is how far the
  // gable stands in front of the wall, or with a negative value behind it.
  saddle?: [number, number, number, number, number, boolean?, number?]
  // Tiled slopes that fall along the wall, as the long side of an uneven gable:
  // one end and its drop below the roof line, the other end and its drop, how
  // deep they run back, and how far they begin in front of the wall or behind.
  slopes?: [number, number, number, number, number, number?][]
  // Fences in front of the wall: start, end, colour, distance from the wall
  // and height. Low ones are of pickets, high ones of boards, or plain walls if
  // they have the colour of the house.
  fences?: [number, number, number, number, number][]
  // Clipped hedges in front of the wall: start, end, distance and height.
  hedges?: [number, number, number, number][]
  // Courses of boards or scored lines across the upper floor: their spacing
  // and colour, on both halves or one.
  courses?: [number, number, Side?]
  // Scored lines across part of the wall from the eave to the ground: start,
  // length, spacing and colour.
  joints?: [number, number, number, number][]
  // A band along the floor line of the upper storey: colour and height.
  belt?: [number, number]
  // The rails of a gallery or posted balcony are level, without braces.
  level?: true
  // The balcony of this half has posts up to the eave.
  posts?: Side
  // Columns of corner blocks where they do not edge the two halves.
  blocks?: number[]
  // The wall runs on across a step in the footprint, or a part of it stands
  // forward: start, end, how deep the block goes back and how far forward, and
  // for a low wall how far it stops below the roof line.
  fill?: [number, number, number, number, number?][]
  // Part of the upper floor overhangs the garage storey: its start and end, and
  // whether a pair of brackets carries it.
  jut?: [number, number, true?]
  // The footprint follows an upper floor that overhangs the garage storey by
  // this much: nothing of the wall stands below that floor but what `fill` puts there.
  hung?: number
  // Width of the shutters, 0.36 m unless given.
  leaf?: number
  // The garage opening has a rounded head: how far down its sides the curve starts.
  vault?: number
  // Openings with a round head: centre, foot below the roof line, width, height,
  // rise of the head, colour, the colour of the rim and how far out. One over
  // another stands in front of it unless its own place is given.
  rounds?: [number, number, number, number, number, number, number?, number?][]
  // Plaster garlands: centre, height above the roof line and colour.
  swags?: [number, number, number][]
  // Solid pieces on or behind the wall: start, end, foot below the roof line,
  // height, how far the face stands out, colour, and how deep the piece is
  // where it does not reach back to the wall.
  slabs?: [number, number, number, number, number, number, number?][]
  // Roofs that slope on all four sides to a flat top: start, end, the eave
  // below the roof line, the rise, how far the slopes lean in, and how far the
  // eave stands before and behind the wall. The side named last, -1 or 1, is
  // upright against a taller part.
  mansards?: [number, number, number, number, number, number, number, Side?][]
  // Round and oval ornaments: centre, its height over the roof line, half the
  // width, half the height, how far out, colour and the colour of the rim.
  discs?: [number, number, number, number, number, number, number?][]
  // Grooves between upright boards: start, end, spacing, colour, foot below the
  // roof line, height and how far out.
  battens?: [number, number, number, number, number, number, number][]
  // Raking posts and timbers: one end and its depth below the roof line, the
  // other end and its depth, how far out, colour and thickness. An eighth
  // number sets how far out the other end is, for a coping that runs back.
  struts?: [number, number, number, number, number, number, number, number?][]
  // Round stair turrets under a cone of tiles: centre along the wall and out
  // from it, radius, drop from the roof line to the eave, rise of the cone,
  // wall, and half width, sill and spring of an arched doorway.
  turrets?: [number, number, number, number, number, number, [number, number, number]?][]
  // The upper floor is the face of a barn roof: centre, half its width at the
  // floor and at the break, height of the break above the floor, and of the
  // ridge above the roof line.
  gambrel?: [number, number, number, number, number]
  // A third storey set back on the roof: start, end, how far back its front
  // stands, its depth and its height above the eave, and where the sides of
  // the house are not square to its front, how far they drift along it per
  // metre back. Its windows are `third`.
  attic?: [number, number, number, number, number, number?]
  // Height of the ridge of a hipped roof over that third storey, which is flat
  // without it.
  crest?: number
  // Rise of a gable toward the street over that third storey, in place of a hip.
  loft?: number
  // Steps that climb back beside the house to a front door in the wall across
  // their head: start and end along the wall, colour, and how far behind the
  // front the foot of the flight is, 0.4 m unless given. A fifth number is the
  // paint of the side of the house where the front has another.
  alley?: [number, number, number, number?, number?]
}

// Fronts seen beside or behind the centre of the lead photographs.
// 0057721 and 0055282 from 752831168603034 and 288760992901974,
// 0057223 from 912726276240823, 0050410 from 766961440683510.
// The rest of the west row follows the right camera frames in order,
// north to south: 836920153839649, 912726276240823, 2418485021631119,
// 1144132716059861, 2817458155170920, 2833996580185854, 177188434261201,
// 1117759962023235, 766530457556198, 2864445773809554, 926829021224446,
// 1172368583214648, 235209995026994 and 798827614350619.
// South row, west to east: 1456538754682266, 740249819974549,
// 288760992901974 and the rear camera frame 935054210587963.
// North arc, west to east: 806048770307695, 179220380729114,
// 2948399818737474, 295533715573475, 1950075641821154, 484833989327374,
// 515550526519742, 2952987254950151, 1398467563851025 and 487695552428799.
// Inner street, left camera. West side, south to north: 1212118002540233,
// 1641094719428274, 2944629995858326, 679369109482179, 4059022134120121,
// 305131224424620, 1765673026947699, 172041391374896 and 2506595799486339.
// Inner arc, west to east: 2845796432397054, 958257014713254, 468245577760041,
// 1170054046858298, 451682122562740, 576253686671274, 826949448178067,
// 187883276488306, 1830060073830455, 850739922197017 and 131912238923846.
// South side, east to west: 168839785134783, 116905940429768,
// 1216286162161566 and 195489629071141. The houses round the south bend
// come from the front camera: 487530939160972, 757096945003195 and
// 452772052452080, and from 736316520398158 looking south.
export const rowFronts: Record<string, [number, RowFront]> = {
  '0057721': [-8618.95, {
    wall: 0xb7afab, trim: 0xefebe5, door: 0xe6e2dc, end: 0xd2cdc8, tile: 0x6d6864, brick: 0x8c4a3d,
    bay: 1, gable: 1, shelf: -1, windows: [[1.7, 1.45], [2.5, 1.5]], plants: [0.6, 4.3],
  }],
  '0055282': [-8608.54, {
    wall: 0xbab29f, trim: 0xe6dfcb, door: 0xe3dcc6, brick: 0x8c4a3d,
    bay: 1, shelf: -1, windows: [[2.2, 1.45], [2.5, 1.5]], plants: [4.15, 7.9],
  }],
  '0057223': [-8691.07, {
    wall: 0xd7d0bf, trim: 0x7c5b45, door: 0xbfa080, lights: 0x2b2a2e, glass: 0x454750,
    bay: -1, shelf: 1, windows: [[2.8, 1.6], [2.1, 1.45]], plants: [0.35, 4.3],
  }],
  '0050410': [-8674.34, {
    wall: 0xb1aaa0, trim: 0xddd8ce, door: 0xd9d2c2, lights: 0x3a3d44, end: 0xa59e95, tile: 0x736c66,
    shutters: 0x9a9389, single: 1, wing: -1, gable: 1, windows: [[1.5, 1.5], [2.1, 1.7]],
    plants: [0.7, 2.1, 3.5, 7.9],
  }],
  '0064934': [-8675.63, {
    wall: 0xb3a58f, trim: 0xeeeae2, door: 0xd9d2c1, lights: 0x4a4d55, brick: 0x8c4a3d,
    bay: -1, windows: [[2.6, 1.5], [2.8, 1.5]], plants: [0.5, 4.2, 7.9],
  }],
  '0064039': [-8695.15, {
    wall: 0xa3d596, trim: 0xc9523c, door: 0xe3cf6e, frame: 0xd9692e, upper: 0xe6d67e, tile: 0x5a4c46,
    brick: 0x8c4a3d, bay: 1, gable: 0, windows: [[1.3, 1.3], [2.4, 1.5]],
  }],
  '0057821': [-8698.09, {
    wall: 0xe9b6b1, trim: 0xf3d3cf, door: 0xd9cfb8, bay: -1, windows: [[1.9, 1.3], [2.2, 1.3]],
  }],
  '0050524': [-8697.54, {
    wall: 0xf0c4c4, trim: 0xf7e6e4, door: 0xf2c6c4, lights: 0x2c2a30, glass: 0x4a4446, lower: 0xf4dcdc,
    tile: 0x8d8884, bay: 0, hip: true, windows: [[3, 1.7], [3.2, 1.7]],
  }],
  '0058959': [-8695.8, {
    wall: 0x9f8a7e, trim: 0xe9e4dc, door: 0x96817a, lights: 0x4a4d55,
    bay: -1, windows: [[2.9, 1.7], [2, 1.5]], plants: [0.9, 4.3, 7.8],
  }],
  '0062580': [-8693.25, {
    wall: 0xc5c6b7, trim: 0xe9e9e1, door: 0xb4b2a1, lights: 0x3a3d44, end: 0xd0d1c4, tile: 0x4c5058,
    bay: -1, gable: -1, windows: [[2.7, 1.6], [2.3, 1.4]],
  }],
  '0093306': [-8690.52, {
    wall: 0xd8d3c5, trim: 0xf0eee8, door: 0xf0eeea, tile: 0x6b3a30, brick: 0x8c4a3d,
    solo: true, garage: false, wing: 1, windows: [[1.6, 1.5], [1.6, 1.5]], plants: [1.3, 2.7],
  }],
  '0061899': [-8689.4, {
    wall: 0xbfa457, trim: 0xe9e2cf, door: 0xc2a95f, lights: 0x2d2b2a, fascia: 0x5a4a3c, lower: 0xbaa054,
    brick: 0xb08a6a, bay: -1, windows: [[2.5, 1.6], [2.1, 1.5]],
  }],
  '0067599': [-8686.95, {
    wall: 0xe2dbb5, trim: 0xcbbf98, door: 0xded6ae, lights: 0x2d2b2a, tile: 0x77726a,
    bay: -1, hip: true, rail: 1, windows: [[2.3, 1.6], [1.9, 1.6]],
  }],
  '0065479': [-8684.79, {
    wall: 0xe6dfcf, trim: 0xf0b7b5, door: 0xf3b4b8, lower: 0x8c5348, tile: 0x8f5a4c,
    bay: -1, gable: -1, windows: [[2.4, 1.5], [2.4, 1.5]], plants: [0.5, 7.9],
  }],
  '0093571': [-8682.78, {
    wall: 0x9fb0d4, trim: 0xeef0f3, door: 0xa9b9da, lights: 0x2b2d36, tile: 0x5d6068, brick: 0x8c4a3d,
    bay: -1, gable: -1, shelf: 1, windows: [[2.5, 1.5], [2, 1.4]], plants: [0.4, 4.2, 7.8],
  }],
  '0088137': [-8681.17, {
    wall: 0xa39672, trim: 0xe6e1d0, door: 0xcfc6a8, lower: 0xdcd6c0,
    bay: -1, windows: [[3, 1.5], [2.2, 1.4]], plants: [0.4],
  }],
  '0089983': [-8678.66, {
    wall: 0x6f8680, trim: 0xdfe6e2, door: 0x7c918b, frame: 0x5f7570, lights: 0xdde3e0, fascia: 0x4e5f5a,
    bay: -1, rail: 1, iron: 0x4e6a62, windows: [[2.3, 1.5], [1.9, 1.5]],
  }],
  '0061626': [-8672.43, {
    wall: 0xb99c80, trim: 0xe8dccb, door: 0xbe9c76, lights: 0x2d2b2a, lower: 0x8a5248, fascia: 0xcfae92,
    bay: -1, shelf: 1, windows: [[2.4, 1.5], [2.2, 1.4]], plants: [4.3, 7.9],
  }],
  '0063744': [-8670.83, {
    wall: 0xd9d6c8, trim: 0x5b7aa5, door: 0xb9bfc6, lights: 0x30343c, glass: 0x6b6f78,
    bay: -1, windows: [[2.6, 1.5], [2.6, 1.5]],
  }],
  '0061902': [-8667.88, {
    wall: 0xc8aa88, trim: 0xf0e8da, door: 0xf0eeea, lights: 0x3a3d44, end: 0xc8aa88, tile: 0x55585e,
    single: 1, wing: -1, gable: 1, bay: 1, drop: 1.4, windows: [[2.6, 1.5], [2.3, 1.4]],
    plants: [0.6, 2, 3.4],
  }],
  '0068545': [-8666.23, {
    wall: 0xe6d98a, trim: 0xf2efe4, door: 0xeee8d6, lights: 0x3a3d44, tile: 0x6f7278, brick: 0x8c4a3d,
    bay: 0, hip: true, windows: [[2.4, 1.6], [1.3, 1.5]],
  }],
  '0040640': [-8648.91, {
    wall: 0x6f86aa, trim: 0xf1efe8, door: 0xd9d3b8, lights: 0x2d2b2a, tile: 0x77797c, shutters: 0xe9e7e0,
    hip: true, rail: 0, windows: [[2, 1.6], [2.4, 1.6]],
  }],
  '0040870': [-8638.89, {
    wall: 0xa39a8d, trim: 0xeeeae2, door: 0xcfc8b8, lights: 0x2d2b2a, lower: 0x9a968f, fascia: 0x7a7068,
    bay: 0, windows: [[2.3, 1.5], [2.3, 1.5]],
  }],
  '0061496': [-8598.81, {
    wall: 0xb3bdcc, trim: 0xf2f3f5, door: 0xf1f1f1, bay: 1, windows: [[2.6, 1.7], [2.2, 1.6]], plants: [2.2, 6.4],
  }],
  '0040378': [-8588.71, {
    wall: 0x857a72, upper: 0x5f5a59, trim: 0xf0efeb, door: 0x45464c, frame: 0xe9e7e2, brick: 0x8c4a3d,
    bay: 1, windows: [[2, 1.4], [2, 1.4]],
  }],
  '0038086': [-8578.61, {
    wall: 0x93a08c, trim: 0xf0efeb, door: 0x8a5a3c, lower: 0x5b4a42, brick: 0xb59a7c,
    windows: [[1.8, 1.5], [1.8, 1.5]],
  }],
  '0099909': [-8665.48, {
    wall: 0x565d70, trim: 0x363b4a, door: 0x565d70, glass: 0xb9bcc0, tile: 0x3a3c42,
    solo: true, garage: false, drop: 1.7, bay: 1, windows: [[2.2, 1.6], [2.2, 1.6]], plants: [1, 2.4, 3.8],
  }],
  '0074460': [-8658.47, {
    wall: 0xded5bd, trim: 0xf0ede4, door: 0xc9a57e, tile: 0x4a4c50,
    solo: true, garage: false, gable: 1, shelf: 1, windows: [[2, 1.7], [2, 1.7]], plants: [1.2, 2.6, 4],
  }],
  '0083742': [-8651.91, {
    wall: 0xe3dcc8, trim: 0xf3f0e6, door: 0xd9d2bd, frame: 0x9a9a98, bay: 0, windows: [[2.7, 1.5], [2.7, 1.5]],
  }],
  '0078900': [-8643.86, {
    wall: 0x96604f, trim: 0xf1efe8, door: 0xa06855, bay: 0, shelf: -1,
    windows: [[2.6, 1.5], [2.2, 1.5]], plants: [4.2, 8],
  }],
  '0087651': [-8634.75, {
    wall: 0xb09a88, trim: 0xf1efe8, door: 0xb59f8c, bay: 0, rail: 1, iron: 0xf1efe8,
    windows: [[2.4, 1.5], [2, 1.5]], plants: [4.2],
  }],
  '0082515': [-8624.84, {
    wall: 0xa59d8e, trim: 0xf1efe8, door: 0xb3a592, upper: 0xb5ae9f, brick: 0x8c4a3d,
    bay: -1, shelf: 1, windows: [[1.6, 1.4], [2, 1.5]],
  }],
  '0089566': [-8614.47, {
    wall: 0xa5a59d, trim: 0x343a55, door: 0x2b3048, frame: 0xf0f0ee, glass: 0x8e939c, fascia: 0x4a4d52,
    tile: 0x4a4d52, brick: 0x8c4a3d, bay: -1, shelf: 1, hip: true, windows: [[2.6, 1.7], [1.4, 1.5]],
  }],
  '0079430': [-8603.98, {
    wall: 0xe9e7df, trim: 0xf3f1ea, door: 0xe6dcc4, lower: 0xd6c1a3, tile: 0x5b5a58,
    solo: true, garage: false, gable: 1, shelf: 1, windows: [[2.2, 1.6], [2.2, 1.6]],
  }],
  '0072723': [-8592.58, {
    wall: 0xe6e3d6, trim: 0xf3f1ea, door: 0xe3d9b8, lower: 0xd9cfb4, tile: 0x6a655f,
    solo: true, garage: false, hip: true, windows: [[2.2, 1.7], [2.2, 1.7]], plants: [1.6, 3.2],
  }],
  '0065076': [-8581.48, {
    wall: 0xcfae8e, trim: 0xf3f1ea, door: 0xf1efea, lower: 0xc9b08f, tile: 0x55524f,
    bay: -1, gable: -1, windows: [[2.8, 1.6], [2.2, 1.5]], plants: [0.4, 4.2, 7.8],
  }],
  '0063125': [-8570.14, {
    wall: 0xc0a688, trim: 0xf0ecdf, door: 0xc4aa8a, brick: 0x8c4a3d,
    bay: -1, shelf: -1, windows: [[2.5, 1.6], [2, 1.5]], plants: [0.5, 7.8],
  }],
  '0060948': [-8558.03, {
    wall: 0xb4bccb, trim: 0xf1f1f1, door: 0x9da3ae, lights: 0x2c2e36, tile: 0x5a5d63, brick: 0x8c4a3d,
    bay: -1, shelf: -1, hip: true, windows: [[1.8, 1.5], [1.9, 1.5]], plants: [2.2, 6.3],
  }],
  '0085662': [-8626.21, {
    wall: 0xc9b98f, trim: 0xf0ede4, door: 0xc4b080, shutters: 0x2b2b2d, tile: 0x4f4f52,
    solo: true, garage: false, gable: 1, shelf: 1, windows: [[2.2, 1.6], [2.2, 1.6]], plants: [1, 2.8],
  }],
  '0091927': [-8627.53, {
    wall: 0xa9b39c, trim: 0xf0efe8, door: 0xeeeae0, entry: 0x5a4636,
    single: -1, bay: 0, windows: [[2, 1.6], [2, 1.6]], plants: [4.4, 8.3],
  }],
  '0098276': [-8629.48, {
    wall: 0xd5d2c6, trim: 0xf3f1ea, door: 0xe9e6dc, lights: 0x2d2b2a, entry: 0x6b4a32, tile: 0x5a5b5e,
    single: -1, gable: 1, rail: -1, iron: 0xf1efe8, windows: [[1.4, 1.8], [1.8, 1.5]],
  }],
  '0085044': [-8631.52, {
    wall: 0xc8b594, trim: 0x8a6a4e, door: 0xeeeae0, lights: 0x4a4d55, fascia: 0x6a523e,
    solo: true, windows: [[1.6, 1.5], [1.6, 1.5]],
  }],
  '0098462': [-8633.89, {
    wall: 0xd2bf96, trim: 0xf1efe8, door: 0xe6dcc0, entry: 0x5a3a2a, tile: 0x6b5a52, fascia: 0x7d3a36,
    single: -1, hip: true, windows: [[1.5, 1.6], [2.2, 1.6]],
  }],
  '0088630': [-8635.63, {
    wall: 0xe3dcc6, trim: 0xf3f1ea, door: 0xf0eee8, lights: 0x3a3d44, entry: 0xb9a78a,
    single: -1, bay: 1, windows: [[2.2, 1.6], [2.2, 1.7]], plants: [3.9, 5.2, 8],
  }],
  '0093803': [-8638.31, {
    wall: 0xeee9d8, trim: 0x9a5b45, door: 0xd9d3c3, entry: 0x3a3330, tile: 0x55565a,
    solo: true, garage: false, bay: 1, gable: 1, windows: [[2.4, 1.7], [2.4, 1.7]],
  }],
  '0101711': [-8640.27, {
    wall: 0xe9e6de, trim: 0x7c3440, door: 0xeeeae2, entry: 0x7c3440, tile: 0x6a6b6e, fascia: 0x7c3440,
    single: -1, hip: true, shelf: 1, windows: [[1.6, 1.6], [1.6, 1.6]], plants: [4.3, 6.2, 8],
  }],
  '0076601': [-8641.16, {
    wall: 0x5d6572, trim: 0xf1efe8, door: 0xb9bcc0, lower: 0xb9c0cc, entry: 0x8a2f33, fascia: 0xdfe0e2,
    brick: 0x8c4a3d, single: -1, bay: 0, windows: [[3.4, 1.4], [3.4, 1.4]],
  }],
  '0094902': [-8640.28, {
    wall: 0xc4b08e, upper: 0xb5bf9f, trim: 0xf1efe8, door: 0xd0bf9f, entry: 0x5a4030, shutters: 0xd6c6a4,
    tile: 0x8a735c, single: -1, hip: true, bay: 1, rail: -1, iron: 0xc4b08e, windows: [[1.4, 1.8], [2.4, 1.6]],
  }],
  '0108845': [-8636.83, {
    wall: 0xcfccbf, trim: 0xf3f1ea, door: 0xe9e4d2, lights: 0x3a3d44, entry: 0x8a5a30, tile: 0x6a6b6e,
    single: -1, hip: true, windows: [[1.7, 1.5], [2.2, 1.6]],
  }],
  '0092795': [-8631.26, {
    wall: 0xdcd5bd, trim: 0xf3f1ea, door: 0xf0eee8, entry: 0x6b4a32,
    single: -1, bay: 0, windows: [[2.2, 1.6], [2, 1.6]], plants: [5.5, 8.2],
  }],
  '0094302': [-8623.91, {
    wall: 0xb5b2ab, trim: 0xf1efe8, door: 0xe9e6dc, lights: 0x3a3d44, entry: 0x7c3440, tile: 0x8a4a44,
    shutters: 0x7c3440, plain: -1, single: -1, hip: true, rail: -1, iron: 0x2b2b2d, windows: [[1.4, 1.8], [1.6, 1.6]],
  }],
  '0092907': [-8616.69, {
    wall: 0xcfcac0, trim: 0xf3f1ea, door: 0xe6dcc0, lights: 0x4a4d55, entry: 0xd9d4c8,
    single: -1, bay: 0, windows: [[1.7, 1.5], [2, 1.5]],
  }],
  '0101419': [-8608.89, {
    wall: 0xc9bb9c, trim: 0xf3f1ea, door: 0xe6dcb0, lights: 0x2d2b2a, entry: 0x4a3a30, lower: 0xe3dcc8,
    tile: 0x6a6b6e, single: -1, hip: true, bay: 0, windows: [[1.8, 1.5], [2.3, 1.6]],
  }],
  '0093418': [-8600.49, {
    wall: 0x9a8f88, trim: 0xf1efe8, door: 0xa59a92, entry: 0x7c3440,
    single: -1, bay: 0, windows: [[1.8, 1.6], [2, 1.7]],
  }],
  '0133652': [-8591.45, {
    wall: 0xe9e7e0, trim: 0x2b2d3a, door: 0xf0eee8, entry: 0x7a3030, tile: 0x5a5b5e, fascia: 0x2b2d3a,
    glass: 0xa9adb3, single: -1, hip: true, windows: [[1.9, 1.5], [1.6, 1.5]], plants: [0.5, 4.2],
  }],
  '0043770': [-8582.06, {
    wall: 0x8a6a55, upper: 0xc2a486, trim: 0xf1efe8, door: 0xd9c9a8, entry: 0x7c2f33, shutters: 0x2b2b2d,
    brick: 0x9a5a48, plain: -1, single: -1, bay: -1, windows: [[2, 1.5], [1.8, 1.6]],
  }],
  '0127017': [-8572.76, {
    wall: 0xe9e2c6, trim: 0x2f2f33, door: 0xeee6cc, entry: 0x7c2f33, glass: 0x8e9299, fascia: 0xf1efe8,
    single: -1, rail: 1, iron: 0x2b2b2d, windows: [[2.2, 1.7], [1.6, 1.7]], plants: [4.6],
  }],
  '0112111': [-8563.09, {
    wall: 0xd9dad6, trim: 0xf3f3f1, door: 0xf1f1ef, lights: 0x2d2b2a, entry: 0xf1f1ef,
    single: -1, bay: 0, windows: [[1.8, 1.6], [2, 1.5]], plants: [0.6, 4.4],
  }],
  '0121541': [-8552.92, {
    wall: 0xd9d6cc, trim: 0xf3f1ea, door: 0xf1efea, lights: 0x2d2b2a, entry: 0x2b2b2d,
    single: -1, rail: -1, windows: [[2, 1.7], [1.8, 1.6]],
  }],
  '0067610': [-8565.31, {
    wall: 0xa5a5a0, trim: 0xe9e9e6, door: 0x9c9e9d, bay: -1, shelf: 1,
    windows: [[2.6, 1.6], [2.2, 1.5]], plants: [0.5, 4.2, 7.6],
  }],
  '0068047': [-8575.66, {
    wall: 0x7f9a80, trim: 0xe6eadf, door: 0x4f5f52, tile: 0x55585a,
    bay: 0, hip: true, windows: [[2.3, 1.5], [2, 1.5]], plants: [0.4, 3.8, 7.2],
  }],
  '0087481': [-8585.58, {
    wall: 0xc2c4a8, trim: 0xf1efe6, door: 0xd9d3b8, lights: 0x4a4d55, tile: 0x5a5b5e,
    bay: 0, hip: true, windows: [[2.3, 1.6], [2.3, 1.6]],
  }],
  '0094485': [-8596.16, {
    wall: 0xefe9cf, trim: 0xf3f1ea, door: 0xefe8d2, tile: 0x4d4e54, shutters: 0xe4e1d6, plain: -1,
    hip: true, bay: -1, rail: 1, iron: 0xf1efe8, windows: [[2.3, 1.5], [1.4, 1.5]],
  }],
  '0067881': [-8606.38, {
    wall: 0xe3e1d8, lower: 0x8e99ad, upper: 0x8e99ad, end: 0x8e99ad, trim: 0x3b3234, door: 0xc3c9d3,
    frame: 0x7d8799, fascia: 0xe3e1d8, tile: 0x6a4038, bay: 1, gable: 1, windows: [[2.4, 1.4], [2.4, 1.4]],
  }],
  '0049734': [-8615.2, {
    wall: 0xaec3a2, upper: 0xc6d4bb, trim: 0xf1f1ec, door: 0xf0f0ec, glass: 0xd6d6d0,
    bay: 0, windows: [[3.7, 1.5], [3.7, 1.5]],
  }],
  '0084699': [-8622.14, {
    wall: 0xcfc3a4, trim: 0xf1efe8, door: 0xeeeae0, tile: 0x7a5a48,
    single: -1, gable: 0, windows: [[2.6, 1.5], [2.6, 1.5]], plants: [0.5, 5.4, 6.6],
  }],
  '0098387': [-8623.48, {
    wall: 0xe9e8e4, trim: 0xf1efe8, door: 0x77777a, entry: 0x4a352c, shutters: 0x9b9a96, tile: 0x6b5048,
    solo: true, garage: false, hip: true, bay: 1, shelf: 1, windows: [[2, 1.5], [2, 1.5]],
  }],
  '0096563': [-8624, {
    wall: 0xa39d94, lower: 0xd9d0b8, upper: 0xd9d0b8, trim: 0x6a6b70, door: 0x77787c, lights: 0xa9adb3,
    entry: 0x6b5a4a, single: -1, bay: 1, windows: [[1.5, 1.7], [1.6, 1.7]],
  }],
  // Block 060750331003006, between Country Club Drive and Lakeshore Drive,
  // from the same drive. Country Club Drive side, north to south, left and
  // right cameras: 514171879948965, 302498394651453, 2362994323834738,
  // 781558209172189, 2782689325314458, 453929579233109, 2667004326924077,
  // 954601582025099, 576706829970241 and 482366839554733.
  '0124204': [-8523.48, {
    wall: 0xe9e9e6, trim: 0xf3f3f1, door: 0xf1f1ef, frame: 0x4a5068, entry: 0x3f4556, shutters: 0x4a5068,
    tile: 0x4a4b50, single: 1, hip: true, bay: -1, windows: [[1.8, 1.5], [2.5, 1.7]], plants: [3.4],
  }],
  '0102734': [-8524.59, {
    wall: 0xad9d8a, trim: 0xf1efe8, door: 0xf1efe8, lights: 0x2d2b2a, entry: 0xa0252b, tile: 0x3a3b40,
    single: 1, hip: true, drop: 1.5, bay: -1, rail: 1, iron: 0x2b2b2d, windows: [[1.9, 1.6], [2.3, 1.6]],
  }],
  '0118799': [-8525.82, {
    wall: 0x93a283, trim: 0xe9ead8, door: 0xa9b596, frame: 0xe9ead8, glass: 0x4a4f58, fascia: 0xe9ead8,
    single: 1, bay: -1, windows: [[2.2, 1.6], [1.5, 1.6]], plants: [1.2, 2.4, 3.6],
  }],
  '0126425': [-8526.3, {
    wall: 0xe9e9e6, trim: 0x34406a, door: 0xdfe3ea, frame: 0x34406a, lights: 0x3a4a6a, entry: 0xa0252b,
    single: 1, drop: 3.2, bay: -1, windows: [[1.5, 1.6], [2.3, 1.7]],
  }],
  '0118640': [-8527.98, {
    wall: 0x9a998c, upper: 0x87877a, trim: 0xf1efe8, door: 0xdedacb, entry: 0x4a4a52,
    single: 1, bay: -1, windows: [[2.5, 1.5], [2.2, 1.6]],
  }],
  '0096874': [-8528.62, {
    wall: 0xbfb7a3, trim: 0xe9e4d6, door: 0xeeece6, glass: 0x2f3338, tile: 0x3f4046,
    hip: true, bay: 0, windows: [[1.9, 1.5], [1.9, 1.5]],
  }],
  '0093117': [-8529.7, {
    wall: 0xd2bb9b, trim: 0xf1efe8, door: 0xeeece6, tile: 0x4a4b50, brick: 0xa5523f,
    gable: -1, bay: -1, windows: [[2, 1.5], [2, 1.5]],
  }],
  '0039055': [-8531.3, {
    wall: 0x9d958c, trim: 0xe9e6e0, door: 0x3d3d44, frame: 0x9d958c, tile: 0x5a5b60,
    hip: true, rail: -1, iron: 0x6f675f, windows: [[1.6, 1.9], [2, 1.6]],
  }],
  '0039075': [-8532.25, {
    wall: 0x8f9686, lower: 0x9a6a5a, trim: 0xf1efe8, door: 0xe3e3df, lights: 0x3a3d44, fascia: 0x4a4b4a,
    bay: 0, windows: [[2.2, 1.5], [2.2, 1.5]], plants: [0.6, 4.3],
  }],
  '0062392': [-8532.9, {
    wall: 0xd6ada0, trim: 0xf1efe8, door: 0xe9e2d4, fascia: 0x3f3f42,
    bay: 0, windows: [[2.4, 1.5], [1.8, 1.5]], plants: [0.5, 4, 7.4],
  }],
  '0057968': [-8534.34, {
    wall: 0xd9a57c, trim: 0xe6b896, door: 0xd59a7a, glass: 0x3f4448,
    rail: 1, iron: 0xd9a57c, bay: -1, windows: [[2.6, 1.7], [2.6, 1.7]],
  }],
  '0054062': [-8535.41, {
    wall: 0xb9c0c2, trim: 0xf1f1ee, door: 0xb9bcba, bay: -1, windows: [[2.6, 1.5], [2.2, 1.5]], plants: [4.2],
  }],
  '0066880': [-8535.86, {
    wall: 0xd6c98a, trim: 0xf3f1ea, door: 0xd6c782, tile: 0x6a4a40, shutters: 0xf1efe8,
    hip: true, shelf: 1, windows: [[2.2, 1.5], [2.2, 1.5]], plants: [0.4, 4],
  }],
  '0161638': [-8536.84, {
    wall: 0x8f9488, trim: 0x2f2f36, door: 0x5e2428, frame: 0x2f2f36, shutters: 0x2f2f36, plain: 1,
    tile: 0x5a5b60, single: -1, gable: -1, bay: -1, windows: [[2.4, 1.6], [1.6, 1.5]],
  }],
  '0093717': [-8538.03, {
    wall: 0xcdb99a, trim: 0xf1efe8, door: 0xd9cdb2, lights: 0x2d2b2a, fascia: 0x4a4340,
    rail: 1, windows: [[2, 1.6], [1.6, 1.9]],
  }],
  // Lakeshore Drive side, north to south, right camera: 837249633815534,
  // 273820154440543, 290030309258894, 912360136000574, 788505635436262,
  // 2889621161288260, 303227044663179, 227733409126756, 541014630442127,
  // 516736162693809, 472054734026022, 137173961724093, 500530381133890,
  // 258844322597302 and 470693524198291.
  '0095197': [-8471.94, {
    wall: 0xe6d9a2, trim: 0x2f3f72, door: 0xe3d28f, brick: 0xa0523c,
    bay: 0, windows: [[2.5, 1.5], [2.5, 1.5]],
  }],
  '0092551': [-8472.72, {
    wall: 0xcdbfa8, trim: 0xf1efe8, door: 0xe3ddd4, frame: 0x6a2a35, lights: 0x6a2a35, shutters: 0x6a2a35,
    plain: 1, bay: -1, windows: [[2, 1.4], [2.2, 1.5]],
  }],
  '0048023': [-8473.04, {
    wall: 0xd98f6c, upper: 0xe6e6e2, trim: 0xf1f1ee, door: 0xe3eadf, frame: 0xa9c4b4, glass: 0xc9cccc,
    bay: 0, windows: [[3.7, 1.4], [3.7, 1.4]],
  }],
  '0061182': [-8474.48, {
    wall: 0xa9a196, trim: 0xf1efe8, door: 0xeeece6, lights: 0x2d2b2a,
    rail: -1, bay: 1, windows: [[1.6, 1.8], [2.3, 1.6]],
  }],
  '0044810': [-8475.82, {
    wall: 0xb39a78, lower: 0xe6dfc8, trim: 0xf1efe8, door: 0xeeece6, lights: 0xb9bcc0,
    bay: 0, windows: [[2.2, 1.5], [2.6, 1.5]], plants: [0.3, 7.9],
  }],
  '0061292': [-8476.06, {
    wall: 0x7f93b5, lower: 0xb3b1ab, trim: 0xf1efe8, door: 0xeeece6, lights: 0x2d2b2a,
    solo: true, bay: 1, windows: [[2.4, 1.6], [2.4, 1.6]],
  }],
  '0053912': [-8477.63, {
    wall: 0xb5a88f, trim: 0xf1efe8, door: 0xe9e2cc, rail: -1, bay: 1, windows: [[2.2, 1.7], [2.6, 1.7]],
  }],
  '0062252': [-8479.19, {
    wall: 0xa9aa94, trim: 0xf1efe8, door: 0xeeece6, lights: 0x2d2b2a, bay: 0, windows: [[2.4, 1.5], [2.4, 1.5]],
  }],
  '0067148': [-8480.37, {
    wall: 0xb9c6c4, trim: 0xf1efe8, door: 0xe9e6dc, rail: -1, bay: 1, windows: [[2.2, 1.6], [2.2, 1.5]],
  }],
  '0046119': [-8480.73, {
    wall: 0xc2b09a, trim: 0xe9e2d6, door: 0xc9b79f, single: -1, wing: 1, shelf: 1,
    windows: [[2.6, 1.2], [1.8, 1.5]], plants: [4.6, 8.2],
  }],
  '0063713': [-8482.28, {
    wall: 0x7f93bb, trim: 0xf1f1ee, door: 0xdfe3ea, frame: 0x5f78aa, lights: 0x3a4a6a, brick: 0xa0523c,
    bay: 0, windows: [[2.4, 1.5], [2.2, 1.5]],
  }],
  '0060383': [-8483.26, {
    wall: 0xe3ddcf, lower: 0xbdb9b0, trim: 0xf1efe8, door: 0xe9e3d0, brick: 0xa5684e,
    bay: 0, windows: [[2.2, 1.5], [2.4, 1.5]],
  }],
  '0053063': [-8483.46, {
    wall: 0xa3b27a, trim: 0xe6ead6, door: 0xe3e8d6, glass: 0x4a4f52, bay: 0, windows: [[2.4, 1.4], [2.6, 1.4]],
  }],
  '0088931': [-8485.35, {
    wall: 0xe9aea6, trim: 0xf6efec, door: 0xf1dbd6, brick: 0xa5684e,
    rail: -1, iron: 0x2b2b2d, windows: [[1.6, 1.8], [2.6, 1.6]],
  }],
  '0092823': [-8486.39, {
    wall: 0xe3cf94, trim: 0xf1efe8, door: 0xc6c9c6, frame: 0x6a6f70, lights: 0x3a3d44, tile: 0x3f4046,
    shutters: 0x7d8a86, plain: 1, hip: true, bay: 1, rail: -1, iron: 0xf1efe8, windows: [[1.4, 1.8], [2.4, 1.5]],
  }],
  // Block 060750331003007, left camera. West side of Country Club Drive,
  // south to north: 568534110792109, 304382144554191, 3005370056348364,
  // 367524921308743, 510331493331878, 939080126879402, 497061924759552,
  // 1707653429441688, 796545857888409 and 571497200489048. That last frame
  // is centred on 0062702, which keeps the bay front drawn from it.
  '0063884': [-8683.7, {
    wall: 0x343a52, lower: 0xe3e0d4, trim: 0xf1efe8, door: 0xe9e5d8, frame: 0x343a52,
    solo: true, bay: 1, windows: [[1.7, 1.6], [1.7, 1.6]],
  }],
  '0057321': [-8685.24, {
    wall: 0xd9d5c8, trim: 0xf1efe8, door: 0xe9e5da, lights: 0x4a4d55, tile: 0x6a6a68,
    hip: true, bay: 1, rail: -1, windows: [[1.9, 1.5], [2.8, 1.6]], plants: [0.5, 4.15, 7.8],
  }],
  '0053464': [-8687.14, {
    wall: 0xdadccc, lower: 0xa9b3a0, trim: 0xf0efe6, door: 0xb6bdab,
    bay: 0, windows: [[4.1, 1.8], [4.1, 1.8]], plants: [2.9],
  }],
  '0061270': [-8689.84, {
    wall: 0xcbb496, trim: 0xf1efe8, door: 0xf0eee8, tile: 0x5e3d36,
    single: -1, hip: true, steep: true, bay: -1, windows: [[1.9, 1.6], [2.6, 1.7]], plants: [4.6, 6.2],
  }],
  '0050196': [-8691.89, {
    wall: 0xe4e4e0, trim: 0x33493f, door: 0xeeece6, tile: 0x4a4f4d, shutters: 0x33493f, plain: 1,
    single: -1, gable: -1, wing: 1, shelf: -1, windows: [[1.5, 1.4], [2.2, 1.6]], plants: [3.7, 7.7],
  }],
  '0078733': [-8693.81, {
    wall: 0xb5b1ad, trim: 0xf1efe8, door: 0xe3ddd6, lights: 0x3a3d44,
    solo: true, bay: 1, windows: [[2.7, 1.5], [2.7, 1.5]],
  }],
  '0100719': [-8696.14, {
    wall: 0xe2bba9, trim: 0xf6f1ea, door: 0xdc8b72, frame: 0xf6f1ea,
    bay: 1, shelf: -1, windows: [[1.6, 1.6], [2.5, 1.6]], plants: [0.5, 3.1, 6.4],
  }],
  '0086009': [-8697.48, {
    wall: 0x8f8377, trim: 0xe9e3d3, door: 0x34505c,
    bay: 1, rail: -1, iron: 0x8f8377, windows: [[2.5, 1.5], [2.5, 1.5]], plants: [3.95],
  }],
  '0094100': [-8700.73, {
    wall: 0xc9c3b3, trim: 0xeeeae0, door: 0xf1efea, lights: 0x2c3140, tile: 0x3c3f46, fascia: 0x2f3650,
    solo: true, hip: true, steep: true, bay: 1, windows: [[2.4, 1.6], [2.4, 1.6]],
  }],
  '0060411': [-8704.01, {
    wall: 0xd9c67a, lower: 0x9c907c, trim: 0x96403a, door: 0xd9c98e, frame: 0x96403a, lights: 0x3a3d44,
    tile: 0x4a3f3a, brick: 0x8c4a3d, hip: true, bay: 1, rail: -1, iron: 0x96403a,
    windows: [[1.6, 1.6], [2.4, 1.5]],
  }],
  '0065526': [-8706.68, {
    wall: 0xc4bcab, trim: 0xf1efe8, door: 0xeeece6,
    bay: 1, windows: [[2.4, 1.5], [2.5, 1.5]], plants: [0.3, 4, 7.8],
  }],
  '0086898': [-8707.91, {
    wall: 0xe6e4dd, trim: 0xf1efe8, door: 0xe9e4d6, fascia: 0xc9bb9c,
    bay: 1, rail: -1, iron: 0xc9bb9c, windows: [[2.5, 1.5], [2.8, 1.6]], plants: [0.3, 7.7],
  }],
  '0093169': [-8710.54, {
    wall: 0x76888a, lower: 0x8c9b9c, trim: 0xe9e7df, door: 0x9aa3a3, frame: 0xe9e7df, tile: 0x55595a,
    shutters: 0x4a5558, hip: true, bay: 1, rail: -1, windows: [[1.6, 1.5], [1.6, 1.4]],
  }],
  '0053970': [-8712.38, {
    wall: 0xdcd7c8, trim: 0xf1efe8, door: 0xe6e1d3,
    bay: 1, rail: -1, iron: 0xe9e5da, windows: [[2, 1.5], [2.7, 1.7]],
  }],
  // South side of Country Club Drive, east to west: 278527537273414,
  // 2546585875636675, 220511369412569, 822272235383178, 318268506310549,
  // 1204393360000347, 754590045239766 and 4190364167694216. The three
  // houses round the bend come from the front camera frame 954269835344327.
  '0089268': [-8517.03, {
    wall: 0x7590ad, trim: 0xe9e7e0, fascia: 0x4f6482, door: 0x8fa3b8, frame: 0x4f6482, lights: 0x2d3038,
    bay: -1, windows: [[2.8, 1.6], [2.9, 1.6]], plants: [4.2, 8.2],
  }],
  '0082401': [-8528.47, {
    wall: 0xd8cd9c, trim: 0xeeeadb, fascia: 0x9aa58c, door: 0xd6ca95,
    bay: 1, shelf: -1, windows: [[2.9, 1.6], [2.2, 1.5]], plants: [4.3],
  }],
  '0082279': [-8539.33, {
    wall: 0xcfc6b8, trim: 0x6a5750, fascia: 0x8a6f64, door: 0xd9d2c6, frame: 0xd9d2c6,
    bay: -1, windows: [[2.6, 1.5], [1.8, 1.4]], plants: [3.2],
  }],
  '0058355': [-8549.65, {
    wall: 0xd9cf9f, lower: 0xe3e0d4, trim: 0x34405e, door: 0xd9cf9f, frame: 0xe9e6da, tile: 0x4a4c50,
    hip: true, bay: -1, rail: 1, iron: 0x34405e, windows: [[1.9, 1.6], [1.4, 1.6]],
  }],
  '0058165': [-8569.46, {
    wall: 0xa5a68c, trim: 0xe9e7df, door: 0xe9e6de, frame: 0x8f8c78, lights: 0x2d2b2a,
    bay: 1, windows: [[2.6, 1.7], [2.8, 1.6]], plants: [0.6, 4.2, 7.9],
  }],
  '0089022': [-8579.66, {
    wall: 0xa4b49c, trim: 0xe9e7df, fascia: 0x2f4238, door: 0x2a3b33, frame: 0x2a3b33, brick: 0x9a5646,
    shutters: 0x2f4238, plain: -1, bay: -1, shelf: 1, windows: [[2.7, 1.6], [2.2, 1.4]], plants: [4.05],
  }],
  '0094529': [-8589.54, {
    wall: 0xc4c2a6, trim: 0xf1efe8, door: 0xf3f1ec, tile: 0x4c4d50, shutters: 0xf1efe8, plain: -1,
    hip: true, steep: true, bay: -1, rail: 1, iron: 0xf1efe8, windows: [[2.5, 1.6], [1.3, 1.7]], plants: [2, 7.8],
  }],
  '0085311': [-8599.37, {
    wall: 0xb9b4ac, trim: 0xf1efe8, door: 0xded8cc, frame: 0xf1efe8, glass: 0x3a3d44,
    rail: 1, windows: [[2.9, 1.5], [2.6, 1.8]], plants: [0.5],
  }],
  '0046970': [-8639.34, {
    wall: 0xa5a486, trim: 0x9c3f3c, door: 0x9c9a72, frame: 0x9c3f3c, tile: 0x7a7c80,
    hip: true, steep: true, rail: -1, twin: true, iron: 0x2b2b2d, windows: [[2, 1.7], [2, 1.7]],
    plants: [0.3, 4, 7.7],
  }],
  '0027162': [-8648.67, {
    wall: 0x9093a6, trim: 0xf1efe8, door: 0xf1efea, lights: 0x2d2b35, fascia: 0x7a3b3b,
    drop: 2.7, windows: [[2.5, 1.8], [2.4, 1.8]],
  }],
  '0041501': [-8657.89, {
    wall: 0xcbbd9f, lower: 0x96604f, trim: 0xf1efe8, door: 0xf1efea,
    windows: [[3.7, 1.8], [3.7, 1.8]],
  }],
  '0055763': [-8666.74, {
    wall: 0xded8c4, lower: 0x96604f, trim: 0xc48e7e, door: 0xe6e0cf, frame: 0xe6e0cf,
    windows: [[2.9, 1.6], [2.6, 1.6]], plants: [4.3],
  }],
  '0056136': [-8673.91, {
    wall: 0x8aa0bd, lower: 0xe6e3da, trim: 0xf1efe8, door: 0xdcd7ca, frame: 0xc9c3b4, tile: 0x6a6a68,
    hip: true, rail: 0, windows: [[1.6, 1.7], [1.6, 1.7]],
  }],
  '0048091': [-8679.57, {
    wall: 0xe9cfcf, trim: 0xe0b2af, door: 0xe6bcb8,
    solo: true, bay: 1, windows: [[2.3, 1.6], [2.3, 1.6]],
  }],
  // The same block's row facing Lakeshore Drive and the lake, north to
  // south, from panoramas taken on the far side of the street in 2024 and
  // 2026: 29829017420033945, 1090353127116571, 1056799219280423,
  // 534386012615830, 1591264168437274, 879515660414467, 1145925634781192,
  // 1692515089167978, 2285896058433390, 1464848788892110, 1146208047940997,
  // 1057579972738122 and 846290514316914. Each house is about ninety pixels
  // wide in them, enough for colour, storeys, roof and openings.
  '0057927': [-8768.32, {
    wall: 0x97928a, trim: 0xe9e4d8, door: 0xeeeae2, lights: 0x3a3d44, tile: 0x6a625a,
    gable: -1, wing: 1, windows: [[2.6, 1.5], [1.6, 1.5]],
  }],
  '0052243': [-8766.89, {
    wall: 0xddd3ae, trim: 0xf1eddc, door: 0xe4dab8, lights: 0x4a4a48,
    windows: [[2.6, 1.5], [2.6, 1.5]],
  }],
  '0056014': [-8764.44, {
    wall: 0xe3dcc0, trim: 0xf1efe8, door: 0xeeece6, glass: 0x5f7f8a, fascia: 0x6e5c4c,
    drop: 2.3, third: [], windows: [[2.2, 1.5], [2.2, 1.5]],
  }],
  '0057541': [-8762.58, {
    wall: 0xa5a39b, trim: 0xe9e9e5, door: 0x4a2c2c, frame: 0x93918a, fascia: 0x3b3f45, brick: 0x8c4a3d,
    shelf: 1, windows: [[2.5, 1.6], [1.9, 1.5]],
  }],
  // Cream in the 2024 panorama 534386012615830, coral by 2026.
  '0092254': [-8759.92, {
    wall: 0xd89a86, trim: 0xf1ece4, door: 0xeeebe3, tile: 0x7d5a4a, shutters: 0x2f4a40,
    gable: -1, wing: 1, windows: [[2, 1.5], [1.8, 1.5]],
  }],
  '0092981': [-8758, {
    wall: 0x8997a3, trim: 0xf1efe8, door: 0xcfd6da, lights: 0xe4e8ea, tile: 0x3e424a,
    hip: true, steep: true, windows: [[1.9, 1.6], [1.9, 1.6]],
  }],
  '0077751': [-8756.37, {
    wall: 0xd8c6b0, trim: 0xf0ebdf, door: 0xd3bba0, lights: 0x4a4540,
    solo: true, windows: [[2.4, 1.7], [2.4, 1.7]],
  }],
  '0048629': [-8754.25, {
    wall: 0xa49e95, lower: 0x756c63, trim: 0xf1efe8, door: 0xeeece6, tile: 0x4b4f56,
    hip: true, windows: [[3.5, 1.5], [3.5, 1.5]],
  }],
  '0039006': [-8752.45, {
    wall: 0x97a9bb, trim: 0xf1efe8, door: 0xcfd6da, lights: 0xe4e8ea, tile: 0x8b9298,
    hip: true, steep: true, rail: 0, windows: [[2.2, 1.7], [2.2, 1.7]],
  }],
  '0065028': [-8749.38, {
    wall: 0xdad4c7, trim: 0x34302e, door: 0x2c2b2b, tile: 0x4a403a, fascia: 0x3a3330,
    hip: true, windows: [[2.5, 1.5], [2.5, 1.4]],
  }],
  '0066569': [-8747.31, {
    wall: 0xa99d88, trim: 0xe6dfd0, door: 0x6a5a4c, frame: 0x6a5a4c, tile: 0x8a7e6c,
    gables: true, windows: [[2.6, 1.7], [2.4, 1.6]],
  }],
  // 0070466 and 0087273 stand behind a street tree. Their upper floors are
  // seen past it from 1145925634781192 and 2285896058433390.
  '0070466': [-8746.03, {
    wall: 0x8b99a7, lower: 0x8a6a5c, trim: 0xe9e4d6, door: 0xd9d0b6, lights: 0x4a4540,
    bay: 0, windows: [[2.4, 1.5], [2.4, 1.5]],
  }],
  '0087273': [-8743.31, {
    wall: 0x8e9ba6, trim: 0xf1efe8, door: 0xcfd6da, lights: 0xe4e8ea, tile: 0x3e424a,
    hip: true, steep: true, windows: [[1.9, 1.6], [1.9, 1.6]],
  }],
  '0077260': [-8741.8, {
    wall: 0xd0b893, trim: 0xf0ebdc, door: 0xeeeae2, lights: 0x3a3d44, brick: 0x8c4a3d,
    windows: [[1.2, 1.4], [2.6, 1.6]],
  }],
  '0056858': [-8739.45, {
    wall: 0xcfb48c, trim: 0xf1ede2, door: 0xeeeae2, lights: 0x3a3d44, glass: 0x6f8f8c,
    bay: 0, windows: [[2.6, 1.6], [2.6, 1.6]],
  }],
  '0060380': [-8737.05, {
    wall: 0xc9b9a3, trim: 0xefe9dd, door: 0xeeeae2, tile: 0x7a6a5c,
    hip: true, bay: 0, shelf: 1, windows: [[3, 1.8], [2.2, 1.6]],
  }],
  // The last five stand three storeys high where the street turns.
  '0037135': [-8733.17, {
    wall: 0xd0ae64, trim: 0xf1eee4, door: 0xd6bf88, lights: 0x4a4540, entry: 0x3a3028,
    single: 1, drop: 2.9, third: [[1.6, 1.6], [1.6, 1.6]], deck: true, windows: [[2.2, 1.7], [2.2, 1.7]],
  }],
  '0062859': [-8729.21, {
    wall: 0x55504b, trim: 0xf1efe8, door: 0x8f8b84, frame: 0x6a655e, tile: 0x4c4844,
    hip: true, steep: true, drop: 3.1, third: [[3.2, 1.5]], windows: [[2, 1.5], [2, 1.5]],
    plants: [0.6, 4.55, 8.5],
  }],
  '0064566': [-8722.95, {
    wall: 0xa3907c, lower: 0x9a8876, trim: 0xf1efe8, door: 0xeeece6, lights: 0x3a3d44, tile: 0x7a6552,
    fascia: 0x7a6552, shutters: 0xf1efe8, gable: -1, drop: 3.1, third: [[2, 1.4], [1.9, 1.4]],
    windows: [[2.2, 1.6], [2, 1.5]],
  }],
  '0049736': [-8715.5, {
    wall: 0x8ba0ba, trim: 0xf1efe8, door: 0xcfd6da, lights: 0xe4e8ea, brick: 0x8c4a3d,
    rail: 1, drop: 2.7, third: [[1.8, 1.6], [1.8, 1.6]], deck: true, windows: [[2.2, 1.6], [2, 1.8]],
  }],
  '0065541': [-8705.44, {
    wall: 0xcbc8cd, trim: 0xf0eff1, door: 0xeeece8, iron: 0xcbc8cd,
    drop: 2.8, third: [[2.2, 1.4], [2.2, 1.4]], deck: true, windows: [[2.6, 1.6], [2.6, 1.6]],
    plants: [0.5, 8.1],
  }],
  // The row facing south across Lakeshore Drive, west to east, all three
  // storeys, from 2917350451956883, 1732185217868647, 898449545530419,
  // 1731150347672020, 1963651880773604 and 1213356599870821. 0069267 and
  // 0061088 are seen only at an angle.
  '0066756': [-8695.31, {
    wall: 0x8794a0, trim: 0xf1efe8, door: 0x8e959c, lights: 0x4a4f55, fascia: 0xa39a88, iron: 0x8794a0,
    rail: 1, drop: 3.1, third: [[1.6, 1.2], [1.6, 1.2]], deck: true, windows: [[2.4, 1.6], [2.2, 1.7]],
  }],
  '0069267': [-8683.63, {
    wall: 0xe9e3d0, trim: 0xf3f1ea, door: 0xeeeae0, lights: 0x4a4540, tile: 0x8f8878, fascia: 0x8f8878,
    gable: -1, drop: 2.3, third: [[2.6, 1.3]], windows: [[2.6, 1.5], [2.4, 1.5]],
  }],
  '0061088': [-8671.05, {
    wall: 0xc9bba6, upper: 0xeeeae0, trim: 0xf1efe8, door: 0xeeeae2, lights: 0x4a4540, fascia: 0x8a7e70,
    bay: -1, rail: 1, drop: 2.1, third: [[1.6, 1.2], [1.8, 1.2]], windows: [[2.2, 1.6], [2, 1.8]],
  }],
  '0056335': [-8658.3, {
    wall: 0xe9e6dc, trim: 0xf3f1ea, door: 0xeeece6, lights: 0x4a4d55, tile: 0x66594e,
    hip: true, steep: true, drop: 2.8, third: [[1.9, 1.3], [1.9, 1.3]], windows: [[2.6, 1.6], [2.6, 1.6]],
    plants: [0.5, 8.5],
  }],
  '0074647': [-8644.86, {
    wall: 0xcdbb9c, upper: 0xeeeae0, end: 0xeeeae0, trim: 0xf1efe8, door: 0xeeece6, tile: 0x7a7068,
    fascia: 0x7a7068, bay: -1, gable: -1, drop: 2, third: [[1.7, 1.3], [1.7, 1.3]],
    windows: [[2, 1.5], [1.9, 1.5]],
  }],
  '0051149': [-8632.48, {
    wall: 0x566e6d, trim: 0xeeeeea, door: 0xeeece6, lights: 0x3a3d44, shutters: 0xeeeeea, fascia: 0x42595a,
    iron: 0x42595a, drop: 2.4, third: [[2.4, 1.4], [2.4, 1.4]], deck: true, windows: [[1.7, 1.5], [1.7, 1.5]],
  }],
  '0051479': [-8620.31, {
    wall: 0x7890ab, trim: 0xf1f1ee, door: 0xeeeeea, fascia: 0x5a6f8c,
    drop: 2.2, third: [[1.8, 1.3], [1.8, 1.3]], windows: [[3.4, 1.5], [3.4, 1.5]],
  }],
  '0044119': [-8608.22, {
    wall: 0x707b87, trim: 0xe6e8ea, door: 0x3a3f47, frame: 0x4a505a,
    drop: 2.7, third: [[2.8, 1.2]], windows: [[2.6, 1.5], [2.4, 1.5]],
  }],
  '0063332': [-8595.87, {
    wall: 0x6f7177, trim: 0xf1efe8, door: 0x77695e, shutters: 0xf1efe8, tile: 0x3f4249,
    hip: true, steep: true, drop: 2.2, third: [[1.8, 1.2], [1.8, 1.2]], windows: [[1.6, 1.5], [1.6, 1.5]],
  }],
  '0047922': [-8584.15, {
    wall: 0x7189a8, trim: 0xf1f1ee, door: 0x6f8096, frame: 0x5f7390, fascia: 0x566c8a,
    rail: 0, drop: 2.2, third: [[3.6, 1.4]], windows: [[3.4, 1.5], [3.4, 1.5]],
  }],
  '0072554': [-8571.68, {
    wall: 0xa9abab, trim: 0xf1efe8, door: 0xeeeeea, lights: 0xcfd6da, shutters: 0x2b3242, tile: 0x7c7f83,
    fascia: 0x7c7f83, gable: -1, drop: 3.1, third: [[1.5, 1.3], [1.5, 1.3]],
    windows: [[1.7, 1.5], [1.7, 1.5]],
  }],
  '0052171': [-8559.66, {
    wall: 0xe9e6d8, trim: 0xf3f1ea, door: 0xeeece6, lights: 0x4a4f55, glass: 0x6f8a8c, shutters: 0x4a545c,
    drop: 2.6, third: [[3.2, 1.3]], windows: [[1.8, 1.8], [1.8, 1.8]],
  }],
  // 0033495 and 0046171 show three storeys too, but measure 6.6 and 6.4 m
  // and keep their walls until the heights are surveyed.
  '0059030': [-8523.26, {
    wall: 0x8a9aa8, trim: 0xf1efe8, door: 0xcfd6da, lights: 0xe4e8ea, tile: 0x6f767c, brick: 0x8c4a3d,
    hip: true, windows: [[2.2, 1.5], [2.2, 1.6]],
  }],
}

// Second street wall of a stepped footprint.
export const setBacks: Record<string, [number, RowFront]> = {
  '0061292': [-8476.95, {
    wall: 0xb3b1ab, trim: 0xf1efe8, door: 0xeeece6, lights: 0x2d2b2a, shutters: 0x6f7f9a,
    solo: true, windows: [[1.8, 1.5], [1.8, 1.5]],
  }],
  '0098387': [-8623.33, {
    wall: 0xa9a59c, trim: 0xf1efe8, door: 0x77777a, tile: 0x6b5048,
    solo: true, hip: true, windows: [[1.6, 1.5], [1.6, 1.5]],
  }],
  '0085662': [-8629.68, {
    wall: 0xc9b98f, trim: 0xf0ede4, door: 0xc4b080, lights: 0x3a3d44, shutters: 0x2b2b2d, tile: 0x4f4f52,
    solo: true, gable: 1, windows: [[1.1, 1.3], [1.1, 1.3]],
  }],
  '0085044': [-8631.59, {
    wall: 0xc8b594, trim: 0x8a6a4e, door: 0xeeeae0, entry: 0x7a4a2e, fascia: 0x6a523e,
    solo: true, garage: false, windows: [[2.2, 1.5], [2.2, 1.5]],
  }],
  '0093803': [-8638.1, {
    wall: 0xe6e1d0, trim: 0xf1efe8, door: 0xd9d3c3, lower: 0x9a5a48,
    solo: true, rail: 1, iron: 0x7fa39b, windows: [[2.2, 1.7], [2.2, 1.7]],
  }],
  '0099909': [-8668.16, {
    wall: 0x565d70, trim: 0x363b4a, door: 0x474d5e, glass: 0xb9bcc0, tile: 0x3a3c42,
    solo: true, drop: 1.7, gable: 1, windows: [[1.6, 1.3], [1.6, 1.3]],
  }],
  '0074460': [-8660.53, {
    wall: 0xded5bd, trim: 0xf0ede4, door: 0xc9a57e, solo: true, windows: [[1.1, 1.2], [1.1, 1.2]],
  }],
  '0079430': [-8606.75, {
    wall: 0xe9e7df, trim: 0xf3f1ea, door: 0xe6dcc4, lower: 0xd6c1a3, tile: 0x5b5a58,
    solo: true, gable: 1, shelf: 1, windows: [[1.2, 1.2], [1.2, 1.2]],
  }],
  '0072723': [-8596.38, {
    wall: 0xddd3b5, trim: 0xf3f1ea, door: 0xe3d9b8, solo: true, rail: 1, windows: [[1.4, 1.5], [1.4, 1.5]],
  }],
  '0093306': [-8686.92, {
    wall: 0xd8d3c5, trim: 0xf0eee8, door: 0xf0eeea, lights: 0x3a3d44, tile: 0x6b3a30, brick: 0x8c4a3d,
    solo: true, gable: 1, windows: [[1.2, 1.35], [1.2, 1.35]],
  }],
  '0063884': [-8683.72, {
    wall: 0xe3e0d4, trim: 0xf1efe8, door: 0xe9e5d8, frame: 0x343a52,
    solo: true, rail: 1, iron: 0x343a52, windows: [[1.7, 1.7], [1.7, 1.7]],
  }],
  '0078733': [-8693.73, {
    wall: 0xb5b1ad, trim: 0xf1efe8, door: 0xe3ddd6, lights: 0x3a3d44,
    solo: true, shelf: 1, windows: [[2.1, 1.5], [2.1, 1.5]],
  }],
  '0094100': [-8700.49, {
    wall: 0xc9c3b3, trim: 0xeeeae0, door: 0xf1efea, lights: 0x2c3140, tile: 0x3c3f46, fascia: 0x2f3650,
    shutters: 0xeeeae0, solo: true, hip: true, steep: true, rail: 1, iron: 0x2c3140,
    windows: [[1.5, 1.5], [1.5, 1.5]],
  }],
  '0048091': [-8681.63, {
    wall: 0xe9cfcf, trim: 0xe0b2af, door: 0xe6bcb8,
    solo: true, windows: [[1.8, 1.5], [1.8, 1.5]],
  }],
  '0077751': [-8754.55, {
    wall: 0xd8c6b0, trim: 0xf0ebdf, door: 0xd3bba0, lights: 0x4a4540,
    solo: true, windows: [[2, 1.7], [2, 1.7]],
  }],
}

// One stucco or sided front over its garages. Heights follow the
// existing roof line, so only the street wall is replaced.
export function rowFront(w: Wall, base: number, roofline: number, near: boolean, s: RowFront) {
  const top = roofline - (s.drop ?? 0)
  const count = s.solo ? 1 : 2
  const half = w.len / count
  const floor = top - (s.tower ? s.eave ?? 0.86 : 0) - (s.storey ?? 2.96)
  const ground = base
  if (s.hung !== undefined) {
    base = floor - 0.05
    if (s.hung) w.ledge(s.wall, w.len / 2, floor, w.len, 0.1, s.hung, -s.hung / 2)
  }
  const frame = s.frame ?? s.trim
  const fascia = s.fascia ?? s.trim
  const tile = s.tile ?? 0x5f5a56
  const glass = s.glass ?? 0x5d6872
  const sash = s.sash ?? s.trim
  const leaf = s.leaf ?? 0.36
  const depth = (side: Side) => (s.bay === side || s.bay === 0 ? 0.48 : 0)
  const sideOf = (u: number): Side => s.solo || u > half ? 1 : -1
  // How far the upper wall stands out at one place.
  const outAt = (u: number) => (s.jut && u > s.jut[0] && u < s.jut[1]) || (s.gambrel && Math.abs(u - s.gambrel[0]) < s.gambrel[1])
    ? 0.35 : depth(sideOf(u))
  // The eave stands lower over a low part of the wall.
  const eaveAt = (u: number) =>
    top - (s.cut && !s.inset && (s.cut[0] < 0 ? u < -s.cut[0] : u > w.len - s.cut[0]) ? s.cut[1] : 0)
  // The plane of the wall, left open where a porch goes in.
  const holes = (s.porches ?? []).map(({ open: [from, to, , below] }) => [from, to, floor - below])
  const plain = (paint: number, from: number, foot: number, width: number, height: number, out = 0) => {
    let at = from
    for (const [l, r, head] of holes) {
      const a = Math.max(at, l), b = Math.min(from + width, r)
      if (b <= a || foot >= head) continue
      if (a > at) w.face('flat', paint, at, foot, a - at, height, out)
      if (foot + height > head) w.face('flat', paint, a, head, b - a, foot + height - head, out)
      at = b
    }
    if (from + width > at) w.face('flat', paint, at, foot, from + width - at, height, out)
  }
  for (const porch of s.porches ?? []) {
    const [from, to, deep, below] = porch.open, head = floor - below, mid = (from + to) / 2, wide = to - from
    const inner = porch.wall ?? s.lower ?? s.wall, paint = porch.paint ?? s.trim
    const [x, , z] = w.pt(mid, 0), grade = w.b.at(x, z), sill = grade + (porch.rise ?? 0.1)
    w.face('flat', inner, from, base, wide, head - base, -deep)
    w.b.quad('flat', inner, w.pt(from, base, 0), w.pt(from, base, -deep), w.pt(from, head, -deep), w.pt(from, head, 0))
    w.b.quad('flat', inner, w.pt(to, base, -deep), w.pt(to, base, 0), w.pt(to, head, 0), w.pt(to, head, -deep))
    w.b.quad('flat', inner, w.pt(from, head, -deep), w.pt(to, head, -deep), w.pt(to, head, 0), w.pt(from, head, 0))
    // Each step but the last leaves the one above it set back by a tread.
    const count = porch.rise ? Math.round(porch.rise / 0.17) : 1
    for (let j = 0; j < count; j++) {
      const back = deep - j * 0.27, h = sill - (count - 1 - j) * 0.17
      w.ledge(porch.floor ?? 0x9b968e, mid, (base + h) / 2, wide, h - base, back, back / 2 - deep)
      if (near && j) w.ledge(0x4a4846, mid, h - 0.155, wide, 0.03, 0.02, back - deep)
    }
    if (porch.door) {
      const [at, colour] = porch.door
      w.face('flat', s.trim, at - 0.53, sill, 1.06, 2.14, 0.02 - deep)
      w.face('flat', colour, at - 0.45, sill, 0.9, 2.06, 0.04 - deep)
    }
    for (const [l, r, height, colour] of porch.sills ?? [])
      w.ledge(colour ?? s.lower ?? s.wall, (l + r) / 2, (base + grade + height) / 2, r - l, grade + height - base, 0.2, -0.1)
    for (const [at, width] of porch.posts ?? []) w.ledge(paint, at, (grade + head) / 2, width, head - grade, Math.min(width, 0.2), -0.1)
    if (porch.arch) {
      // The wall fills the corners over the curve.
      const round = porch.arch > wide / 3, lean = round ? wide / 2 : porch.arch
      for (const side of [-1, 1]) for (let j = 0; j < 6; j++) {
        const rim = (j: number, flat?: true) => w.pt((side < 0 ? from + lean : to - lean) + side * lean * Math.cos(j * Math.PI / 12),
          flat ? head : head - porch.arch! * (1 - Math.sin(j * Math.PI / 12)))
        const ring = [rim(j), rim(j + 1), rim(j + 1, true), rim(j, true)] as const
        if (side < 0) w.b.quad('flat', s.lower ?? s.wall, ...ring)
        else w.b.quad('flat', s.lower ?? s.wall, ring[1], ring[0], ring[3], ring[2])
      }
    }
    if (!near) continue
    if (porch.gate) {
      const [l, r, colour] = porch.gate, count = Math.max(3, Math.round((r - l) / 0.16))
      for (let j = 0; j <= count; j++) w.ledge(colour, l + j * (r - l) / count, (sill + head) / 2, 0.03, head - sill, 0.03, -0.08)
      for (const h of [0.12, 1.05]) w.ledge(colour, (l + r) / 2, sill + h, r - l, 0.05, 0.04, -0.08)
    }
    for (const [l, r, foot, height] of porch.rails ?? []) {
      const lo = grade + foot, across = Math.max(1, Math.round((r - l) / height)), up = Math.max(1, Math.round(height / (r - l) / 1.4))
      for (let j = 0; j <= up; j++) w.ledge(paint, (l + r) / 2, lo + j * height / up, r - l, 0.05, 0.05, -0.06)
      for (let j = 0; j <= across; j++) w.ledge(paint, l + j * (r - l) / across, lo + height / 2, 0.05, height, 0.05, -0.06)
      for (let j = 0; j < across; j++) for (let k = 0; k < up; k++) for (const lean of [0, 1])
        w.b.rod(paint, w.pt(l + (j + lean) * (r - l) / across, lo + k * height / up, -0.06), w.pt(l + (j + 1 - lean) * (r - l) / across, lo + (k + 1) * height / up, -0.06), 0.045)
    }
  }
  const gable = (start: number, width: number, out: number, rise: number, top: number) => {
    const o = out + 0.3, mid = start + width / 2
    const l = w.pt(start - 0.14, top, o), r = w.pt(start + width + 0.14, top, o), peak = w.pt(mid, top + rise, o)
    const bl = w.pt(start - 0.14, top, -4), br = w.pt(start + width + 0.14, top, -4), back = w.pt(mid, top + rise, -4)
    w.b.triangle('flat', s.end ?? s.wall, l, r, peak)
    w.b.quad('flat', tile, bl, l, peak, back)
    w.b.quad('flat', tile, r, br, back, peak)
    w.b.triangle('flat', tile, br, bl, back)
    for (const eave of [l, r]) w.b.rod(s.rake ?? s.trim, eave, peak, 0.13)
    w.ledge(s.rake ?? s.trim, mid, top, width + 0.28, 0.12, out + 0.34, out / 2 + 0.15)
  }
  // Posts carry the roof over a balcony the width of the house or of one half.
  const gallery = (deck: number, head: number, braced: boolean, start = 0, width = w.len) => {
    const paint = s.iron ?? 0xf1efe8, reach = 0.95
    w.ledge(s.trim, start + width / 2, deck - 0.06, width + 0.1, 0.14, reach + 0.1, reach / 2)
    if (!near) return
    for (const h of [0.08, 0.86]) w.ledge(paint, start + width / 2, deck + h, width, 0.06, 0.06, reach)
    if (s.level) w.ledge(paint, start + width / 2, deck + 0.47, width, 0.06, 0.06, reach)
    for (let j = 0; j <= 4; j++) {
      const l = start + j * width / 4, r = l + width / 4
      if (s.level && (j % 2 || (j === 2 && width < 5))) continue
      w.ledge(paint, l, (deck + head) / 2, 0.1, head - deck, 0.1, reach)
      if (j === 4 || !braced) continue
      w.b.rod(paint, w.pt(l, deck + 0.08, reach), w.pt(r, deck + 0.86, reach), 0.045)
      w.b.rod(paint, w.pt(l, deck + 0.86, reach), w.pt(r, deck + 0.08, reach), 0.045)
    }
  }
  // Third-storey windows, in the wall or in boxes standing `out` from it.
  const upperWindows = (out: number, dormer: boolean) => s.third?.forEach(([span, height], i, all) => {
    const u = w.len * (i + 0.5) / all.length, sill = roofline - 0.5 - height
    if (dormer) {
      w.ledge(s.trim, u, sill + height / 2, span + 0.24, height + 0.24, 1.1, out - 0.55)
      w.ledge(tile, u, sill + height + 0.17, span + 0.5, 0.1, 1.3, out - 0.55)
    } else {
      w.face('flat', sash, u - span / 2, sill, span, height, out + 0.03)
      if (s.shutters !== undefined) for (const dx of [-1, 1])
        w.face('flat', s.shutters, u + dx * (span / 2 + 0.22) - 0.18, sill, 0.36, height, out + 0.03)
    }
    w.face('flat', glass, u - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, out + 0.05)
    if (near) for (const t of [0.25, 0.75])
      w.face('flat', sash, u + span * (t - 0.5) - 0.025, sill, 0.05, height, out + 0.07)
  })
  if (s.drop && !s.terrace && !s.bare && (!s.hip || s.slope)) {
    // The taller block stands behind the eave in the photographs.
    w.face('flat', s.block ?? s.wall, 0, top, w.len, roofline - top)
    if (s.third) upperWindows(0, false)
    else {
      w.face('flat', s.trim, w.len * 0.3 - 0.9, top + 0.3, 1.8, 0.85, 0.03)
      w.face('flat', glass, w.len * 0.3 - 0.82, top + 0.38, 1.64, 0.69, 0.05)
    }
    if (s.deck) {
      const width = s.deck === true ? w.len : half, start = s.deck === 1 ? w.len - width : 0
      gallery(top, s.open ? top + 0.89 : roofline, s.iron === undefined, start, width)
      w.ledge(fascia, start + width / 2, roofline + 0.02, width + 0.3, 0.16, 1.5, 0.55)
    }
    if (s.deck !== true) w.ledge(fascia, w.len / 2, roofline + 0.02, w.len + 0.3, 0.16, 0.5, 0.1)
    if (s.crown === 0) gable(w.len * 0.27, w.len * 0.46, 0, 1, roofline)
    else if (s.crown) gable(s.crown < 0 ? 0 : half, half, 0, 1, roofline)
  }
  if (s.attic) {
    const [from, to, set, deep, high, skew = 0] = s.attic, drift = skew * deep, paint = s.block ?? s.wall, head = top + high
    const front = w.pt(from, top, -set), side = w.pt(to, top, -set)
    const rear = [w.pt(to + drift, top, -set - deep), w.pt(from + drift, top, -set - deep)]
    const up = (p: [number, number, number]): [number, number, number] => [p[0], head, p[2]]
    const ring = [front, side, ...rear]
    for (let j = 0; j < 4; j++) w.b.quad('flat', paint, ring[j], ring[(j + 1) % 4], up(ring[(j + 1) % 4]), up(ring[j]))
    if (s.loft) {
      const mid = (from + to) / 2, at = (u: number, back: number, h: number) => w.pt(u + skew * back, h, -set - back)
      const [l, r, peak] = [at(from - 0.3, -0.3, head), at(to + 0.3, -0.3, head), at(mid, -0.3, head + s.loft)]
      const [bl, br, back] = [at(from - 0.3, deep, head), at(to + 0.3, deep, head), at(mid, deep, head + s.loft)]
      w.b.triangle('flat', s.end ?? paint, l, r, peak)
      w.b.quad('flat', tile, bl, l, peak, back)
      w.b.quad('flat', tile, r, br, back, peak)
      w.b.triangle('flat', paint, br, bl, back)
      for (const eave of [l, r]) w.b.rod(s.rake ?? s.trim, eave, peak, 0.14)
    } else if (s.crest) {
      // The ridge runs along the longer side, hipped at both ends.
      const long = to - from, run = Math.min(long, deep) / 2
      const at = (u: number, back: number, h: number) => w.pt(from + u + skew * back, h, -set - back)
      const eaves = [at(-0.3, -0.3, head), at(long + 0.3, -0.3, head), at(long + 0.3, deep + 0.3, head), at(-0.3, deep + 0.3, head)]
      const [l, r] = long > deep ? [at(run, run, head + s.crest), at(long - run, run, head + s.crest)]
        : [at(run, run, head + s.crest), at(run, deep - run, head + s.crest)]
      if (long > deep) {
        w.b.quad('flat', tile, eaves[0], eaves[1], r, l)
        w.b.triangle('flat', tile, eaves[1], eaves[2], r)
        w.b.quad('flat', tile, eaves[2], eaves[3], l, r)
        w.b.triangle('flat', tile, eaves[3], eaves[0], l)
      } else {
        w.b.triangle('flat', tile, eaves[0], eaves[1], l)
        w.b.quad('flat', tile, eaves[1], eaves[2], r, l)
        w.b.triangle('flat', tile, eaves[2], eaves[3], r)
        w.b.quad('flat', tile, eaves[3], eaves[0], l, r)
      }
    } else w.b.quad('flat', tile, up(front), up(side), up(rear[0]), up(rear[1]))
    w.ledge(fascia, (from + to) / 2, head, to - from + 0.5, 0.2, 0.7, -set + 0.1)
    for (const u of [from, to]) w.b.rod(fascia, w.pt(u, head, -set), w.pt(u + drift, head, -set - deep), 0.2, 'matte', 'box')
    s.third?.forEach(([span, height], i, all) => {
      if (!span) return
      const at = from + (to - from) * (i + 0.5) / all.length, sill = head - 0.55 - height
      w.face('flat', sash, at - span / 2, sill, span, height, -set + 0.03)
      w.face('flat', glass, at - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, -set + 0.05)
      if (near) for (const t of [1 / 3, 2 / 3]) w.face('flat', sash, at + span * (t - 0.5) - 0.025, sill, 0.05, height, -set + 0.07)
    })
  }
  for (const [from, to, back, front, fall = 0] of s.fill ?? []) {
    const width = to - from, thick = back + front, head = top - fall, sill = Math.min(floor, head)
    w.ledge(s.lower ?? s.wall, from + width / 2, (ground + sill) / 2, width, sill - ground, thick, (front - back) / 2)
    if (head > floor) w.ledge(s.wall, from + width / 2, (floor + head) / 2, width, head - floor, thick, (front - back) / 2)
    if (fall) w.ledge(s.trim, from + width / 2, head, width + 0.06, 0.1, thick + 0.1, (front - back) / 2)
  }
  const whole = (s.fill ?? []).filter((f) => !f[4])
  const [begin, finish] = [Math.min(0, ...whole.map((f) => f[0])), Math.max(w.len, ...whole.map((f) => f[1]))]
  if (s.belt) {
    w.face('flat', s.belt[0], begin, floor - s.belt[1] / 2, finish - begin, s.belt[1], 0.018)
    if (s.bay) w.face('flat', s.belt[0], s.bay < 0 || s.solo ? 0 : half, floor - 0.02, half, s.belt[1], depth(s.bay) + 0.012)
  }
  if (near) for (const [from, length, step, paint] of s.joints ?? [])
    for (let h = top - step; h > base; h -= step) {
      // Under the roof of a low room the boards end at its eave.
      if ((s.slope || (s.cut && Math.abs(s.cut[0]) > w.len)) && h > eaveAt(from + length / 2)) continue
      plain(paint, from, h, length, 0.035, 0.02 + (s.jut && h > floor ? outAt(from + length / 2) : 0))
    }
  if (near) for (const [from, to, step, paint, foot, high, out] of s.battens ?? [])
    for (let u = from + step / 2; u < to; u += step) w.face('flat', paint, u - 0.02, top - foot, 0.04, high, out)
  if (near) for (const [from, to, out, height] of s.hedges ?? []) {
    const count = Math.max(1, Math.round((to - from) / 1.2)), width = (to - from) / count
    for (let j = 0; j < count; j++) {
      const u = from + (j + 0.5) * width, [x, , z] = w.pt(u, 0, out), foot = w.b.at(x, z), tall = height * (1 + 0.05 * Math.sin(j * 2.4))
      w.ledge(j % 2 ? 0x46582c : 0x3f5029, u, foot + tall / 2 - 0.15, width + 0.04, tall + 0.3, Math.min(0.9, height), out)
    }
  }
  if (s.gable === 0) gable(0, w.len, s.bay === undefined || s.gables ? 0 : 0.48, 1.7, top)
  if (s.hip) {
    const o = (s.rail === 0 ? 0.95 : s.gambrel ? -0.2 : s.jut ? 0.28 : s.bay === undefined && s.band === undefined ? 0 : 0.48) + 0.4
    // With a drop the hip climbs from the eave to the measured roofline.
    const rise = (s.bare ? s.pitch : undefined) ?? s.drop ?? s.pitch ?? 1.1, inset = s.drop ? 2.3 : 1.7, back = s.drop ? -3.4 : -2.6
    const square = (side: Side) => s.flush === side || s.flush === 0
    // Beside a wing a steep roof covers the taller half alone.
    const last = s.pass !== undefined && s.cut && s.cut[0] > 0 ? w.len - s.cut[0] : w.len
    const l = s.hip === 1 || (s.steep && !s.solo && s.wing === -1) ? half : s.cut && s.cut[0] < 0 ? -s.cut[0] - 0.3
      : (square(-1) ? 0 : -0.3) - (s.spread?.[0] ?? 0)
    const r = s.hip === -1 || (s.steep && !s.solo && s.wing === 1) ? half : square(1) ? w.len : last + 0.3 + (s.spread?.[1] ?? 0)
    const a = w.pt(l, top, o), b = w.pt(r, top, o)
    if (s.steep) {
      // The slope faces the street only and ends square against its neighbours.
      // Over a third storey it climbs the whole drop, unless the block
      // shows above it.
      const up = top + (s.slope ?? s.rise ?? s.drop ?? 1.35), rear = s.slope ? 0.06 : o - 0.95
      const c = w.pt(r, up, rear), d = w.pt(l, up, rear)
      w.b.quad('flat', tile, a, b, c, d)
      w.b.triangle('flat', tile, w.pt(l, top, rear), a, d)
      w.b.triangle('flat', tile, b, w.pt(r, top, rear), c)
      if (s.barn) {
        const [wide, rise] = s.barn, out = o + 0.02
        const at = (dx: number, h: number, deep: number) => w.pt(w.len / 2 + dx, top + h, deep)
        const foot = wide / 2, knee = foot * 0.72, bend = rise * 0.62
        w.b.quad('flat', s.end ?? s.wall, at(-foot, 0, out), at(foot, 0, out), at(knee, bend, out), at(-knee, bend, out))
        w.b.triangle('flat', s.end ?? s.wall, at(-knee, bend, out), at(knee, bend, out), at(0, rise, out))
        for (const [x0, y0, x1, y1] of [[foot, 0, knee, bend], [knee, bend, 0, rise]]) {
          w.b.quad('flat', tile, at(-x0, y0, -3), at(-x0, y0, out), at(-x1, y1, out), at(-x1, y1, -3))
          w.b.quad('flat', tile, at(x0, y0, out), at(x0, y0, -3), at(x1, y1, -3), at(x1, y1, out))
          for (const side of [-1, 1]) w.b.rod(s.rake ?? tile, at(side * x0, y0, out), at(side * x1, y1, out), 0.12)
        }
        upperWindows(out, false)
      } else if (s.drop && !s.slope) upperWindows(o - 0.3, true)
    } else {
      const c = w.pt(square(1) ? r : r - 0.3 - inset, top + rise, back)
      const d = w.pt(square(-1) ? l : l + 0.3 + inset, top + rise, back)
      w.b.quad('flat', tile, a, b, c, d)
      // Seen from behind, over a lower part, the ridge has a far slope too.
      if (!s.drop || s.bare) w.b.quad('flat', tile, w.pt(r, top, back - 2), w.pt(l, top, back - 2), d, c)
      if (s.flush === 0) {
        w.b.triangle('flat', s.wall, w.pt(l, top, back - 2), a, d)
        w.b.triangle('flat', s.wall, b, w.pt(r, top, back - 2), c)
      } else if (s.flush !== -1) w.b.triangle('flat', tile, w.pt(l, top, back - 2), a, d)
      else if (s.turn === undefined)
        w.b.quad('flat', s.wall, w.pt(0, top, 0), w.pt(0, top, back), w.pt(0, top + rise, back), w.pt(0, top + rise, 0))
      if (s.flush === undefined || s.flush < 0) w.b.triangle('flat', tile, b, w.pt(r, top, back - 2), c)
      else if (s.flush && s.turn === undefined) w.b.quad('flat', s.wall, w.pt(w.len, top, back), w.pt(w.len, top, 0),
        w.pt(w.len, top + rise, 0), w.pt(w.len, top + rise, back))
    }
    w.ledge(fascia, (l + r) / 2, top, r - l, 0.12, 0.16, o)
    // The underside of the eave, or the sky shows between it and the wall.
    w.ledge(fascia, (l + r) / 2, top - 0.03, r - l, 0.05, o, o / 2)
  }
  for (const at of s.brows ?? []) gable(at - 0.65, 1.3, 0.14, 0.48, top + 0.06)
  if (s.peak) gable(s.peak[0] - s.peak[1] / 2, s.peak[1], outAt(s.peak[0]), s.peak[2], eaveAt(s.peak[0]))
  if (s.saddle) {
    const [from, to, deep, rise, fall, along = false, stand = 0] = s.saddle
    const [x0, , z0] = w.pt(0, 0, stand), [x1, , z1] = w.pt(w.len, 0, stand)
    const plane = stand ? new Wall(w.b, x0, z0, x1, z1) : w
    ridge(plane, from, to, top - fall, top - fall + rise, deep, tile, s.end ?? s.wall, along, 0.3)
    if (!along) for (const u of [from - 0.08, to + 0.08])
      w.b.rod(s.rake ?? s.trim, w.pt(u, top - fall, stand + 0.32), w.pt((from + to) / 2, top - fall + rise, stand + 0.32), 0.14)
  }
  for (const [u0, fall0, u1, fall1, deep, stand = 0] of s.slopes ?? []) {
    const [a, b] = u0 < u1 ? [[u0, top - fall0], [u1, top - fall1]] : [[u1, top - fall1], [u0, top - fall0]]
    const lo = Math.min(a[1], b[1]), on = ([u, y]: number[], out: number) => w.pt(u, y, stand + out)
    w.b.quad('flat', tile, on(a, 0.3), on(b, 0.3), on(b, -deep), on(a, -deep))
    w.b.triangle('flat', s.end ?? s.wall, on([a[0], lo], 0.02), on([b[0], lo], 0.02), a[1] > b[1] ? on(a, 0.02) : on(b, 0.02))
    w.b.rod(s.rake ?? s.trim, on(a, 0.32), on(b, 0.32), 0.14)
  }
  if (s.flank) {
    const [deep, fell] = s.flank
    if (deep > 0) w.b.quad('flat', s.wall, w.pt(0, top - fell, -deep), w.pt(0, top - fell, 0), w.pt(0, top, 0), w.pt(0, top, -deep))
    else w.b.quad('flat', s.wall, w.pt(w.len, top - fell, 0), w.pt(w.len, top - fell, deep), w.pt(w.len, top, deep), w.pt(w.len, top, 0))
  }
  for (const [from, to, fall, rise, lean, out, deep, square] of s.mansards ?? []) {
    const lo = top - fall, hi = lo + rise, x = Math.min(lean, (to - from) / 2), z = Math.min(lean, (out + deep) / 2)
    const [l, r] = [square === -1 ? from : from + x, square === 1 ? to : to - x]
    const eave = [w.pt(from, lo, out), w.pt(to, lo, out), w.pt(to, lo, -deep), w.pt(from, lo, -deep)]
    const head = [w.pt(l, hi, out - z), w.pt(r, hi, out - z), w.pt(r, hi, z - deep), w.pt(l, hi, z - deep)]
    for (let j = 0; j < 4; j++) w.b.quad('flat', tile, eave[j], eave[(j + 1) % 4], head[(j + 1) % 4], head[j])
    w.b.quad('flat', tile, head[0], head[1], head[2], head[3])
    w.b.quad('flat', fascia, eave[3], eave[2], eave[1], eave[0])
    w.ledge(fascia, (from + to) / 2, lo, to - from + 0.06, 0.14, 0.12, out)
    for (const [u, side] of [[from, -1], [to, 1]]) if (square !== side)
      w.b.rod(fascia, w.pt(u, lo, out), w.pt(u, lo, -deep), 0.14, 'matte', 'box')
  }
  for (const [at, width, rise, lift = 0] of s.arches ?? []) {
    // A round head belongs to a dormer, a shallow one to a low wall.
    const round = rise > width * 0.3, out = outAt(at) + 0.24, back = round ? -2.2 : out - 0.4, top = eaveAt(at) + lift
    const curve = (j: number, deep: number) => {
      const t = round ? -Math.cos(j * Math.PI / 8) : j / 4 - 1
      return w.pt(at + t * width / 2, top + 0.06 + rise * (round ? Math.sqrt(Math.max(0, 1 - t * t)) : 1 - t * t), deep)
    }
    for (let j = 0; j < 8; j++) {
      w.b.triangle('flat', s.end ?? s.wall, w.pt(at, top, out), curve(j + 1, out), curve(j, out))
      w.b.quad('flat', round ? tile : s.trim, curve(j, out), curve(j + 1, out), curve(j + 1, back), curve(j, back))
      if (!round) w.b.triangle('flat', s.wall, w.pt(at, top, back), curve(j, back), curve(j + 1, back))
      w.b.rod(s.rake ?? s.trim, curve(j, out), curve(j + 1, out), 0.13)
    }
  }
  for (const [at, width, out, foot, rise, neck = width] of s.stacks ?? []) {
    const brick = s.flue ?? s.wall, lo = floor + foot, hi = top + rise, back = out - 0.8
    const ring = (h: number, width: number) =>
      [w.pt(at - width / 2, h, out), w.pt(at + width / 2, h, out), w.pt(at + width / 2, h, back), w.pt(at - width / 2, h, back)]
    const under = ring(lo, width), over = ring(hi, neck)
    for (let j = 0; j < 4; j++) w.b.quad('flat', brick, under[j], under[(j + 1) % 4], over[(j + 1) % 4], over[j])
    w.b.quad('flat', brick, under[3], under[2], under[1], under[0])
    w.ledge(brick, at, hi, neck + 0.18, 0.16, 0.98, out - 0.4)
    w.ledge(0x3c3a3a, at, hi + 0.22, 0.34, 0.34, 0.34, out - 0.4)
  }
  if (s.lattice) {
    const [at, width, paint] = s.lattice, reach = 0.72, screen = 0.62
    w.ledge(fascia, at, top + 0.02, width + 0.3, 0.2, reach + 0.3, (reach + 0.3) / 2)
    w.ledge(s.upper ?? s.wall, at, floor - 0.06, width, 0.12, reach + 0.08, reach / 2)
    for (const side of [-1, 1]) {
      const u = at + side * (width - screen) / 2
      w.ledge(s.upper ?? s.wall, at + side * (width - 0.85) / 2, floor + 0.42, 0.85, 0.86, 0.06, reach)
      if (!near) continue
      for (const dx of [-1, 1]) w.ledge(paint, u + dx * screen / 2, (floor + 0.85 + top) / 2, 0.07, top - floor - 0.85, 0.07, reach)
      for (let j = 0; j < 3; j++) for (const lean of [-1, 1]) {
        const step = (top - floor - 0.95) / 3, h = floor + 0.9 + j * step
        w.b.rod(paint, w.pt(u - lean * screen / 2, h, reach), w.pt(u + lean * screen / 2, h + step, reach), 0.05)
      }
    }
    w.ledge(paint, at, floor + 0.86, width, 0.07, 0.07, reach)
    if (near) for (let j = 0; j < 2; j++) {
      const open = width - 1.7, l = at - open / 2 + j * open / 2, r = l + open / 2
      for (const lean of [0, 1]) w.b.rod(paint, w.pt(l, floor + (lean ? 0.84 : 0.05), reach), w.pt(r, floor + (lean ? 0.05 : 0.84), reach), 0.05)
    }
  }
  if (s.drum) {
    const [at, run, out, plain] = s.drum, head = top + (s.parapet ?? 0), pane = s.windows[1]
    const curve = (j: number, h: number, lift = 0) => {
      const t = (run < 0 ? j : 5 - j) * Math.PI / 10
      return w.pt(at + (run + Math.sign(run) * lift) * Math.cos(t), h, (out + lift) * Math.sin(t))
    }
    for (let j = 0; j < 5; j++) {
      w.b.quad('flat', s.upper ?? s.wall, curve(j, floor), curve(j + 1, floor), curve(j + 1, head), curve(j, head))
      w.b.triangle('flat', s.trim, w.pt(at, head, 0), curve(j, head), curve(j + 1, head))
      w.b.triangle('flat', s.trim, w.pt(at, floor, 0), curve(j + 1, floor), curve(j, floor))
      w.b.rod(fascia, curve(j, top, 0.1), curve(j + 1, top, 0.1), 0.2, 'matte', 'box')
      if (plain || !j || j === 4) continue
      const sill = top - 0.5 - pane[1]
      w.b.quad('flat', 0xa4b2b6, curve(j, sill, 0.03), curve(j + 1, sill, 0.03), curve(j + 1, top - 0.5, 0.03), curve(j, top - 0.5, 0.03))
      if (near) for (let h = sill; h < top - 0.45; h += 0.24) w.b.rod(sash, curve(j, h, 0.04), curve(j + 1, h, 0.04), 0.035)
      if (near) w.b.rod(sash, curve(j, sill, 0.04), curve(j, top - 0.5, 0.04), 0.035)
    }
  }
  // A dark opening at the foot of the wall, with a rounded head or a frame.
  const opening = (at: number, wide: number, foot: number, tall: number) => {
    const spring = s.arched ? tall - 0.42 : tall
    if (!s.arched) w.face('flat', s.trim, at - wide / 2 - 0.08, foot, wide + 0.16, tall + 0.08, 0.02)
    w.face('flat', 0x3c3836, at - wide / 2, foot, wide, spring, 0.04)
    if (s.arched) for (let j = 0; j < 6; j++) {
      const rim = (j: number) => w.pt(at + wide / 2 * Math.cos(j * Math.PI / 6), foot + spring + 0.42 * Math.sin(j * Math.PI / 6), 0.04)
      w.b.triangle('flat', 0x3c3836, w.pt(at, foot + spring, 0.04), rim(j), rim(j + 1))
    }
  }
  const bars = (at: number, wide: number, foot: number, tall: number, paint: number) => {
    for (let j = 0; j <= 7; j++) w.face('flat', paint, at - wide / 2 + j * (wide - 0.03) / 7, foot, 0.03, tall, 0.07)
    for (const h of [0.1, 1.05, tall - 0.13]) w.face('flat', paint, at - wide / 2, foot + h, wide, 0.04, 0.07)
  }
  if (s.pass !== undefined && s.cut) {
    const [length, fell, deep = 3] = s.cut, long = Math.abs(length), mid = length < 0 ? long / 2 : w.len - long / 2
    const [x, , z] = w.pt(mid, 0), foot = w.b.at(x, z), wide = Math.min(1.3, long - 0.24)
    const sill = s.inset ? floor + 0.1 : Math.max(floor + 0.1, top - fell)
    w.face('flat', s.entry ?? 0x2f2c2a, mid - 0.46, sill, 0.92, floor + 2.15 - sill, -deep + 0.04)
    if (s.inset) {
      // The flight leaves a landing a metre deep before the door.
      const count = Math.max(6, Math.round((sill - foot) / 0.19)), run = (deep - 1) / count
      w.ledge(s.pass, mid, (base + sill) / 2, long - 0.06, sill - base, 1, -deep + 0.5)
      for (let j = 0; j < count; j++) {
        const h = foot + (j + 1) * (sill - foot) / count
        w.ledge(s.pass, mid, (base + h) / 2, long - 0.06, h - base, run, -(j + 0.5) * run)
        if (near) w.ledge(0x4a4846, mid, h - 0.16, long - 0.08, 0.05, 0.02, -j * run)
      }
    } else {
      const tall = Math.min(2.45, floor - foot), head = s.arched ? tall - 0.45 : tall - 0.1
      opening(mid, wide, foot, tall)
      for (let h = 0.02; h < head; h += 0.21) w.face('flat', s.pass, mid - wide / 2 + 0.06, foot + h, wide - 0.12, 0.14, 0.055)
      if (near && s.gate !== undefined) bars(mid, wide, foot, head, s.gate)
    }
  }
  if (s.alley) {
    const [from, to, paint, set = 0.4, flank = s.wall] = s.alley, mid = (from + to) / 2, wide = to - from, tread = 0.27
    const [x, , z] = w.pt(mid, 0, -set), foot = w.b.at(x, z), count = Math.max(6, Math.round((floor - foot) / 0.19))
    const step = (floor - foot) / count, end = set + count * tread, outer = Math.abs(from) > Math.abs(to) && from < 0 ? from : to
    for (let j = 0; j < count; j++) {
      const h = foot + (j + 1) * step
      w.ledge(paint, mid, (base + h) / 2, wide, h - base, tread, -set - (j + 0.5) * tread)
      if (near) w.ledge(0x4a4846, mid, h - step + 0.03, wide - 0.04, 0.05, 0.02, -set - j * tread)
    }
    // A landing a metre deep, and the wall with the door behind it.
    const head = top - 0.45
    w.ledge(paint, mid, (base + floor) / 2, wide, floor - base, 1, -end - 0.5)
    w.ledge(flank, mid, (base + head) / 2, wide, head - base, 5, -end - 3.5)
    w.face('flat', 0x37322f, mid - wide / 2 + 0.12, floor, wide - 0.24, 2.15, -end - 0.97)
    // The outer side of the flight is a low plastered wall.
    for (const out of [outer - 0.06, outer + 0.06]) for (const flip of [0, 1]) {
      const a = w.pt(out, foot + 0.75, -set), b = w.pt(out, floor + 0.95, -end), c = w.pt(out, base, -end), d = w.pt(out, base, -set)
      if (flip) w.b.quad('flat', flank, a, b, c, d)
      else w.b.quad('flat', flank, d, c, b, a)
    }
    w.b.rod(s.trim, w.pt(outer, foot + 0.75, -set), w.pt(outer, floor + 0.95, -end), 0.16, 'matte', 'box')
  }
  for (const [at, paint, climb = 0] of s.doors ?? []) {
    const [x, , z] = w.pt(at, 0), grade = w.b.at(x, z), foot = grade + climb * 0.17
    // A whole storey of steps is steeper than a stoop.
    for (let j = 1; j <= climb; j++) {
      const reach = (climb + 1 - j) * (climb > 9 ? 0.2 : 0.26)
      w.ledge(s.steps ?? s.trim, at, grade + j * 0.085, 1.5, j * 0.17, reach, reach / 2)
    }
    w.face('flat', s.trim, at - 0.52, foot, 1.04, 2.2, 0.03)
    w.face('flat', paint, at - 0.44, foot, 0.88, 2.1, 0.05)
  }
  if (near) for (const [from, to, paint, out, height] of s.fences ?? []) {
    const boards = height > 1.3, count = Math.max(1, Math.round((to - from) / (boards ? 2.4 : 0.2))), width = (to - from) / count
    for (let j = 0; j < count; j++) {
      const u = from + (j + 0.5) * width, [x, , z] = w.pt(u, 0, out), foot = w.b.at(x, z)
      w.ledge(paint, u, foot + height / 2 - 0.1, boards ? width : 0.1, height + 0.2, 0.05, out)
      if (boards) for (let k = 1; k < 8 && paint !== s.wall; k++) w.face('flat', 0x8f8d86, u - width / 2 + k * width / 8, foot, 0.02, height, out + 0.03)
      else for (const h of [0.25, height - 0.25]) w.ledge(paint, u, foot + h, width + 0.02, 0.08, 0.04, out - 0.05)
    }
  }
  if (s.balcony) {
    const [at, width, paint, crossed] = s.balcony, deck = floor + 0.02, out = (s.jut || s.gambrel ? outAt(at) : s.bay === undefined ? 0 : 0.48) + 0.8
    w.ledge(s.trim, at, deck - 0.05, width + 0.06, 0.1, 0.82, out - 0.39)
    if (near && !crossed) railing(w, at, deck, width, out, paint)
    else if (near) {
      for (const h of [0.1, 0.88]) w.ledge(paint, at, deck + h, width, 0.07, 0.07, out)
      const bays = Math.round(width / 0.95)
      for (let j = 0; j <= bays; j++) {
        const l = at - width / 2 + j * width / bays, r = l + width / bays
        w.ledge(paint, l, deck + 0.46, 0.07, 0.86, 0.07, out)
        if (j === bays) break
        w.b.rod(paint, w.pt(l, deck + 0.1, out), w.pt(r, deck + 0.88, out), 0.05)
        w.b.rod(paint, w.pt(l, deck + 0.88, out), w.pt(r, deck + 0.1, out), 0.05)
      }
    }
  }
  if (s.canopy) {
    const [at, width, below, rods] = s.canopy
    w.ledge(fascia, at, top - below, width, 0.24, 1.5, 0.75)
    if (near && rods !== undefined) for (let j = 0; j < 4; j++)
      w.ledge(fascia, rods + j * 0.34, top - below / 2 - 0.3, 0.07, below + 0.6, 0.07, 0.6)
  }
  if (s.rail === 0) gallery(floor, top, !s.level)
  if (s.posts) gallery(floor, top, !s.level, (s.posts < 0 ? 0 : half) + 0.15, half - 0.3)
  if (s.band !== undefined) {
    w.ledge(s.band, w.len / 2, floor + 0.5, w.len + 0.08, 1, 0.54, 0.27)
    w.ledge(s.trim, w.len / 2, floor + 1.02, w.len + 0.14, 0.06, 0.6, 0.3)
    if (near) for (const u of [0.05, w.len / 2, w.len - 0.05])
      w.ledge(s.trim, u, (floor + 1 + top) / 2, 0.08, top - floor - 1, 0.08, 0.5)
  }
  for (let i = 0; i < count; i++) {
    const side: Side = s.solo || i ? 1 : -1
    const start = i * half
    const u = start + half / 2
    let out = depth(side)
    const low = s.wing === side || (s.solo && s.wing !== undefined)
    const lean = s.solo ? s.wing ?? side : side
    const fall = s.eave ?? 0.86
    const head = low ? top - fall : top
    // The low half of an undivided wall has no garage storey.
    const [cut, short, deep] = s.cut && i === (s.cut[0] < 0 ? 0 : count - 1) ? s.cut : [0, 0]
    const fell = s.inset ? head - base : short
    const long = Math.min(half, Math.abs(cut)), from = cut < 0 ? start : start + half - long
    if (cut) {
      if (!s.inset) plain(s.wall, from, base, long, head - fell - base)
      if (half > long) plain(s.wall, cut < 0 ? start + long : start, base, half - long, head - base)
      if (half > long && s.pass !== undefined && s.lower !== undefined) w.face('flat', s.lower, cut < 0 ? start + long : start, base, half - long, floor - base, 0.008)
      if (half > long && s.pass !== undefined && !s.hip && s.gable === undefined)
        w.ledge(fascia, (cut < 0 ? start + long : start) + (half - long) / 2, top + 0.02, half - long + 0.1, 0.2, 0.86, 0.3)
      if (deep !== undefined && !s.inset) w.ledge(fascia, from + long / 2, head - fell, long + 0.1, deep > 6 ? 0.24 : 0.12, 0.9, deep > 6 ? 0.2 : -0.35)
      if (deep) {
        const join = cut < 0 ? from + long : from, h = head - fell, r = from + long
        const up = h + (s.slope ?? 0), lip = s.slope ? 0.4 : 0, l = s.slope ? from - (s.spread?.[0] ?? 0) : from
        // A cut longer than the wall leaves nothing higher beside the low room.
        const alone = s.solo && Math.abs(cut) > half + 0.5, hipped = s.slope && alone ? s.turn ?? 0 : 0
        w.b.quad('flat', s.slope ? tile : s.trim, w.pt(l, h, lip), w.pt(r, h, lip), w.pt(r - hipped, up, -deep), w.pt(l + hipped, up, -deep))
        if (s.slope && alone) for (const u of [l, r]) for (const flip of [0, 1])
          w.b.triangle('flat', hipped ? tile : s.wall, w.pt(u, h, flip ? -deep : hipped && lip), w.pt(u, h, flip ? hipped && lip : -deep),
            w.pt(u === l ? u + hipped : u - hipped, up, -deep))
        if (s.slope && s.turn === 0 && !alone) {
          const u = cut < 0 ? from : r, feet = [w.pt(u, h, 0), w.pt(u, h, -deep)] as const, peak = w.pt(u, up, -deep)
          w.b.triangle('flat', s.wall, feet[0], feet[1], peak)
          w.b.triangle('flat', s.wall, feet[1], feet[0], peak)
        }
        if (cut < 0 && !alone) w.b.quad('flat', s.wall, w.pt(join, h, -deep), w.pt(join, h, 0), w.pt(join, head, 0), w.pt(join, head, -deep))
        else if (!alone) w.b.quad('flat', s.wall, w.pt(join, h, 0), w.pt(join, h, -deep), w.pt(join, head, -deep), w.pt(join, head, 0))
        // A part as deep as the house has nothing behind it.
        if (hipped) w.b.quad('flat', tile, w.pt(l, h, -deep), w.pt(r, h, -deep), w.pt(r - hipped, up, -deep), w.pt(l + hipped, up, -deep))
        else if (deep < 6) w.b.quad('flat', s.wall, w.pt(from, h, -deep), w.pt(r, h, -deep), w.pt(r, head, -deep), w.pt(from, head, -deep))
      }
    } else if (s.lower === undefined || (low && !s.solo)) plain(s.wall, start, base, half, head - base)
    else {
      plain(s.lower, start, base, half, floor - base)
      plain(s.wall, start, floor, half, head - floor)
    }
    if (i === 0) for (const [a, length, paint, storey] of s.panels ?? []) {
      const low = s.cut && (s.cut[0] > 0 ? a >= w.len - s.cut[0] - 0.05 : a + length <= 0.05 - s.cut[0]) ? s.cut[1] : 0
      const foot = storey === -1 ? floor : base
      plain(paint, a, foot, length, (storey === 1 ? floor : head - low) - foot, 0.012 + (storey === -1 && s.jut ? outAt(a + length / 2) : 0))
    }
    if (s.jut && !i) {
      const [from, to, brackets] = s.jut, paint = s.upper ?? s.wall
      w.ledge(paint, (from + to) / 2, (floor + top) / 2, to - from, top - floor, 0.35, 0.175)
      w.ledge(paint, (from + to) / 2, floor - 0.02, to - from + 0.08, 0.12, 0.4, 0.2)
      if (near && brackets) for (const u of [from + 0.45, to - 0.45]) w.ledge(paint, u, floor - 0.28, 0.34, 0.4, 0.3, 0.15)
    }
    if (s.gambrel && !i) {
      const [at, foot, knee, bend, rise] = s.gambrel
      const edge = (dx: number, h: number, deep: number) => w.pt(at + dx, h, deep)
      const [lo, mid, hi] = [floor - 0.06, floor + bend, top + rise]
      w.b.quad('flat', s.end ?? s.wall, edge(-foot, lo, 0.35), edge(foot, lo, 0.35), edge(knee, mid, 0.35), edge(-knee, mid, 0.35))
      w.b.triangle('flat', s.end ?? s.wall, edge(-knee, mid, 0.35), edge(knee, mid, 0.35), edge(0, hi, 0.35))
      for (const [x0, y0, x1, y1, back] of [[foot, lo, knee, mid, 0], [knee, mid, 0, hi, -4]]) {
        w.b.quad('flat', tile, edge(-x0, y0, back), edge(-x0, y0, 0.4), edge(-x1, y1, 0.4), edge(-x1, y1, back))
        w.b.quad('flat', tile, edge(x0, y0, 0.4), edge(x0, y0, back), edge(x1, y1, back), edge(x1, y1, 0.4))
        for (const side of [-1, 1]) w.b.rod(s.rake ?? s.trim, edge(side * x0, y0, 0.4), edge(side * x1, y1, 0.4), 0.14)
      }
      w.ledge(s.rake ?? s.trim, at, lo, foot * 2 + 0.1, 0.16, 0.46, 0.23)
    }
    if (out) {
      w.ledge(s.upper ?? s.wall, u, (floor + top) / 2, half, top - floor, out, out / 2)
      w.ledge(s.trim, u, floor - 0.05, half + 0.08, 0.1, out + 0.08, out / 2)
    }
    if (s.gable === side || s.gables === true || s.gables === side) gable(start, half, out, s.rise ?? 1.25, top)
    else if (low) {
      // The slope hides the step between the low eave and the roof behind.
      const edge = lean < 0 ? start - 0.14 : start + half + 0.14
      const join = lean < 0 ? start + half : start
      // A lower eave takes a deeper slope, so the pitch stays that of a house roof.
      const rise = s.turn === undefined ? fall + 0.16 : fall, run = -1.9 - (fall - 0.86) * 1.2, flank = run - 0.5
      const a = w.pt(edge, head, 0.36), b = w.pt(join, head, 0.36)
      const c = w.pt(join, head + rise, run), d = w.pt(edge + lean * -(s.turn ?? 1.3), head + rise, run)
      const rear = w.pt(edge, head, run * 2)
      if (lean < 0) {
        w.b.quad('flat', tile, a, b, c, d)
        if (s.turn === undefined) w.b.triangle('flat', tile, rear, a, d)
        w.b.quad('flat', s.wall, w.pt(join, head, flank), w.pt(join, head, 0), w.pt(join, top, 0), w.pt(join, top, flank))
      } else {
        w.b.quad('flat', tile, b, a, d, c)
        if (s.turn === undefined) w.b.triangle('flat', tile, a, rear, d)
        w.b.quad('flat', s.wall, w.pt(join, head, 0), w.pt(join, head, flank), w.pt(join, top, flank), w.pt(join, top, 0))
      }
      w.ledge(s.trim, u, head, half + 0.2, 0.1, 0.16, 0.36)
    } else if (s.terrace) {
      const [screen, deep] = s.terrace
      if (deep) {
        w.b.quad('flat', s.trim, w.pt(0, top, 0), w.pt(w.len, top, 0), w.pt(w.len, top, -deep), w.pt(0, top, -deep))
        w.b.quad('flat', s.wall, w.pt(w.len, top, -deep), w.pt(w.len, top, 0), w.pt(w.len, roofline, 0),
          w.pt(w.len, roofline, -deep))
      }
      w.ledge(screen, w.len / 2, top + 0.5, w.len, 0.8, 0.05, 0)
      w.ledge(s.trim, w.len / 2, top + 0.95, w.len + 0.06, 0.08, 0.1, 0)
      if (near) for (let j = 0; j <= 3; j++) w.ledge(s.trim, j * w.len / 3, top + 0.48, 0.1, 0.96, 0.1, 0)
    } else if (s.gable !== 0 && !s.hip && !cut && !s.bare)
      w.ledge(fascia, u, top + 0.02, half + 0.26, 0.2, 0.86 + out, 0.3 + out / 2)
    if (s.parapet) {
      w.ledge(s.upper ?? s.wall, u, top + 0.1 + s.parapet / 2, half, s.parapet, 0.26, out - 0.1)
      w.ledge(s.trim, u, top + 0.1 + s.parapet, half + 0.08, 0.07, 0.36, out - 0.1)
    }
    if (near && s.courses && (s.courses[2] ?? side) === side)
      for (let h = floor + s.courses[0]; h < head - 0.1; h += s.courses[0]) {
        const l = s.solo && !cut ? begin : cut < 0 ? start + long : start
        const width = s.solo && !cut ? finish - begin : half - (cut && !s.inset ? long : 0)
        // Where the wall juts out the boards are on its face.
        const [a, b] = s.jut ? [Math.max(l, s.jut[0]), Math.min(l + width, s.jut[1])] : [l, l]
        if (b - a > 0.2) {
          w.face('flat', s.courses[1], a, h, b - a, 0.022, 0.362)
          if (a - l > 0.2) w.face('flat', s.courses[1], l, h, a - l, 0.022, 0.012)
          if (l + width - b > 0.2) w.face('flat', s.courses[1], b, h, l + width - b, 0.022, 0.012)
        } else if (width > 0.2) w.face('flat', s.courses[1], l, h, width, 0.022, out + 0.012)
      }
    if (near && s.quoins !== undefined && s.blocks && !i) for (const at of s.blocks)
      for (let h = floor + 0.3; h < head - 0.3; h += 0.5) w.ledge(s.quoins, at, h, 0.32, 0.2, 0.06, 0.03)
    if (near && s.quoins !== undefined && !s.blocks && s.jut && !i) for (const at of [s.jut[0] + 0.22, s.jut[1] - 0.22])
      for (let h = floor + 0.3; h < top - 0.3; h += 0.5) w.ledge(s.quoins, at, h, 0.4, 0.34, 0.06, 0.37)
    if (near && s.quoins !== undefined && !s.blocks && !s.jut && (!s.bay || s.bay === side)) for (const du of [-1, 1])
      for (let h = floor + 0.3; h < head - 0.3; h += 0.5) w.ledge(s.quoins, u + du * (half / 2 - 0.2), h, 0.32, 0.2, 0.06, out + 0.03)
    const lit = s.blank !== side && s.blank !== 0
    const [span, height] = s.windows[i]
    const sill = head - 0.5 - height
    const open = s.garage === false || (s.single !== undefined && s.single !== side)
    // A door at one end of the half pushes its windows toward the other.
    const shift = open && s.porch ? s.porch * 1.1 : 0
    const gap = s.pair?.[i] ?? 0
    const centre = s.mid?.[i] ?? u - shift
    if (s.jut || s.gambrel) out = outAt(centre)
    const o = out + 0.03
    if (s.awning !== undefined && lit && (s.solo || s.shade === 0 || (s.shade ?? s.bay) === side)) {
      const c = s.mid ? centre : u
      const y = sill + height + 0.06, l = c - span / 2 - 0.2, r = c + span / 2 + 0.2, lip = out + 0.62
      w.b.quad('flat', s.awning, w.pt(l, y - 0.02, lip), w.pt(r, y - 0.02, lip), w.pt(r, y + 0.36, out + 0.04), w.pt(l, y + 0.36, out + 0.04))
      w.b.triangle('flat', s.awning, w.pt(l, y - 0.02, out + 0.04), w.pt(l, y - 0.02, lip), w.pt(l, y + 0.36, out + 0.04))
      w.b.triangle('flat', s.awning, w.pt(r, y - 0.02, lip), w.pt(r, y - 0.02, out + 0.04), w.pt(r, y + 0.36, out + 0.04))
      w.ledge(s.awning, c, y - 0.07, r - l, 0.12, 0.05, lip)
    }
    if (s.oriel === side) {
      // Three sides of glass on a white box, under a small hipped hood.
      const reach = out + 0.55, a = span / 2 + 0.12, b = span / 2 - 0.34, lo = sill - 0.14, hi = sill + height + 0.1
      const plan: [number, number][] = [[-a, out], [-b, reach], [b, reach], [a, out]]
      for (let k = 0; k < 3; k++) {
        const [p, q] = [plan[k], plan[k + 1]]
        const mix = (t: number, h: number, lift: number) =>
          w.pt(u + p[0] + (q[0] - p[0]) * t, h, p[1] + (q[1] - p[1]) * t + lift)
        w.b.quad('flat', sash, mix(0, lo, 0), mix(1, lo, 0), mix(1, hi, 0), mix(0, hi, 0))
        const e = k === 1 ? 0.06 : 0.14
        w.b.quad('flat', glass, mix(e, sill + 0.06, 0.02), mix(1 - e, sill + 0.06, 0.02),
          mix(1 - e, sill + height - 0.06, 0.02), mix(e, sill + height - 0.06, 0.02))
      }
      const rim = ([x, z]: [number, number], h: number, more: number) => w.pt(u + x * more, h, z + (more - 1))
      for (let k = 0; k < 3; k++) {
        const top = (j: number) => w.pt(u + plan[j][0] * 0.6, hi + 0.3, out)
        w.b.quad('flat', tile, rim(plan[k], hi, 1.08), rim(plan[k + 1], hi, 1.08), top(k + 1), top(k))
      }
      w.b.quad('flat', sash, rim(plan[3], lo, 1), rim(plan[2], lo, 1), rim(plan[1], lo, 1), rim(plan[0], lo, 1))
    } else for (const at of !lit ? [] : gap ? [u - shift - gap / 2, u - shift + gap / 2] : [centre]) {
      w.face('flat', sash, at - span / 2, sill, span, height, o)
      w.face('flat', s.blind ?? glass, at - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, o + 0.02)
      if (s.shutters !== undefined && s.plain !== side) for (const dx of [-1, 1])
        w.face('flat', s.shutters, at + dx * (span / 2 + 0.04 + leaf / 2) - leaf / 2, sill, leaf, height, o)
      if (s.shelf === side) w.ledge(s.trim, at, sill - 0.42, span + 0.2, 0.1, 0.3, out + 0.15)
      if (s.apron !== undefined)
        w.ledge(s.apron, at, (floor + sill) / 2, half - 0.16, sill - floor - 0.16, 0.1, out + 0.05)
      if (s.rail === side || (s.twin && s.rail)) {
        const paint = s.iron ?? 0xf1efe8, deck = sill - 0.45, width = span + 0.4, reach = out + 0.66
        w.ledge(s.trim, at, deck - 0.05, width + 0.1, 0.1, 0.7, out + 0.35)
        if (near && s.iron !== undefined) railing(w, at, deck, width, reach, paint)
        else if (near) {
          for (const h of [0.08, 0.82]) w.ledge(paint, at, deck + h, width, 0.06, 0.06, reach)
          for (let j = 0; j <= 3; j++) {
            const l = at - width / 2 + j * width / 3, r = l + width / 3
            w.ledge(paint, l, deck + 0.45, 0.06, 0.8, 0.06, reach)
            if (j === 3) break
            w.b.rod(paint, w.pt(l, deck + 0.08, reach), w.pt(r, deck + 0.82, reach), 0.045)
            w.b.rod(paint, w.pt(l, deck + 0.82, reach), w.pt(r, deck + 0.08, reach), 0.045)
          }
        }
      }
      if (near) {
        for (const t of [0.25, 0.75]) w.face('flat', sash, at + span * (t - 0.5) - 0.025, sill, 0.05, height, o + 0.04)
        w.ledge(s.trim, at, sill - 0.05, span + 0.14, 0.1, 0.2, o + 0.08)
      }
    }
    if (s.tower && !low) {
      const [wide, tall] = s.tower, y = floor + 2.46 - tall
      w.face('flat', s.trim, u - wide / 2, y, wide, tall, o)
      w.face('flat', glass, u - wide / 2 + 0.09, y + 0.09, wide - 0.18, tall - 0.18, o + 0.02)
      if (s.shutters !== undefined && s.plain !== side) for (const dx of [-1, 1])
        w.face('flat', s.shutters, u + dx * (wide / 2 + 0.22) - 0.18, y, 0.36, tall, o)
      if (near) for (const t of [0.25, 0.75])
        w.face('flat', s.trim, u + wide * (t - 0.5) - 0.025, y, 0.05, tall, o + 0.04)
    }
    const [gx, , gz] = w.pt(u, 0)
    const grade = w.b.at(gx, gz)
    if (open) {
      if (s.pass !== undefined) {
        // The passage is drawn with the low part of the wall.
      } else if (s.gate !== undefined && s.arched) {
        const tall = Math.min(2.4, floor - grade - 0.05)
        opening(u, 1.4, grade, tall)
        if (near) bars(u, 1.4, grade, tall - 0.42, s.gate)
      } else if (s.gate !== undefined) {
        // The tunnel to the stair stays dark behind the bars.
        const at = cut ? from + long / 2 : u
        w.face('flat', s.trim, at - 0.78, grade, 1.56, 2.33, 0.02)
        w.face('flat', 0x4f4a46, at - 0.7, grade, 1.4, 2.25, 0.04)
        if (near) {
          for (let j = 0; j <= 7; j++) w.face('flat', s.gate, at - 0.7 + j * 1.37 / 7, grade, 0.03, 2.25, 0.06)
          for (const h of [0.1, 1.05, 2.12]) w.face('flat', s.gate, at - 0.7, grade + h, 1.4, 0.04, 0.06)
        }
      } else if (s.entry !== undefined) {
        // In a narrow wall the door is hard against the end.
        const at = s.canopy ? s.canopy[0] : s.porch ? u + s.porch * (half / 2 - (half < 2.6 ? 0.65 : 1.3)) : u
        const climb = s.climb ?? 5, tread = s.climb ? 0.2 : 0.26
        const [fx, , fz] = w.pt(at, 0)
        const grade = w.b.at(fx, fz)
        const sill = grade + (s.steps === undefined ? 0 : s.climb ? climb * 0.17 : 0.85)
        const l = Math.max(start, at - 0.9), r = Math.min(start + half, at + 0.9)
        w.face('flat', 0x2f2c2a, s.canopy ? at - 0.9 : l, grade, s.canopy ? 1.8 : r - l, sill - grade + 2.3, 0.02)
        w.face('flat', s.trim, at - 0.56, sill, 1.12, 2.15, 0.04)
        w.face('flat', s.entry, at - 0.47, sill, 0.94, 2.06, 0.06)
        if (s.steps !== undefined) for (let j = 1; j <= climb; j++) {
          const reach = (climb + 1 - j) * tread
          w.ledge(s.steps, at, grade + j * 0.085, Math.min(1.7, half), j * 0.17, reach, reach / 2)
        }
      } else if (s.room !== undefined) {
        const [span, height, wall] = s.room, sill = floor - 0.3 - height
        w.face('flat', sash, u - span / 2, sill, span, height, 0.03)
        w.face('flat', glass, u - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, 0.05)
        if (near) for (const t of span < 2.2 ? [0.5] : [1 / 3, 2 / 3])
          w.face('flat', sash, u + span * (t - 0.5) - 0.025, sill, 0.05, height, 0.07)
        if (wall !== undefined) w.ledge(wall, u, grade + 0.45, half - 0.12, 0.9, 0.12, 0.06)
      } else if (s.garage === false && s.brick !== undefined)
        // A planter stands where the other houses have a garage.
        w.ledge(s.brick, u, grade + 0.42, half - 0.5, 0.84, 0.5, 0.25)
      if (s.planter !== undefined) w.ledge(s.planter, u, grade + 0.45, half - 0.2, 0.9, 0.16, 0.08)
      continue
    }
    // Two doors under a front less than six metres wide are narrower.
    const door = s.garage || (s.double ? 4.9 : half < 3 ? half - 0.4 : 2.9), panes = s.double ? 8 : 4
    // A two-car door wider than its half runs on under the other half.
    const g = s.at ?? (!s.double || s.solo || half >= door + 0.2 ? u : side < 0 ? door / 2 + 0.35 : w.len - door / 2 - 0.35)
    const wide = s.double === 2 ? door / 2 - 0.16 : door, lites = s.double === 2 ? 4 : panes
    for (const at of s.double === 2 ? [g - door / 4 - 0.08, g + door / 4 + 0.08] : [g]) {
      w.face('flat', frame, at - wide / 2 - 0.09, base, wide + 0.18, floor - base - 0.12, 0.03)
      w.face('flat', s.door, at - wide / 2, base, wide, floor - base - 0.22, 0.05)
      if (near && s.grid) {
        const [columns, rows, lit = 0, paint = frame] = s.grid, sill = Math.max(base, grade), tall = floor - 0.22 - sill, pane = tall / rows
        if (s.lights !== undefined) w.face('flat', s.lights, at - wide / 2, sill + (rows - 1 - lit) * pane, wide, pane, 0.06)
        for (let j = 0; j <= columns; j++) w.face('flat', paint, at - wide / 2 + j * (wide - 0.08) / columns, sill, 0.08, tall, 0.07)
        for (let j = 0; j <= rows; j++) w.face('flat', paint, at - wide / 2, sill + j * (tall - 0.08) / rows, wide, 0.08, 0.075)
      } else if (near) for (let j = 0; j < lites; j++) {
        if (j < 4) w.face('flat', frame, at - wide / 2, floor - 0.72 - j * 0.49, wide, 0.025, 0.07)
        if (s.lights !== undefined)
          w.face('flat', s.lights, at - wide / 2 + 0.11 + j * wide / lites, floor - 0.63, wide / lites - 0.22,
            0.29, 0.08)
      }
    }
    if (s.vault) {
      // The wall fills the corners beside the curve.
      const reach = wide / 2 + 0.1, head = floor - 0.1, rim = (j: number, flat?: true) =>
        w.pt(g + reach * Math.cos(j * Math.PI / 12), flat ? head : head - s.vault! * (1 - Math.sin(j * Math.PI / 12)), 0.095)
      for (let j = 0; j < 12; j++) w.b.quad('flat', s.lower ?? s.wall, rim(j + 1), rim(j), rim(j, true), rim(j + 1, true))
    }
    if (s.brick !== undefined && !s.solo)
      for (const dx of [-1, 1]) w.ledge(s.brick, g + dx * (door / 2 + 0.3), grade + 0.38, 0.34, 0.76, 0.3, 0.15)
  }
  for (const [at, below, span, height, hung] of s.more ?? []) {
    const side: Side = s.solo || at > half ? 1 : -1
    const head = s.wing === side || (s.solo && s.wing !== undefined) ? top - (s.eave ?? 0.86) : top
    const sill = head - below, o = (sill > floor && at > 0 && at < w.len ? outAt(at) : 0) + 0.03
    w.face('flat', sash, at - span / 2, sill, span, height, o)
    w.face('flat', glass, at - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, o + 0.02)
    if (!near) continue
    for (const t of span < 1.9 ? [0.5] : [0.25, 0.75])
      w.face('flat', sash, at + span * (t - 0.5) - 0.025, sill, 0.05, height, o + 0.04)
    w.ledge(s.trim, at, sill - 0.05, span + 0.14, 0.1, 0.2, o + 0.08)
    if (hung && s.shutters !== undefined) w.face('flat', s.shutters, at + hung * (span / 2 + 0.04 + leaf / 2) - leaf / 2, sill, leaf, height, o)
  }
  for (const [i, [at, below, span, height, rise, paint, rim, stand]] of (s.rounds ?? []).entries()) {
    const sill = top - below, spring = sill + height - rise, o = stand ?? (sill > floor - 0.02 ? outAt(at) : 0) + 0.035 + i * 0.012
    const curve = (j: number) => w.pt(at + span / 2 * Math.cos(j * Math.PI / 12), spring + rise * Math.sin(j * Math.PI / 12), o)
    if (height > rise) w.face('flat', paint, at - span / 2, sill, span, height - rise, o)
    for (let j = 0; j < 12; j++) w.b.triangle('flat', paint, w.pt(at, spring, o), curve(j), curve(j + 1))
    if (!near || rim === undefined) continue
    for (let j = 0; j < 12; j++) w.b.rod(rim, curve(j), curve(j + 1), 0.1)
    for (const side of [-1, 1]) {
      if (height > rise) w.ledge(rim, at + side * span / 2, sill + (height - rise) / 2, 0.1, height - rise, 0.1, o)
      if (span > 1.6) w.ledge(rim, at + side * span / 6, sill + (height - rise * 0.06) / 2, 0.06, height - rise * 0.06, 0.05, o)
    }
    w.ledge(rim, at, sill, span + 0.16, 0.1, 0.16, o)
  }
  for (const [from, to, below, height, out, paint, deep = out] of s.slabs ?? [])
    w.ledge(paint, (from + to) / 2, top - below + height / 2, to - from, height, deep, out - deep / 2)
  for (const [at, up, wide, tall, out, paint, rim] of s.discs ?? []) {
    const edge = (j: number) => w.pt(at + wide * Math.cos(j * Math.PI / 10), top + up + tall * Math.sin(j * Math.PI / 10), out)
    for (let j = 0; j < 20; j++) {
      w.b.triangle('flat', paint, w.pt(at, top + up, out), edge(j), edge(j + 1))
      if (near && rim !== undefined) w.b.rod(rim, edge(j), edge(j + 1), 0.07)
    }
  }
  for (const [at, out, radius, fall, rise, paint, door] of s.turrets ?? []) {
    const eave = top - fall
    const ring = (r: number, t: number, h: number) => w.pt(at + r * Math.sin(t), h, out + r * Math.cos(t))
    for (let j = 0; j < 16; j++) {
      const a = (j / 8 - 1) * Math.PI, b = a + Math.PI / 8
      w.b.quad('flat', paint, ring(radius, a, ground - 0.5), ring(radius, b, ground - 0.5), ring(radius, b, eave), ring(radius, a, eave))
      w.b.triangle('flat', tile, ring(radius + 0.16, a, eave), ring(radius + 0.16, b, eave), w.pt(at, eave + rise, out))
      w.b.rod(tile, ring(radius + 0.16, a, eave), ring(radius + 0.16, b, eave), 0.16)
    }
    if (!door) continue
    const [half, low, high] = door, sill = top - low, spring = top - high
    const edge = (j: number) => half * Math.cos(Math.PI * (1 - j / 12)) / radius
    const head = (j: number) => spring + half * Math.sin(Math.PI * j / 12)
    for (let j = 0; j < 12; j++)
      w.b.quad('flat', 0x35302e, ring(radius + 0.03, edge(j), sill), ring(radius + 0.03, edge(j + 1), sill),
        ring(radius + 0.03, edge(j + 1), head(j + 1)), ring(radius + 0.03, edge(j), head(j)))
  }
  for (const [from, low, to, high, out, paint, thick, far = out] of s.struts ?? [])
    w.b.rod(paint, w.pt(from, top - low, out), w.pt(to, top - high, far), thick, 'matte', 'box')
  if (near) for (const [at, above, paint] of s.swags ?? []) {
    const o = outAt(at) + (above > 0 ? 0.34 : 0.05), y = top + above
    w.b.solid('ball', paint, ...w.pt(at, y, o), 0.26, 0.4, 0.12)
    for (const side of [-1, 1]) for (const [x0, y0, x1, y1] of [[0.1, 0.1, 0.22, -0.05], [0.22, -0.05, 0.4, -0.05], [0.4, -0.05, 0.52, 0.1], [0.52, 0.1, 0.52, -0.04]])
      w.b.rod(paint, w.pt(at + side * x0, y + y0, o), w.pt(at + side * x1, y + y1, o), 0.07)
  }
  if (s.fence) {
    const [from, to, paint] = s.fence, count = Math.round((to - from) / 2.4), width = (to - from) / count
    for (let j = 0; j < count; j++) {
      const u = from + (j + 0.5) * width, [x, , z] = w.pt(u, 0), foot = w.b.at(x, z)
      w.ledge(paint, u, foot + 0.65, width, 1.9, 0.06, -0.1)
      w.ledge(paint, u, foot + 1.94, width, 0.08, 0.14, -0.1)
      if (!near) continue
      w.ledge(paint, u - width / 2, foot + 0.9, 0.12, 2.2, 0.12, -0.06)
      for (let k = 1; k < 8; k++) w.face('flat', 0x4c352c, u - width / 2 + k * width / 8, foot - 0.2, 0.02, 1.8, -0.06)
      for (let k = 0; k < 8; k++) for (const lean of [0, 1])
        w.b.rod(paint, w.pt(u - width / 2 + (k + lean) * width / 8, foot + 1.6, -0.1),
          w.pt(u - width / 2 + (k + 1 - lean) * width / 8, foot + 1.9, -0.1), 0.03)
    }
  }
  if (near) for (const u of s.plants ?? []) shrub(w, u, 0.9, 1.45)
}

// Lakeshore corner, photograph 887130248511973. The long elevation
// faces the cross street, with the garage pair at the west end.
export function lakeshoreCorner(w: Wall, base: number, top: number, near: boolean) {
  const trim = 0xeeeae1, gray = 0x87928c
  const grade = w.b.at(w.x,w.z)
  w.face('flat',gray,0,base,w.len,top-base)
  if (near) for (let h=top-0.24; h>grade; h-=0.18)
    w.face('flat',0x636d68,0,h,w.len,0.016,0.025)
  w.ledge(0x484846,(w.len+9.6)/2,top,w.len-9.28,0.19,0.88,0.34)
  w.ledge(0x504f4b,4.8,top-1.05,9.6,0.15,1.14,0.46)
  w.face('flat',0xaaa8a0,9.6,base,w.len-9.6,top-base-3.13,0.04)
  for (const u of [13.1,16.96]) {
    w.face('flat',0x514f4d,u-1.88,base,3.76,top-base-3.4,0.08)
    w.face('flat',trim,u-1.8,base,3.6,top-base-3.49,0.11)
    if (near) for (let j=1;j<=4;j++)
      w.face('flat',0xc3beb5,u-1.8,top-3.49-j*0.46,3.6,0.02,0.13)
  }
  const peak = w.pt(5.72,top+0.47,0.71)
  const left = w.pt(3,top-1,0.71), right = w.pt(8.44,top-1,0.71)
  w.b.triangle('flat',0xb6b9b4,left,right,peak)
  for (const edge of [left,right]) w.b.rod(trim,edge,peak,0.13)
  w.face('flat',0x302c2c,8.1,grade,1.8,top-grade-1.2,0.1)
  w.face("flat",0x604d44,8.54,grade+0.86,1.14,2.15,0.13)
  w.face("flat",0x343d43,8.65,grade+1.76,0.92,1.12,0.16)
  w.face('flat',0x914f40,3,base,5.12,grade-base+0.94,0.06)
  for (let j=0;j<5;j++) w.ledge(0x945645,9,grade+0.09+j*0.17,1.8,0.18,0.32,1.56-j*0.31)
  for (const [u,y,width] of [[1.6,top-3.54,2.24],[5.72,top-3.19,3.82],[11.96,top-2.2,2.28],[16.75,top-2.2,2.28]]) {
    const x=u-width/2
    w.face('flat',trim,x-0.1,y,width+0.2,1.69,0.1)
    w.face('flat',0x51575b,x,y+0.09,width,1.51,0.14)
    if (near) {
      for (let j=1;j<6;j++) w.face('flat',trim,x+width*j/6,y,0.045,1.69,0.16)
      for (const h of [0.59,1.12]) w.face('flat',trim,x,y+h,width,0.045,0.17)
      for (const s of [x-0.54,x+width+0.1]) w.face('flat',trim,s,y,0.44,1.69,0.12)
      w.ledge(trim,u,y-0.08,width+0.38,0.16,0.39,0.19)
    }
  }
  if (near) for (const u of [0.7,2,6.94,10.6]) shrub(w,u,0.95,u>5?1.85:0.87)
}

// West side of Country Club, bhousel 571497200489048. Only the front
// slope is visible, so taper it into the existing roof behind the ridge.
export function countryClubBay(w: Wall, base: number, top: number, near: boolean) {
  const peach = 0xd7b59f, ivory = 0xeeeae7, slate = 0x494850
  const mid = w.len / 2
  w.face('flat',peach,0,base,w.len,top-base)
  const a=w.pt(-0.14,top,0.28), b=w.pt(w.len+0.14,top,0.28)
  const c=w.pt(w.len-1.6,top+1.52,-2.15), d=w.pt(1.6,top+1.52,-2.15)
  const e=w.pt(0,top,-4.6), f=w.pt(w.len,top,-4.6)
  w.b.quad('flat',slate,a,b,c,d)
  w.b.quad('flat',slate,d,c,f,e)
  w.b.triangle('flat',slate,a,d,e)
  w.b.triangle('flat',slate,b,f,c)
  w.ledge(ivory,mid,top,w.len+0.26,0.13,0.55,0.09)
  for (const side of [-1,1]) {
    const u = mid+side*1.98
    w.face('flat',0x665653,u-1.52,base,3.04,top-base-3.29,0.04)
    w.face('flat',ivory,u-1.43,base,2.86,top-base-3.37,0.07)
    if (near) for (let j=0;j<4;j++)
      w.face('flat',0xbcb9b4,u-1.43,top-3.84-j*0.47,2.86,0.024,0.09)
    const bay = side>0
    const depth = bay ? 0.57 : 0.06
    if (bay) {
      w.ledge(peach,u,top-1.46,3.73,2.92,0.54,0.27)
      w.b.triangle('flat',peach,w.pt(u-0.92,top,depth),w.pt(u+0.92,top,depth),w.pt(u,top+0.77,depth))
      if (near) for (const dx of [-1.52,1.52]) {
        w.ledge(0xb9947a,u+dx,top-3.08,0.32,0.32,0.39,0.23)
        for (let j=0;j<7;j++) w.ledge(peach,u+dx,top-0.23-j*0.39,0.41,0.34,0.09,0.58)
      }
    } else {
      for (const dx of [-1.3,0.74]) w.face('flat',ivory,u+dx,top-2.5,0.56,2.1,0.09)
      w.ledge(ivory,u,top-2.56,2.75,0.14,0.58,0.27)
      if (near) railing(w,u,top-2.49,2.67,0.53)
    }
    const span=bay?2.38:1.5, h=bay?1.72:2.1
    w.face('flat',ivory,u-span/2,top-h-0.4,span,h,depth+0.02)
    w.face('flat',0x687280,u-span/2+0.07,top-h-0.33,span-0.14,h-0.14,depth+0.04)
    for (const dx of [-0.25,0.25]) w.face('flat',ivory,u+span*dx,top-h-0.4,0.046,h,depth+0.06)
  }
  if (near) shrub(w,0.39,1.03,1.84)
}
