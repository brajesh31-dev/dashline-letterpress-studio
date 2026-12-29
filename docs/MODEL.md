# Periodic arclength model

## Domain

Four curated open toy polylines: Stair [(20,40),(120,40),(120,110),(220,110),(220,180),(300,180)], Zig [(20,180),(80,100),(140,180),(200,100),(260,180)], Corner [(25,220),(25,60),(145,60),(145,140),(285,140)], Bracket [(40,40),(280,40),(280,220),(80,220)]. Their Euclidean segment lengths are all integers; zig diagonals each have length100. The display guide is illustrative and has no physical dimensions or production meaning.

Dash d∈{10,20,30,40}, gap g∈{5,10,15,20,25}, phase a∈{0,5,…,60}. Inputs are rounded to bounded increments and unknown guide defaults to Stair. Period p=d+g, wrapped phase q=a mod p. Segment cumulative distance is sum of Euclidean lengths; zero-length segments are omitted by the generic segment helper (none occur in the curated paths).

## Interval and geometry

On intervals before clipping are [kp−q,kp−q+d] for integer k starting zero. A negative start may yield a truncated first interval. If initial phase lies in a gap the first interval can vanish. For each candidate, start=max(0,kp−q), end=min(L,kp−q+d), retain only end>start. Continue while the starting position is below total length L. The arc measure of endpoints has zero length, so endpoint inclusion does not affect coverage. For any position r, locate the cumulative segment containing it and interpolate v=(r−segmentStart)/segmentLength between its original endpoints. Emit the start point, all original segment endpoints strictly inside (start,end), and end point as an SVG polyline path. Corner transitions are preserved and dash period does not restart at corners.

Covered length is Σ(end−start), fraction=covered/L. Positive gap ensures distinct visible intervals. Actual original guide and each interval path have nonrounded coordinates. Text receipts round coordinate values only; on/off coverage is arclength, not raster area or paint volume.

## Independent test

Construct the unit samples along each integer-length segment independently and concatenate plus final endpoint. Build a unit mask (i+phase) mod period < dash and recover contiguous runs of true samples by scanning. Compare exact range start/end, total and covered length, coverage and all interval start/end coordinates with unit samples. Sum Euclidean length of each actual subpath and confirm exact interval length within 1e−8. Across every supported combination there are 1,040 settings and 14,976 intervals. Additional tests check the exact default fourth corner path, wrapped phase, invalid-state normalization and complete state transactions.

## Interaction

Draft updates output labels but not applied diagram. Apply snapshots changed normalized state, max32 entries. Undo restores previous state, Reset restores opening preset. Inspection clamps the selected interval index when count changes and does not alter geometry/history. Fixed URL fragment own keys select opening preset. No persistence, external data or professional claims; purely mathematical graphic art.
