"""Central waterfront changes. OSM IDs refer to the same local extract as street_detail.py.

Keep roads tagged construction or proposed out of the playable grid.
Access-restricted paved spurs are exterior geometry only, as elsewhere in the game.
"""

# The survey joined Building 12, Building 15 and its southern annex into
# one structure. It also used full-block outlines for Station A, the old
# machine shop and the shop wing along the west half of 21st.
SHELLS = {
    257341252: "loft",
    257340774: "buildingTwo",
    257340314: "annex",
    257340309: "machine",
    257340310: "machineWing",
    274340718: "station",
    1499496425: "maxwell",
    678950945: "stack",
    853564377: "shed",
}
GROUND = {
    853565321: "northCrane",
    288656668: "southCrane",
    678950944: "slip",
    874485221: "beach",
}
OMIT = [
    # New shells above. The Unit 3 powerhouse beneath the stack remains.
    "0000113",
    "0001567",
    "0000429",
    "0000154",
    "0000334",
    "0004116",
    # Obsolete work sheds in Crane Cove's lawns, beach approach and slipway.
    "0136668",
    "0005939",
    "0057587",
    "0123996",
    "0077966",
    "0162944",
    # Former extensions into 20th, 21st, 22nd, Maryland and Frame Plaza.
    "0005675",
    "0142454",
    "0163941",
    "0001311",
    "0162205",
    "0004174",
    "0054076",
    "0149497",
    "0168421",
    "0078247",
    "0166770",
    # Former power plant structures at the new streets and apartments,
    # including the industrial footprints under the Maxwell parking lot.
    "0001173",
    "0001772",
    "0171053",
    "0001420",
    "0004421",
    "0010944",
    "0031721",
    "0149114",
    "0168814",
    "0032868",
    "0163351",
    "0010396",
    "0171933",
    "0170451",  # wall over the Delaware worksite
    "0171796",
    "0171798",
    "0166973",
]

RETIRED = {
    # The 19th Street approach to the historic core and the shipyard turn.
    (1589, 3683, 1503, 3764),
    (1609, 3629, 1589, 3683),
    (1663, 3632, 1589, 3683),
    # 20th and the overlapping direct shortcut across the yard.
    (1578, 3770, 1503, 3764),
    (1503, 3764, 1416, 3757),
    (1416, 3757, 1330, 3750),
    (1659, 3785, 1578, 3770),
    (1761, 3794, 1659, 3785),
    (1667, 3885, 1578, 3770),
    # Both copies of Michigan. 21st jogs around the shops. Its western
    # extension through Irish Hill (way 1020203846) is only proposed.
    (1416, 3757, 1405, 3892),
    (1416, 3757, 1393, 4040),
    (1545, 3904, 1405, 3892),
    (1405, 3892, 1320, 3886),
    (1786, 3891, 1652, 3880),
    (1652, 3880, 1575, 3874),
    (1575, 3874, 1548, 3871),
    (1761, 3794, 1786, 3891),
    # 22nd, shifted Louisiana, and Maryland through the former shed.
    (1534, 4046, 1469, 4046),
    (1469, 4046, 1393, 4040),
    (1393, 4040, 1308, 4033),
    (1810, 4069, 1637, 4054),
    (1637, 4054, 1534, 4046),
    (1548, 3871, 1545, 3904),
    (1545, 3904, 1534, 4046),
    (1578, 3770, 1575, 3874),
    (1659, 3785, 1652, 3880),
    (1652, 3880, 1637, 4054),
    # Power Station. The utility yard separates the two Humboldt segments.
    (1637, 4054, 1632, 4117),
    (1632, 4117, 1626, 4189),
    (1626, 4189, 1614, 4345),
    (1538, 4107, 1469, 4046),
    (1632, 4117, 1538, 4107),
    (1538, 4107, 1532, 4181),
    (1532, 4181, 1481, 4177),
    (1481, 4177, 1298, 4161),
    (1720, 4197, 1626, 4189),
    (1626, 4189, 1532, 4181),
    (1719, 4197, 1707, 4353),
    (1481, 4177, 1469, 4331),
    (1614, 4345, 1469, 4331),
    (1469, 4331, 1285, 4316),
    (1707, 4353, 1649, 4349),
    (1649, 4349, 1614, 4345),
}
ROUTES = [
    ("", 4.2, [911688340]),
    ("19th St", 8, [565084740]),
    ("", 7, [499938091]),
    ("", 5.4, [8915357, 8915359, 499938089]),
    ("", 2.7, [874485225]),
    ("20th St", 9.5, [220424216, 133411098]),
    ("Michigan St", 6.2, [565084750]),
    ("21st St", 5.4, [1020203848, 1020203850, 1020203849]),
    ("21st St", 8.4, [1020203847]),
    ("22nd St", 10.2, [27239291, 1020203851, 1321630063, 1321630064, 1020203852]),
    ("Louisiana St", 8, [617374359, 1020203853]),
    ("Maryland St", 9, [1020203854, 459346142, 1020203855, 1321630084, 1371946053]),
    ("Craig Ln", 6.4, [8922041]),
    ("Humboldt St", 6, [27239290, 683212441]),
    ("Georgia Ln", 7, [1371946055]),
    ("23rd St", 9, [8920707]),
]

# Keep unfinished streets as worksites on the terrain only. These partial
# alignments cannot serve as walk destinations or vehicle routes.
WORKS = {1371946052, 1270569994, 1371946054, 1499496422, 1467868377, 1020203866}
COVE = 258693343
