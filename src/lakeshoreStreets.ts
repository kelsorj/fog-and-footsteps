// Streets of Lakeshore that the photographs show without a painted centre
// line. Each is one stretch between two crossings, keyed by its name and the
// first point of its road. Only the paint is left out, and traffic still keeps its sides.
export const unlined = new Set([
  // Inverness Drive from Sloat Boulevard to Ocean Avenue, bare along its whole
  // length in Mapillary 310333297152687, 136788231763558 and 257245969415895
  // of 2016 and newly paved without a line in 1230746181306548 of 2024.
  'Inverness,-7421.33,5303.09',
  // 26th Avenue from Sloat Boulevard to Ocean Avenue, from its two ends in
  // 345334470286090 of 2020 and 1596580031235804 of 2024.
  '26Th,-7343.16,5302.67',
  // Inverness Drive from Ocean Avenue to Eucalyptus Drive, up its whole length
  // in Mapillary 1074761019679086 of 2016.
  'Inverness,-7442.82,5514.39',
  // 26th Avenue from Ocean Avenue to Eucalyptus Drive. 1596580031235804 of 2024
  // shows it bare from the stop line at Ocean past the first two houses.
  '26Th,-7365.92,5522.35',
  // 21st Avenue from Ocean Avenue to Eucalyptus Drive, bare along its length in
  // Mapillary 464188824804844, 920796058683716 and 514301869575862 of 2016.
  '21St,-6933.27,5566.96',
  // 20th Avenue over the same two streets, bare in front of both rows of houses
  // in 301252131438552, 192140979391598, 169953901695734 and 277660570675382.
  '20Th,-6853.63,5575.16',
  // 20th Avenue from Sloat Boulevard to Ocean Avenue, bare along its length in
  // Mapillary 1177624248045680, 1508262654497864 and 1669299878257205 of 2026.
  '20Th,-6831.44,5369.48',
  // 21st Avenue over the same two streets, bare in front of its houses in
  // Mapillary 503561154000919, 2758109424452084 and 1205735966532366 of 2016.
  '21St,-6910.45,5349.64',
  // 22nd Avenue from Sloat Boulevard to Ocean Avenue, bare from the crossing at
  // Ocean past the parked cars in Mapillary 1963014788014204 of 2026.
  '22Nd,-6990.35,5348.72',
  // 25th Avenue from Ocean Avenue to Eucalyptus Drive, up its whole length in
  // Mapillary 794358091516302 of 2016.
  '25Th,-7288.51,5530.36',
  // 24th and 23rd Avenues and Melba Avenue over the same two streets, bare
  // behind their crossings at Eucalyptus Drive in 468192167583678,
  // 1363454624025654 and 143931897712712 of 2016. Their middles are not seen.
  '24Th,-7211.06,5538.38',
  '23Rd,-7133.78,5546.33',
  'Melba,-7056.51,5554.28',
])

export const unlinedStreet = (name: string, x: number, z: number) => unlined.has(name + ',' + x + ',' + z)
