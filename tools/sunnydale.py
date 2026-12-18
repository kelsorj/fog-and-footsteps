"""HOPE SF street transition and replacement blocks at Sunnydale.

Use the city survey's realigned Santos and Sunnydale rights of way and
the existing Hahn, Harmonia and Malosi junctions as control points.
Demolition areas and block positions follow the city's Phase 3 plans
(pages 6–8). These are approximate exterior volumes, not parcel surveys.
"""

import math

import shapely as sh

RETIRED = {
    (-2475, 8423, -2486, 8581),  # West Access Road follows OSM 1365136405
    (-2183, 8606, -2626, 8342),  # west leg joins the straightened avenue
    (-1992, 8685, -2183, 8606),
    (-2183, 8606, -2232, 8645),  # former curved Santos alongside new one
    (-2232, 8645, -2253, 8776),
    (-2253, 8776, -2317, 8854),
    (-2232, 8645, -2545, 8664),  # tie Brookdale and Blythdale to new junctions
    (-2253, 8776, -2545, 8664),
    (-2282, 8790, -2307, 8776),  # duplicate spur at the same junction
}

# Buildings removed for the bypass, the civic hub, blocks 3 and 6, and
# phase 3. Preserve the occupied rows between West Access and Santos.
OMIT = ["0006210", "0012672", "0002304", "0006118", "0006149", "0010647", "0010177", "0010377", "0010475", "0028429", "0028756", "0028834", "0010498", "0010571", "0023267", "0010076", "0009935", "0010268", "0010002", "0006667", "0010250", "0142022", "0010448", "0010480", "0175842", "0175839", "0175843", "0175840", "0175850", "0175846", "0175848", "0175851", "0006402", "0010271", "0010550", "0010445", "0027774", "0027570", "0006319", "0010224", "0010428", "0010314", "0010187", "0010206", "0010680", "0028650", "0012823", "0010252", "0008741", "0006245", "0010837", "0012808", "0004404", "0005228", "0176074", "0170442", "0169300"]


def align(way, line):
    if way == 224373761:
        return sh.LineString(
            [
                (-2240, 8550),
                *((x, z) for x, z in line.coords if x < -2260),
                (-2626, 8342),
            ]
        )
    if way == 8921777:
        # Keep the older Brookdale bend west of the construction zone.
        line = line.intersection(sh.box(-2545, 8400, -2200, 8664))
        return sh.LineString([(-2197, 8664), *line.coords, (-2545, 8664)])
    if way == 789153219:
        return sh.LineString([(-2282, 8790), *line.coords])
    return line


def local(u, v):
    c, s = math.cos(0.499), math.sin(0.499)
    return [round(-1992 + c * u - s * v, 2), round(8685 + s * u + c * v, 2)]


def block(points):
    # Walk the outline with the building to the right in game coordinates.
    return [local(x, z) for x, z in points]


def plan():
    # Courtyard wings and the lower civic center. Keep Cielo and Luca
    # distinguishable as construction sites in the December 2026 game.
    return {
        "hub": block(
            [
                (-110, -63),
                (-110, -10),
                (-69, -10),
                (-69, -23),
                (-52, -23),
                (-52, -10),
                (-12, -10),
                (-12, -57),
                (-46, -57),
                (-46, -47),
                (-78, -47),
                (-78, -63),
            ]
        ),
        "amani": block(
            [
                (-61, 11),
                (-61, 78),
                (-46, 78),
                (-46, 33),
                (-27, 33),
                (-27, 78),
                (-12, 78),
                (-12, 11),
            ]
        ),
        "nia": block(
            [
                (-116, 11),
                (-116, 78),
                (-100, 78),
                (-100, 34),
                (-81, 34),
                (-81, 78),
                (-65, 78),
                (-65, 11),
            ]
        ),
        "malosi": block(
            [
                (-116, 101),
                (-116, 218),
                (-54, 218),
                (-54, 152),
                (-70, 152),
                (-70, 199),
                (-99, 199),
                (-99, 123),
                (-55, 123),
                (-55, 101),
            ]
        ),
        "cielo": block(
            [
                (-189, 155),
                (-194, 221),
                (-138, 221),
                (-138, 155),
                (-156, 155),
                (-156, 197),
                (-173, 197),
                (-173, 155),
            ]
        ),
        "luca": block(
            [
                (-249, -64),
                (-260, -12),
                (-156, -12),
                (-156, -64),
                (-175, -64),
                (-175, -32),
                (-197, -32),
                (-197, -64),
                (-216, -64),
                (-216, -32),
                (-237, -32),
                (-231, -64),
            ]
        ),
    }
