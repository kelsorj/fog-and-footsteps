"""Recover visible facade pixels from calibrated, attributed street views on the DGX."""

import math

import cv2 as cv
import numpy as np

# ADE20K labels in the pinned segmentation model.
STRUCTURE = (0, 1, 8, 14, 25, 38, 42, 48, 58, 63, 84, 86)
SIGNS = (43, 123)
OCCLUDERS = (2, 4, 6, 9, 11, 12, 17, 20, 32, 72, 80, 83, 87, 93, 102, 116, 127, 136)


class Segmenter:
    def __init__(self):
        import torch
        from transformers import UperNetForSemanticSegmentation

        self.torch = torch
        self.model = (
            UperNetForSemanticSegmentation.from_pretrained(
                "/model", local_files_only=True, use_safetensors=True
            )
            .eval()
            .to("cuda")
        )
        if self.model.config.id2label[1] != "building":
            raise ValueError("Unexpected segmentation labels")
        self.mean = torch.tensor([0.485, 0.456, 0.406], device="cuda")[None, :, None, None]
        self.std = torch.tensor([0.229, 0.224, 0.225], device="cuda")[None, :, None, None]

    def __call__(self, images):
        torch = self.torch
        # Include a margin for perspective correction. Resize each camera
        # to the model's native input, then restore the exact wall geometry.
        x = np.stack([cv.resize(im, (512, 512)) for im in images])
        with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
            x = torch.from_numpy(x).to("cuda").permute(0, 3, 1, 2) / 255.0
            logits = self.model((x - self.mean) / self.std).logits.float().softmax(dim=1)
            p = logits[:, STRUCTURE].sum(dim=1)
            blocked = logits[:, OCCLUDERS].sum(dim=1)
            signs = logits[:, SIGNS].sum(dim=1)
            maps = torch.stack([p, blocked, signs], dim=-1).cpu().numpy()
        return [cv.resize(v, (im.shape[1], im.shape[0])) for v, im in zip(maps, images)]


def project(rgb, pose, job, size):
    """Inverse warp the exact wall plane, retaining a validity mask for partial views."""
    w, h = size
    # Give the model context outside the wall, especially for close vehicles.
    pad = max(5, round(max(w, h) * 0.25))
    yy, xx = np.mgrid[-pad : h + pad, -pad : w + pad].astype("float32")
    f = (xx + 0.5) / w
    a, b = job["a"], job["b"]
    dx = (a[0] - pose["x"]) + f * (b[0] - a[0])
    dz = (a[1] - pose["z"]) + f * (b[1] - a[1])
    dy = job["roof"] - job["cameraY"] - (yy + 0.5) / h * (job["roof"] - job["bottom"])
    if "frame" in pose:
        r = np.asarray(pose["frame"], dtype="float32").reshape(3, 3)
        right, down, forward = np.einsum("ij,jhw->ihw", r, np.stack([dx, dy, dz]))
    else:
        theta = math.radians(pose["heading"] - 80.96)
        forward = dx * math.cos(theta) + dz * math.sin(theta)
        right = dz * math.cos(theta) - dx * math.sin(theta)
        down = -dy
    valid = np.ones(dx.shape, bool)
    if "lens" in pose:
        lens = pose["lens"]
        focal, k1, k2 = lens["parameters"]
        aspect = lens["aspect"]
        dist = np.maximum(forward, 1e-5)
        radius = np.hypot(right, down) / dist
        rad = np.arctan(radius) if lens["type"] == "fisheye" else radius
        rad2 = rad**2
        factor = focal * (1 + k1 * rad2 + k2 * rad2**2) * (rad / np.maximum(radius, 1e-9))
        u = 0.5 + factor * right * max(1, 1 / aspect) / dist
        v = 0.5 + factor * down * max(1, aspect) / dist
        valid = (
            (forward > 0)
            & (1 + 3 * k1 * rad2 + 5 * k2 * rad2**2 > 0)
            & (u > 0.003)
            & (u < 0.997)
            & (v > 0.003)
            & (v < 0.997)
        )
    else:
        u = (0.5 + np.arctan2(right, forward) / (2 * np.pi)) % 1
        v = 0.5 + np.arctan2(down, np.hypot(right, forward)) / np.pi
    sh, sw = rgb.shape[:2]
    image = cv.remap(
        rgb,
        (u * sw).astype("float32"),
        np.clip(v * sh, 0, sh - 1).astype("float32"),
        cv.INTER_LINEAR,
        borderMode=cv.BORDER_WRAP,
    )
    image[~valid] = [122, 116, 104]
    return image, valid, pad


def slopes(image, mask):
    """Estimate signed drift of vertical and horizontal lines from consistent long edges."""
    h, w = mask.shape
    gray = cv.cvtColor(image, cv.COLOR_RGB2GRAY)
    n = max(9, round(0.055 * min(h, w)))
    lines = cv.createLineSegmentDetector(cv.LSD_REFINE_STD).detect(gray)[0]
    groups = [[], []]
    if lines is not None:
        for x, y, u, v in lines[:, 0]:
            dx, dy = float(u - x), float(v - y)
            if max(abs(dx), abs(dy)) < n or not all(
                mask[int(y + t * dy), int(x + t * dx)] for t in (0.15, 0.5, 0.85)
            ):
                continue
            if abs(dx) <= 0.35 * abs(dy):
                groups[0].append((dx / dy, abs(dy)))
            if abs(dy) <= 0.35 * abs(dx):
                groups[1].append((dy / dx, abs(dx)))

    def mode(records):
        if len(records) < 3:
            return None
        vals, weights = np.array(records).T
        histogram, edges = np.histogram(vals, bins=35, range=(-0.35, 0.35), weights=weights)
        i = np.argmax(np.convolve(histogram, [1, 1, 1], mode="same"))
        ok = np.abs(vals - (edges[i] + 0.01)) < 0.04
        if ok.sum() < 3 or weights[ok].sum() < 0.5 * weights.sum():
            return None
        return float(np.average(vals[ok], weights=weights[ok]))

    return [mode(group) for group in groups]


def rectify(image, valid, pad, maps):
    # Residual roll and heading errors remain even with a calibrated camera.
    h, w = np.array(valid.shape) - 2 * pad
    center = np.array([image.shape[1] / 2, image.shape[0] / 2])
    cut = np.s_[pad : pad + h, pad : pad + w]
    usable = valid & (maps[:, :, 0] > 0.40) & (maps[:, :, 1] < 0.25)
    vertical, horizontal = slopes(image[cut], usable[cut])
    if abs(vertical or 0) > 0.20 or abs(horizontal or 0) > 0.20:
        return None
    sx, sy = vertical or 0, horizontal or 0
    m = np.array([[1.0, -sx], [-sy, 1.0]])
    transform = np.column_stack([m, center - m @ center - pad])

    def warp(a):
        return cv.warpAffine(a, transform, (int(w), int(h)), flags=cv.INTER_LINEAR)

    image = warp(image)
    confidence, blocked, signs = warp(maps).transpose(2, 0, 1)
    # A storefront can have a small sign. A sign alone (e.g. truck advertising)
    # is not evidence of a building, even when it has strong straight edges.
    if confidence.mean() >= 0.5 and signs.mean() < 0.23:
        confidence = confidence + signs
    mask = (warp(valid.astype("float32")) > 0.995) & (confidence >= 0.48) & (blocked < 0.20)
    mask &= cv.dilate(blocked, np.ones((5, 5), np.uint8)) < 0.48
    # Discard islands of disconnected pixels instead of pasting speckled patches.
    mask = cv.morphologyEx(mask.astype("uint8"), cv.MORPH_OPEN, np.ones((3, 3), np.uint8))
    _count, labels, stats, _ = cv.connectedComponentsWithStats(mask)
    keep = stats[:, cv.CC_STAT_AREA] >= w * h * 0.012
    keep[0] = False
    mask = keep[labels]
    if mask.mean() < 0.15:
        return None
    return image, mask, confidence


def register(base, other):
    """Accept only a locally supported, small alignment in the same wall coordinates."""
    h, w = base[1].shape
    sift = cv.SIFT_create(nfeatures=450, contrastThreshold=0.025)

    def features(frame):
        return sift.detectAndCompute(
            cv.cvtColor(frame[0], cv.COLOR_RGB2GRAY), frame[1].astype("uint8") * 255
        )

    a, da = features(base)
    b, db = features(other)
    if min(len(a), len(b)) < 10:
        return None
    pairs = [p for p, q in cv.BFMatcher().knnMatch(db, da, k=2) if p.distance < 0.72 * q.distance]
    if len(pairs) < 9:
        return None
    src = np.float32([b[p.queryIdx].pt for p in pairs])
    dst = np.float32([a[p.trainIdx].pt for p in pairs])
    matrix, hits = cv.estimateAffinePartial2D(src, dst, method=cv.RANSAC, ransacReprojThreshold=2.5)
    if matrix is None or hits.sum() < 8 or hits.mean() < 0.65:
        return None
    aligned = dst[hits.ravel() > 0]
    if cv.contourArea(cv.convexHull(aligned)) < w * h * 0.025:
        return None
    if not 0.91 <= matrix[0, 0] <= 1.09 or abs(matrix[1, 0]) > 0.06:
        return None
    corners = np.float32([[[0, 0], [w, 0], [0, h], [w, h]]])
    if np.max(abs(cv.transform(corners, matrix) - corners) / [w, h]) > 0.17:
        return None

    def warp(p):
        return cv.warpAffine(p, matrix, (w, h))

    rgb, mask, conf = other
    rgb = warp(rgb)
    mask = warp(mask.astype("float32")) > 0.995
    common = mask & base[1]
    if common.mean() < 0.12:
        return None
    delta = base[0][common].astype("float32") - rgb[common]
    offset = np.median(delta, axis=0)
    if np.max(abs(offset)) > 55 or np.median(abs(delta - offset)) > 26:
        return None
    return np.clip(rgb.astype("float32") + offset, 0, 255).astype("uint8"), mask, warp(conf)


def combine(views):
    views.sort(key=lambda pair: pair[1][1].mean() + 0.18 * pair[1][2][pair[1][1]].mean(), reverse=True)
    pose, anchor = views[0]
    sources = [pose]
    rgb, mask, conf = [a.copy() for a in anchor]
    for donor, frame in views[1:]:
        if mask.mean() > 0.975:
            break
        warped = register(anchor, frame)
        if warped is None:
            continue
        image, ok, prob = warped
        gain = ok & ~mask
        if gain.mean() < 0.025:
            continue
        rgb[gain] = image[gain]
        conf[gain] = prob[gain]
        mask[gain] = True
        sources.append(donor)
    return rgb, mask, conf, sources


def quality(rgb, mask, conf):
    """Independent recovery gates. A high semantic score cannot waive structural tests."""
    h, w = mask.shape
    fraction = mask.mean()
    center = mask[h // 5 : 4 * h // 5, w // 5 : 4 * w // 5].mean()
    if fraction < 0.64 or center < 0.76 or mask[: h // 3].mean() < 0.43:
        return "coverage", None
    if min(mask[:, : w // 3].mean(), mask[:, 2 * w // 3 :].mean()) < 0.44:
        return "partial", None
    certainty = conf[mask].mean()
    if certainty < 0.71:
        return "uncertain", None
    gray = cv.cvtColor(rgb, cv.COLOR_RGB2GRAY)
    if ((gray[mask] < 13) | (gray[mask] > 246)).mean() > 0.22:
        return "exposure", None
    detail = (cv.Canny(gray, 45, 115)[mask] > 0).mean()
    if detail < 0.024 or gray[mask].std() < 17:
        return "detail", None
    vertical, horizontal = slopes(rgb, mask)
    if vertical is None and horizontal is None:
        return "structure", None
    drift = max(abs(vertical or 0), abs(horizontal or 0))
    if drift > 0.058:
        return "tilt", None
    # Use agreement with structure, the amount of real photographic coverage,
    # and the residual line error. No score floor or inferred facade pixels.
    score = round(100 * (0.45 * certainty + 0.35 * fraction + 0.20 * (1 - drift / 0.18)))
    if score < 84:
        return "confidence", None
    return "accepted", {
        "score": score,
        "coverage": round(float(fraction), 4),
        "certainty": round(float(certainty), 4),
        "drift": round(float(drift), 4),
    }


def credit(pose):
    fields = ("source", "profile", "license", "by", "date")
    return dict(photo=pose["id"], **{k: pose[k] for k in fields})


def restore(records, segment):
    job = records[0][1]
    width = math.dist(job["a"], job["b"])
    height = job["roof"] - job["bottom"]
    scale = min(38, 560 / max(width, height), max(rec[1]["density"] for rec in records))
    w, h = round(width * scale), round(height * scale)
    if min(w, h) < 36:
        return "resolution", None
    frames = []
    for pose, geometry, blob in records:
        if any(job[k] != geometry[k] for k in ("a", "b", "tile", "key", "bottom", "roof")):
            raise ValueError("Mismatched wall geometry")
        if pose["license"] != "CC-BY-SA-4.0" or not pose["by"]:
            raise ValueError("Missing credit")
        jpg = cv.imdecode(np.frombuffer(blob, np.uint8), cv.IMREAD_COLOR | cv.IMREAD_IGNORE_ORIENTATION)
        if jpg is None:
            continue
        frames.append((pose, *project(cv.cvtColor(jpg, cv.COLOR_BGR2RGB), pose, geometry, (w, h))))
    if not frames:
        return "decode", None
    maps = segment([f[1] for f in frames])
    usable = []
    for (pose, rgb, valid, pad), probs in zip(frames, maps):
        view = rectify(rgb, valid, pad, probs)
        if view is not None:
            usable.append((pose, view))
    if not usable:
        return "obscured", None
    rgb, mask, conf, sources = combine(usable)
    reason, metrics = quality(rgb, mask, conf)
    if metrics is None:
        return reason, None
    # Invalid and obstructed pixels are transparent over the existing wall.
    rgba = cv.cvtColor(rgb, cv.COLOR_RGB2BGRA)
    rgba[~mask] = 0
    ok, data = cv.imencode(".webp", rgba, [cv.IMWRITE_WEBP_QUALITY, 92])
    if not ok:
        raise OSError("WebP encoding failed")
    primary = sources[0]
    face = {k: job[k] for k in ("a", "b", "bottom", "roof")}
    face.update(
        credit(primary),
        x=primary["x"],
        z=primary["z"],
        w=w,
        h=h,
        score=metrics.pop("score"),
        recovery={**metrics, "method": "upernet-v1", "donors": [credit(p) for p in sources[1:]]},
    )
    return reason, (face, data.tobytes())
