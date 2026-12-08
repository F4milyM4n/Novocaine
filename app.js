"use strict";
/* ============================================================
   NOVOCAINE TRAINING — standalone build
   Ported from the Claude artifact for GitHub Pages / PWA install.
   Three swaps only, no behavior changes: icons (was lucide-react)
   are inline SVG, the TM chart (was recharts) is hand-rolled SVG,
   and storage (was the Claude artifact window.storage API) is
   localStorage. Everything else is untouched from the tested source.
   Rebuilt 2026-12 from the current JSX: Plan tab, kettlebell bell-swap tracker,
   accessory logging, tempo density wave, treadmill pace, Travel Mode.
   ============================================================ */
/* ---------- inline icon set (replaces lucide-react) ---------- */
const iconBase = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
function SettingsIcon({ size = 16, className, style }) {
    const teeth = [0, 45, 90, 135, 180, 225, 270, 315];
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("circle", { cx: "12", cy: "12", r: "3.2" }),
        teeth.map((a) => (React.createElement("line", { key: a, x1: "12", y1: "4.5", x2: "12", y2: "7", transform: `rotate(${a} 12 12)`, strokeWidth: "2.4" }))),
        React.createElement("circle", { cx: "12", cy: "12", r: "8.4" })));
}
function ChevronRight({ size = 16, className, style }) {
    return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M9 6l6 6-6 6" }));
}
function ChevronLeft({ size = 16, className, style }) {
    return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M15 6l-6 6 6 6" }));
}
function Check({ size = 16, className, style }) {
    return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M5 13l4 4L19 7" }));
}
function SkipForward({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M5 4l10 8-10 8V4z", fill: "currentColor", stroke: "none" }),
        React.createElement("line", { x1: "19", y1: "5", x2: "19", y2: "19", strokeWidth: "2.4" })));
}
function TrendingUp({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M3 17l6-6 4 4 8-8" }),
        React.createElement("path", { d: "M15 7h6v6" })));
}
function X({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("line", { x1: "6", y1: "6", x2: "18", y2: "18" }),
        React.createElement("line", { x1: "18", y1: "6", x2: "6", y2: "18" })));
}
function TimerIcon({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("circle", { cx: "12", cy: "13", r: "8" }),
        React.createElement("line", { x1: "12", y1: "13", x2: "12", y2: "9" }),
        React.createElement("line", { x1: "9", y1: "2", x2: "15", y2: "2" }),
        React.createElement("line", { x1: "17", y1: "5.5", x2: "19", y2: "3.5" })));
}
function Play({ size = 16, className, style }) {
    return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style },
        React.createElement("path", { d: "M6 4l14 8-14 8V4z", fill: "currentColor" }));
}
function Pause({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style },
        React.createElement("rect", { x: "6", y: "4", width: "4", height: "16", fill: "currentColor" }),
        React.createElement("rect", { x: "14", y: "4", width: "4", height: "16", fill: "currentColor" })));
}
function RotateCcw({ size = 16, className, style }) {
    return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className: className, style: style, ...iconBase },
        React.createElement("path", { d: "M3 12a9 9 0 1 0 3-6.7" }),
        React.createElement("path", { d: "M3 3v5h5" })));
}
const { useState, useEffect, useCallback, Fragment } = React;
/* ============================================================
   NOVOCAINE TRAINING — prescription + tracking engine
   Built from Justin's two StrongFirst articles. Core logic is
   computed from first principles (validated against the source
   tables), not hardcoded per-week lookups. See SETTINGS for
   every assumption that wasn't explicit in the source text.
   ============================================================ */
const STORAGE_KEY = 'novocaine:v1';
const BASE_LISTS = {
    4: ['A', 'B', 'A', 'C'],
    7: ['A', 'LISS', 'B', 'LISS', 'A', 'C', 'LISS'],
    10: ['A', 'LISS', 'LISS', 'B', 'LISS', 'LISS', 'A', 'LISS', 'C', 'LISS'],
};
const BASE_INFO = {
    A: { name: 'S&S', full: 'Swings & Get-Ups', kind: 'Strength', color: '#6b7a4f' },
    B: { name: 'Q&D', full: 'Swings & Pushups (033)', kind: 'Anaerobic', color: '#b8622f' },
    C: { name: 'A+A', full: 'Snatch (+ antagonist)', kind: 'Aerobic', color: '#4a7a8c' },
    LISS: { name: 'LISS', full: 'Low Intensity Steady State', kind: 'Aerobic', color: '#4a7a8c' },
};
// Which tracked kettlebell-weight bucket a base session's load belongs to — null for LISS (bodyweight/no bell).
function kbSessionTypeFor(baseLetter) {
    if (baseLetter === 'A')
        return 'ss';
    if (baseLetter === 'B')
        return 'qnd';
    if (baseLetter === 'C')
        return 'aa';
    return null;
}
// Mesocycle x microcycle wave — validated against Image 2, flattens to L,M,L,M,M,L,H,H,M
const WAVE_GRID = [['L', 'M', 'L'], ['M', 'M', 'L'], ['H', 'H', 'M']];
const WAVE_SEQ = WAVE_GRID.flat();
const LEVEL_COLOR = { L: '#3d6b62', M: '#c99a2e', H: '#a8402f' };
const LEVEL_NAME = { L: 'Low', M: 'Medium', H: 'High' };
// Weighted Pull-Up — always paired with S&S strength days, prescribed as a ladder rather than %TM
const PULLUP_LADDERS = { L: [1, 2, 3], M: [1, 2, 3, 4], H: [1, 2, 3, 4, 5] };
function pullupLadderText(level) {
    const rungs = PULLUP_LADDERS[level];
    const total = rungs.reduce((a, b) => a + b, 0) * 2;
    return `Ladder ${rungs.join('-')} × 2 (${total} reps)`;
}
const DEFAULT_SETTINGS = {
    category: 1, // 1=E, 2=ES, 3=SE, 4=S
    microcycleLength: 7,
    strengthScheme: {
        L: { sets: 2, reps: 8, pct: 70 },
        M: { sets: 2, reps: 5, pct: 80 },
        H: { sets: 2, reps: 2, pct: 90 },
    },
    ssSetsWave: { L: 6, M: 8, H: 10 },
    qndRoundsWave: { L: 3, M: 4, H: 5 },
    aaSetsWave: { L: 24, M: 32, H: 40 },
    lissShort: { L: 40, M: 60, H: 80 }, // sessions attached to non-terminal LISS slots
    lissLong: { L: 60, M: 90, H: 120 }, // the "cap" LISS at the end of a 7-day pass
    // VDOT progression now uses whole-point steps from Threshold-supplement RPE — see resolveTmRows, reused for both.
    exerciseNames: {
        strengthA1: 'Bench Press',
        strengthA2: 'Front Squat',
        strengthB: 'Accessory Lifts',
        strengthC: 'Loaded Carry / Grip Work',
        enduranceA: 'Tempo',
        enduranceB: 'Repeats (400–600m or 800m–1k)',
        enduranceC: 'Extended Aerobic',
    },
    // Tempo = 20 min of threshold work at every level; the wave changes density (continuity), not volume,
    // so the High-week session stays the clean 20-min reference the VDOT RPE rule reads.
    tempoFormat: {
        L: { reps: 4, min: 5, rest: 1 },
        M: { reps: 2, min: 10, rest: 2 },
        H: { reps: 1, min: 20, rest: 0 },
    },
    // Accessory waves mirror the lifts: more reps / lighter at L, fewer / heavier at H. Capped at RPE 8.
    accessoryScheme: {
        reps: { L: { sets: 3, lo: 10, hi: 12, rpe: 7 }, M: { sets: 2, lo: 6, hi: 8, rpe: 8 }, H: { sets: 2, lo: 3, hi: 5, rpe: 8 } },
        time: { L: { sets: 3, lo: 40, hi: 60, rpe: 7 }, M: { sets: 2, lo: 30, hi: 40, rpe: 8 }, H: { sets: 2, lo: 20, hi: 30, rpe: 8 } },
    },
    // Each slot rotates to the next exercise every pass (editable in Settings, one per line).
    accessoryMenus: {
        pull: ['One-Arm Dumbbell Row', 'Ring Row', 'Barbell Row'],
        press: ['Barbell Overhead Press', 'Landmine Press', 'Half-Kneeling Kettlebell Press'],
        leg: ['Rear-Foot Elevated Split Squat', 'Step-Up', 'Reverse Lunge'],
        core: ['Ab Wheel Rollout', 'Pallof Press', 'Hanging Knee Raise'],
        carry: ['Farmer Carry', 'Suitcase Carry', 'Rack Carry'],
        grip: ['Dead Hang', 'Plate Pinch Hold', 'Towel Hang'],
    },
};
const DEFAULT_PROFILE = {
    tm: { bench: 0, frontSquat: 0 },
    vdot: 0,
    raceDist: 5000,
    raceTime: 20,
    // Last logged set per accessory exercise: { [name]: { weight, result, rpe, lo, hi, level, date } }
    accessoryLog: {},
    // Bell-swap progression, one tracked weight per KB session type (no separate swing/get-up weight).
    kettlebells: {
        ss: { current: 0, next: 0, stage: 0 },
        qnd: { current: 0, next: 0, stage: 0 },
        aa: { current: 0, next: 0, stage: 0 },
    },
};
const DEFAULT_PROGRESS = { passIndex: 0, sessionIndexInPass: 0, cycleCount: 0, travelMode: null, rpeThisCycleBench: [], rpeThisCycleSquat: [], rpeThisCycleLM: [], rpeThisCycleThreshold: [], rpeThisCycleEasy: [], rpeThisCycleSS: [], rpeThisCycleQnD: [], rpeThisCycleAA: [] };
/* ---------- math: Daniels-Gilbert VDOT (used only to derive VDOT from a race time) ---------- */
function vo2FromVelocity(v) { return -4.6 + 0.182258 * v + 0.000104 * v * v; }
function pctVO2FromTime(t) { return 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); }
function computeVDOT(distM, timeMin) {
    const v = distM / timeMin;
    return vo2FromVelocity(v) / pctVO2FromTime(timeMin);
}
/* ---------- Daniels published VDOT training-pace table (VDOT 20-90) ----------
   [vdot, easySec/mi, easyMph@1%, thrSec/mi, thrMph@1%, repSec/mi, repMph@1%]
   Source: Daniels' Running Formula VDOT tables (30-85 published; 20-29 and 86-90
   are linear extrapolations of the curve). Treadmill mph at 1% incline per ACSM:
   treadmill speed = outdoor speed ÷ 1.045. Pace prescriptions are interpolated
   directly from this table rather than re-derived via the VO2 formula, which
   runs measurably fast at higher VDOT relative to Daniels' actual published paces. */
const VDOT_TABLE = [
    [20, 956, 3.6, 764, 4.5, 683, 5.0], [21, 935, 3.7, 749, 4.6, 668, 5.2], [22, 915, 3.8, 734, 4.7, 653, 5.3],
    [23, 894, 3.9, 718, 4.8, 638, 5.4], [24, 874, 3.9, 703, 4.9, 623, 5.5], [25, 854, 4.0, 688, 5.0, 608, 5.7],
    [26, 834, 4.1, 673, 5.1, 594, 5.8], [27, 815, 4.2, 659, 5.2, 580, 5.9], [28, 796, 4.3, 645, 5.3, 566, 6.1],
    [29, 778, 4.4, 631, 5.5, 552, 6.2], [30, 760, 4.5, 618, 5.6, 539, 6.4], [31, 743, 4.6, 605, 5.7, 526, 6.5],
    [32, 727, 4.7, 593, 5.8, 515, 6.7], [33, 711, 4.8, 581, 5.9, 503, 6.8], [34, 697, 4.9, 570, 6.0, 493, 7.0],
    [35, 683, 5.0, 560, 6.2, 483, 7.1], [36, 670, 5.1, 550, 6.3, 474, 7.3], [37, 659, 5.2, 541, 6.4, 466, 7.4],
    [38, 647, 5.3, 532, 6.5, 458, 7.5], [39, 637, 5.4, 524, 6.6, 450, 7.7], [40, 626, 5.5, 516, 6.7, 443, 7.8],
    [41, 616, 5.6, 508, 6.8, 436, 7.9], [42, 606, 5.7, 501, 6.9, 429, 8.0], [43, 596, 5.8, 494, 7.0, 423, 8.1],
    [44, 587, 5.9, 487, 7.1, 416, 8.3], [45, 578, 6.0, 480, 7.2, 410, 8.4], [46, 570, 6.0, 473, 7.3, 403, 8.5],
    [47, 561, 6.1, 467, 7.4, 397, 8.7], [48, 554, 6.2, 461, 7.5, 391, 8.8], [49, 546, 6.3, 455, 7.6, 384, 9.0],
    [50, 539, 6.4, 449, 7.7, 378, 9.1], [51, 532, 6.5, 443, 7.8, 372, 9.3], [52, 526, 6.5, 438, 7.9, 366, 9.4],
    [53, 519, 6.6, 433, 8.0, 362, 9.5], [54, 513, 6.7, 428, 8.0, 358, 9.6], [55, 507, 6.8, 423, 8.1, 354, 9.7],
    [56, 501, 6.9, 418, 8.2, 350, 9.8], [57, 495, 7.0, 413, 8.3, 346, 10.0], [58, 489, 7.0, 409, 8.4, 342, 10.1],
    [59, 483, 7.1, 404, 8.5, 338, 10.2], [60, 478, 7.2, 400, 8.6, 334, 10.3], [61, 473, 7.3, 396, 8.7, 330, 10.4],
    [62, 468, 7.4, 392, 8.8, 326, 10.6], [63, 463, 7.4, 388, 8.9, 321, 10.7], [64, 458, 7.5, 384, 9.0, 315, 10.9],
    [65, 453, 7.6, 381, 9.1, 308, 11.2], [66, 449, 7.7, 377, 9.1, 301, 11.4], [67, 444, 7.8, 373, 9.2, 295, 11.7],
    [68, 439, 7.8, 369, 9.3, 288, 11.9], [69, 434, 7.9, 366, 9.4, 283, 12.2], [70, 430, 8.0, 362, 9.5, 278, 12.4],
    [71, 426, 8.1, 358, 9.6, 274, 12.6], [72, 421, 8.2, 355, 9.7, 271, 12.7], [73, 417, 8.3, 351, 9.8, 268, 12.9],
    [74, 413, 8.3, 347, 9.9, 265, 13.0], [75, 409, 8.4, 344, 10.0, 262, 13.1], [76, 405, 8.5, 341, 10.1, 260, 13.3],
    [77, 401, 8.6, 338, 10.2, 257, 13.4], [78, 398, 8.7, 335, 10.3, 255, 13.5], [79, 394, 8.7, 333, 10.4, 253, 13.6],
    [80, 391, 8.8, 330, 10.4, 251, 13.7], [81, 388, 8.9, 327, 10.5, 249, 13.8], [82, 384, 9.0, 325, 10.6, 247, 14.0],
    [83, 381, 9.0, 322, 10.7, 244, 14.1], [84, 378, 9.1, 320, 10.8, 242, 14.2], [85, 375, 9.2, 317, 10.9, 240, 14.4],
    [86, 372, 9.3, 315, 11.0, 238, 14.5], [87, 369, 9.3, 312, 11.0, 236, 14.6], [88, 366, 9.4, 310, 11.1, 233, 14.8],
    [89, 364, 9.5, 307, 11.2, 231, 14.9], [90, 361, 9.5, 305, 11.3, 229, 15.0],
];
function fmtPace(sec) {
    let min = Math.floor(sec / 60);
    let s = Math.round(sec % 60);
    if (s === 60) {
        s = 0;
        min += 1;
    }
    return `${min}:${String(s).padStart(2, '0')}/mi`;
}
/* ---------- Training Max percentage table (95-455 lb, 5 lb rows) ----------
   [TM, 90%, 82.5%, 80%, 75%, 70%, 60%, 50%] — all values pre-rounded to
   nearest 5 lb, taken directly from the uploaded reference chart. Strength
   loads are looked up from this table, not recomputed via rounding math, so
   the app always matches the chart exactly. Progression/regression steps
   move by table ROWS (each row = 5 lb), not by percentage. */
const TM_TABLE = [
    [95, 85, 80, 75, 70, 65, 55, 50], [100, 90, 85, 80, 75, 70, 60, 50], [105, 95, 85, 85, 80, 75, 65, 55],
    [110, 100, 90, 90, 85, 75, 65, 55], [115, 105, 95, 90, 85, 80, 70, 60], [120, 110, 100, 95, 90, 85, 70, 60],
    [125, 115, 105, 100, 95, 90, 75, 65], [130, 115, 105, 105, 100, 90, 80, 65], [135, 120, 110, 110, 100, 95, 80, 70],
    [140, 125, 115, 110, 105, 100, 85, 70], [145, 130, 120, 115, 110, 100, 85, 75], [150, 135, 125, 120, 115, 105, 90, 75],
    [155, 140, 130, 125, 115, 110, 95, 80], [160, 145, 130, 130, 120, 110, 95, 80], [165, 150, 135, 130, 125, 115, 100, 85],
    [170, 155, 140, 135, 130, 120, 100, 85], [175, 160, 145, 140, 130, 125, 105, 90], [180, 160, 150, 145, 135, 125, 110, 90],
    [185, 165, 155, 150, 140, 130, 110, 95], [190, 170, 155, 150, 145, 135, 115, 95], [195, 175, 160, 155, 145, 135, 115, 100],
    [200, 180, 165, 160, 150, 140, 120, 100], [205, 185, 170, 165, 155, 145, 125, 105], [210, 190, 175, 170, 160, 145, 125, 105],
    [215, 195, 175, 170, 160, 150, 130, 110], [220, 200, 180, 175, 165, 155, 130, 110], [225, 205, 185, 180, 170, 160, 135, 115],
    [230, 205, 190, 185, 175, 160, 140, 115], [235, 210, 195, 190, 175, 165, 140, 120], [240, 215, 200, 190, 180, 170, 145, 120],
    [245, 220, 200, 195, 185, 170, 145, 125], [250, 225, 205, 200, 190, 175, 150, 125], [255, 230, 210, 205, 190, 180, 155, 130],
    [260, 235, 215, 210, 195, 180, 155, 130], [265, 240, 220, 210, 200, 185, 160, 135], [270, 245, 225, 215, 205, 190, 160, 135],
    [275, 250, 225, 220, 205, 195, 165, 140], [280, 250, 230, 225, 210, 195, 170, 140], [285, 255, 235, 230, 215, 200, 170, 145],
    [290, 260, 240, 230, 220, 205, 175, 145], [295, 265, 245, 235, 220, 205, 175, 150], [300, 270, 250, 240, 225, 210, 180, 150],
    [305, 275, 250, 245, 230, 215, 185, 155], [310, 280, 255, 250, 235, 215, 185, 155], [315, 285, 260, 250, 235, 220, 190, 160],
    [320, 290, 265, 255, 240, 225, 190, 160], [325, 295, 270, 260, 245, 230, 195, 165], [330, 295, 270, 265, 250, 230, 200, 165],
    [335, 300, 275, 270, 250, 235, 200, 170], [340, 305, 280, 270, 255, 240, 205, 170], [345, 310, 285, 275, 260, 240, 205, 175],
    [350, 315, 290, 280, 265, 245, 210, 175], [355, 320, 295, 285, 265, 250, 215, 180], [360, 325, 295, 290, 270, 250, 215, 180],
    [365, 330, 300, 290, 275, 255, 220, 185], [370, 335, 305, 295, 280, 260, 220, 185], [375, 340, 310, 300, 280, 265, 225, 190],
    [380, 340, 315, 305, 285, 265, 230, 190], [385, 345, 320, 310, 290, 270, 230, 195], [390, 350, 320, 310, 295, 275, 235, 195],
    [395, 355, 325, 315, 295, 275, 235, 200], [400, 360, 330, 320, 300, 280, 240, 200], [405, 365, 335, 325, 305, 285, 245, 205],
    [410, 370, 340, 330, 310, 285, 245, 205], [415, 375, 340, 330, 310, 290, 250, 210], [420, 380, 345, 335, 315, 295, 250, 210],
    [425, 385, 350, 340, 320, 300, 255, 215], [430, 385, 355, 345, 325, 300, 260, 215], [435, 390, 360, 350, 325, 305, 260, 220],
    [440, 395, 365, 350, 330, 310, 265, 220], [445, 400, 365, 355, 335, 310, 265, 225], [450, 405, 370, 360, 340, 315, 270, 225],
    [455, 410, 375, 365, 340, 320, 275, 230],
];
const TM_PCT_COL = { 90: 1, 82.5: 2, 80: 3, 75: 4, 70: 5, 60: 6, 50: 7 };
function tmRowIndex(tm) {
    const clamped = Math.max(TM_TABLE[0][0], Math.min(TM_TABLE[TM_TABLE.length - 1][0], tm || 0));
    let best = 0, bestDiff = Infinity;
    for (let i = 0; i < TM_TABLE.length; i++) {
        const diff = Math.abs(TM_TABLE[i][0] - clamped);
        if (diff < bestDiff) {
            bestDiff = diff;
            best = i;
        }
    }
    return best;
}
function tmTableLookup(tm, pct) {
    const col = TM_PCT_COL[pct];
    if (!tm || !col)
        return null;
    return TM_TABLE[tmRowIndex(tm)][col];
}
function stepTmRows(tm, rows) {
    const idx = tmRowIndex(tm);
    const nextIdx = Math.max(0, Math.min(TM_TABLE.length - 1, idx + rows));
    return TM_TABLE[nextIdx][0];
}
/* ---------- Kettlebell bell-swap progression (S&S / Q&D / A+A) ----------
   Every KB session is built from fixed-size SERIES: S&S = 2 sets, Q&D = 1 round
   (4x5 swings), A+A = 8 sets. Wave levels L/M/H run 3/4/5 series. The swap moves
   through 6 stages (0-5) over a 5-slot pattern; slots swap to S+ in this order:
   series 2, 3, 4, 5, then series 1 last:
     0 S/S/S/S/S   1 S/S+/S/S/S   2 S/S+/S+/S/S   3 S/S+/S+/S+/S   4 S/S+/S+/S+/S+   5 S+ x5
   Lower levels use the first 3 or 4 slots of the same pattern. The stage advances at
   cycle rollover from RPE (same tiering as TM). After a full cycle at stage 5, the next
   rollover promotes S+ to the new S (stage 0) and waits for a new "next" weight. */
const KB_SERIES_SIZE = { ss: 2, qnd: 1, aa: 8 };
const KB_MAX_STAGE = 5;
const KB_SWAP_ORDER = [1, 2, 3, 4, 0]; // series index (0-based) that swaps to S+ at stage 1..5
const KB_EMPTY = { current: 0, next: 0, stage: 0 };
function kbWaveFor(sessionType, settings) {
    return sessionType === 'ss' ? settings.ssSetsWave : sessionType === 'qnd' ? settings.qndRoundsWave : settings.aaSetsWave;
}
function getKb(profile, sessionType) {
    const kb = (profile && profile.kettlebells && profile.kettlebells[sessionType]) || KB_EMPTY;
    return { current: kb.current || 0, next: kb.next || 0, stage: Math.min(kb.stage || 0, KB_MAX_STAGE) };
}
// Which series (0-based) are on S+ at a given stage — independent of level.
function kbSwappedSet(stage) {
    return new Set(KB_SWAP_ORDER.slice(0, Math.max(0, Math.min(KB_MAX_STAGE, stage))));
}
function kbPatternText(stage, seriesCount, sep) {
    const swapped = kbSwappedSet(stage);
    return Array.from({ length: seriesCount }, (_, i) => (swapped.has(i) ? 'S+' : 'S')).join(sep === undefined ? '/' : sep);
}
function kbBreakdownFor(sessionType, level, settings, kb) {
    if (!kb || !kb.current)
        return null;
    const total = kbWaveFor(sessionType, settings)[level];
    const size = KB_SERIES_SIZE[sessionType];
    const count = Math.max(1, Math.ceil(total / size));
    const stage = kb.next ? Math.min(kb.stage || 0, KB_MAX_STAGE) : 0; // no next bell yet -> nothing swaps
    const swapped = kbSwappedSet(stage);
    const series = Array.from({ length: count }, (_, i) => ({
        index: i, from: i * size + 1, to: Math.min((i + 1) * size, total), plus: swapped.has(i),
    }));
    const hasPlus = series.some((x) => x.plus);
    return {
        total, size, count, stage, series, hasPlus, current: kb.current, next: kb.next,
        pattern: series.map((x) => (x.plus ? 'S+' : 'S')).join('/'),
        // n = 1-based set (round for Q&D). Label like "S+ 32" or just "24" when nothing has swapped.
        labelForUnit: (n) => {
            const sr = series.find((x) => n >= x.from && n <= x.to);
            const plus = !!(sr && sr.plus);
            return hasPlus ? `${plus ? 'S+' : 'S'} ${plus ? kb.next : kb.current}` : `${kb.current}`;
        },
    };
}
// One readable line: "S/S+/S/S/S · S 24 · S+ 32 · Sets 3–4 on S+" (adjacent S+ series merge into one range)
function kbLineFor(bd, sessionType) {
    if (!bd)
        return '';
    if (!bd.hasPlus)
        return `@ ${bd.current}`;
    const runs = [];
    bd.series.filter((x) => x.plus).forEach((x) => {
        const last = runs[runs.length - 1];
        if (last && last.to + 1 === x.from)
            last.to = x.to;
        else
            runs.push({ from: x.from, to: x.to });
    });
    const ranges = runs.map((r) => (r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`)).join(', ');
    const plural = sessionType === 'qnd' ? (runs.length > 1 || runs[0].from !== runs[0].to ? 'Rounds' : 'Round') : 'Sets';
    return `${bd.pattern} · S ${bd.current} · S+ ${bd.next} · ${plural} ${ranges} on S+`;
}
function applyKbDelta(kettlebells, delta, settings) {
    const safe = kettlebells || {};
    const out = {};
    ['ss', 'qnd', 'aa'].forEach((type) => {
        const entry = { ...getKb({ kettlebells: safe }, type) };
        const d = (delta && delta[type]) || 0;
        if (entry.next && entry.stage >= KB_MAX_STAGE) {
            // A full cycle was trained all on S+ — it becomes the new S.
            entry.current = entry.next;
            entry.next = 0;
            entry.stage = 0;
        }
        else if (d) {
            entry.stage = Math.min(KB_MAX_STAGE, entry.stage + d);
        }
        out[type] = entry;
    });
    return out;
}
/* ---------- Progression rule, shared by TM (rows) and VDOT (whole points) ----------
   Both use the identical RPE tiering — only the unit differs (5lb table row vs 1 VDOT point):
   RPE 8-9  -> standard advance, +1
   RPE 6-7  -> felt too easy,     +2
   RPE <=5  -> felt very easy,    +3
   RPE >=10 -> at/beyond max effort, hold (0) — flagged, not auto-decreased
   Mixed RPEs are resolved by their average. */
function resolveTmRows(avgH) {
    if (avgH >= 10)
        return { rows: 0, label: 'Hold — at or beyond max effort' };
    if (avgH >= 8)
        return { rows: 1, label: 'Standard advance (RPE 8–9)' };
    if (avgH >= 6)
        return { rows: 2, label: 'Felt easy (RPE 6–7)' };
    return { rows: 3, label: 'Felt very easy (RPE ≤5)' };
}
// Bench and Front Squat progress independently — each pulls only its own High-week RPE
// (the S&S day it's actually attached to), not a pooled average across both lifts.
function resolveLiftRows(avg) {
    if (avg == null)
        return { rows: 0, label: 'No session logged this cycle', noData: true };
    return resolveTmRows(avg);
}
// Kettlebell bell-swap progression reuses the identical RPE tiering — "stages" instead of "rows."
function resolveKbStages(avg) {
    if (avg == null)
        return { stages: 0, label: 'No session logged this cycle', noData: true };
    const r = resolveTmRows(avg);
    return { stages: r.rows, label: r.label };
}
/* ---------- Category 3 VDOT rule (no Threshold/Tempo session exists in cat 3) ----------
   Uses Extended Aerobic (Easy-pace, target RPE 3-4) High-week RPE instead:
   avg 3-4  -> on target,        +1 VDOT
   avg <3   -> too easy for the target pace, +2 VDOT
   avg >4   -> running harder than "easy" should feel — don't auto-advance,
               prompt a manual VDOT check instead (paces may be miscalibrated). */
function resolveEasyVdotRule(avgEasy) {
    if (avgEasy == null)
        return { points: 0, label: 'No Extended Aerobic RPE logged this cycle', promptManual: false, noData: true };
    if (avgEasy < 3)
        return { points: 2, label: 'Consistently under target (avg <3)', promptManual: false };
    if (avgEasy <= 4)
        return { points: 1, label: 'On target (RPE 3–4)', promptManual: false };
    return { points: 0, label: 'Consistently above target (avg >4)', promptManual: true };
}
// zone: 'easy' | 'threshold' | 'repetition' — interpolated from the table above
function paceForZone(vdot, zone) {
    if (!vdot)
        return null;
    const v = Math.max(20, Math.min(90, vdot));
    const secIdx = zone === 'easy' ? 1 : zone === 'threshold' ? 3 : 5;
    const mphIdx = zone === 'easy' ? 2 : zone === 'threshold' ? 4 : 6;
    let lo = VDOT_TABLE[0], hi = VDOT_TABLE[VDOT_TABLE.length - 1];
    for (let i = 0; i < VDOT_TABLE.length - 1; i++) {
        if (VDOT_TABLE[i][0] <= v && VDOT_TABLE[i + 1][0] >= v) {
            lo = VDOT_TABLE[i];
            hi = VDOT_TABLE[i + 1];
            break;
        }
    }
    const frac = hi[0] === lo[0] ? 0 : (v - lo[0]) / (hi[0] - lo[0]);
    const sec = lo[secIdx] + (hi[secIdx] - lo[secIdx]) * frac;
    const mph = lo[mphIdx] + (hi[mphIdx] - lo[mphIdx]) * frac;
    return { pace: fmtPace(sec), mph: mph.toFixed(1) };
}
/* ---------- core prescription engine ---------- */
// Validated against the supplement table: cat1/4 letter=KB letter; cat2/3 letter=sequential occurrence within track.
function buildPassSlots(baseList, category) {
    let sCount = 0, eCount = 0, aOccurrence = 0;
    return baseList.map((letter) => {
        if (letter === 'LISS')
            return { base: 'LISS' };
        let track = null;
        if (category === 1)
            track = 'endurance';
        else if (category === 4)
            track = 'strength';
        else if (category === 2)
            track = letter === 'B' ? 'strength' : 'endurance';
        else if (category === 3)
            track = letter === 'A' ? 'strength' : 'endurance';
        let subLetter;
        if (category === 1 || category === 4)
            subLetter = letter;
        else if (track === 'strength') {
            sCount += 1;
            subLetter = String.fromCharCode(64 + sCount);
        }
        else {
            eCount += 1;
            subLetter = String.fromCharCode(64 + eCount);
        }
        if (letter === 'A')
            aOccurrence += 1;
        return { base: letter, track, subLetter, aOccurrence: letter === 'A' ? aOccurrence : null };
    });
}
function exerciseFor(slot, ex) {
    if (!slot.track)
        return null;
    if (slot.track === 'strength') {
        if (slot.base === 'A')
            return slot.aOccurrence === 1 ? ex.strengthA1 : ex.strengthA2;
        if (slot.base === 'B')
            return ex.strengthB;
        return ex.strengthC;
    }
    if (slot.base === 'A')
        return ex.enduranceA;
    if (slot.base === 'B')
        return ex.enduranceB;
    return ex.enduranceC;
}
function prescriptionFor(baseLetter, level, isTerminalLiss, settings, profile, slot) {
    const s = settings;
    if (baseLetter === 'LISS') {
        const range = isTerminalLiss ? s.lissLong : s.lissShort;
        return { headline: `${range[level]} min`, detail: 'RPE 3–4, conversational effort' };
    }
    if (baseLetter === 'A') {
        const sets = s.ssSetsWave[level];
        return {
            headline: `${sets * 10} swings → ${sets} get-ups`,
            detail: `All ${sets} swing sets first (10 reps each, alternating sides), then all ${sets} get-up sets (1 rep each, alternating sides). Don't mix the two.`,
        };
    }
    if (baseLetter === 'B') {
        const rounds = s.qndRoundsWave[level];
        return {
            headline: `${rounds} round${rounds > 1 ? 's' : ''}`,
            detail: `Each round: 4×5 swings on the :30 (set of 20), rest 1:00, then 4×5 pushups on the :30 (set of 20).`,
        };
    }
    if (baseLetter === 'C') {
        const sets = s.aaSetsWave[level];
        return { headline: `${sets} sets × 5`, detail: 'snatch, alternate sides — new set every 75s' };
    }
    return { headline: '—', detail: '' };
}
/* ---------- interval timer phase builders ---------- */
function buildQndPhases(rounds, bellFor, swingName = 'Swings') {
    const phases = [];
    for (let r = 1; r <= rounds; r++) {
        const bell = bellFor ? bellFor(r) : null;
        for (let i = 1; i <= 4; i++)
            phases.push({ label: `Round ${r} — ${swingName}`, sub: `Set ${i}/4 · 5 reps${bell ? ` · ${bell}` : ''}`, seconds: 30 });
        phases.push({ label: `Round ${r} — Rest`, sub: 'before Pushups', seconds: 60 });
        for (let i = 1; i <= 4; i++)
            phases.push({ label: `Round ${r} — Pushups`, sub: `Set ${i}/4 · 5 reps`, seconds: 30 });
        if (r < rounds)
            phases.push({ label: `Round ${r} Complete`, sub: 'Tap Continue when ready for the next round', seconds: null });
    }
    phases.push({ label: 'Complete', sub: `${rounds} round${rounds > 1 ? 's' : ''} done`, seconds: null, done: true });
    return phases;
}
function buildAaPhases(sets, bellFor, moveName) {
    const phases = [];
    for (let i = 1; i <= sets; i++)
        phases.push({ label: `Set ${i}/${sets}`, sub: `${moveName ? `${moveName} · ` : ''}5 reps, alternate side${bellFor ? ` · ${bellFor(i)}` : ''}`, seconds: 75 });
    phases.push({ label: 'Complete', sub: `${sets} sets done`, seconds: null, done: true });
    return phases;
}
function playBeep() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.16, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
    }
    catch (e) { /* audio unavailable */ }
}
function supplementPrescriptionFor(slot, settings, profile) {
    if (!slot || !slot.track)
        return null;
    const name = exerciseFor(slot, settings.exerciseNames);
    if (slot.track === 'strength') {
        if (slot.base !== 'A')
            return { name, mode: 'accessory', base: slot.base }; // B = Accessory Lifts (4 slots), C = Loaded Carry / Grip (2 slots)
        const tmKey = slot.aOccurrence === 1 ? 'bench' : 'frontSquat';
        return { name, tmKey, mode: 'strength', includesPullup: true };
    }
    const zone = slot.base === 'C' ? 'easy' : slot.base === 'B' ? 'repetition' : 'threshold'; // A (Tempo)→Threshold, B (Repeats)→Repetition, C (Extended Aerobic, after A+A)→Easy
    return { name, zone, mode: 'endurance' };
}
/* ---------- Tempo density wave ---------- */
function tempoFormatFor(level, settings) {
    const f = settings.tempoFormat && settings.tempoFormat[level];
    if (!f)
        return null;
    return {
        ...f, total: f.reps * f.min,
        text: f.reps === 1 ? `${f.min} min continuous` : `${f.reps}×${f.min} min, ${f.rest} min easy jog between`,
        short: f.reps === 1 ? `${f.min}′ cont.` : `${f.reps}×${f.min}′/${f.rest}′`,
    };
}
/* ---------- Accessories (Strength B = 4 slots, Strength C = 2 slots), rotating menus + logged loads ----------
   Load suggestion is autoregulated from the last logged set of that exercise: Epley e1RM, crediting the
   reps in reserve implied by the RPE it was logged at, plus one rep for hitting the top of the range (the
   "double" in double progression). Because it's an e1RM, the suggestion carries correctly across L/M/H
   changes in rep range. Time-based slots (carry/grip) use a simple rule: hit the top -> +5 lb. */
const ACCESSORY_SLOTS = {
    B: [
        { key: 'pull', label: 'Horizontal Pull', kind: 'reps' },
        { key: 'press', label: 'Overhead Press', kind: 'reps' },
        { key: 'leg', label: 'Single-Leg Lower', kind: 'reps' },
        { key: 'core', label: 'Anti-Rotation Core', kind: 'reps' },
    ],
    C: [
        { key: 'carry', label: 'Loaded Carry', kind: 'time' },
        { key: 'grip', label: 'Grip', kind: 'time' },
    ],
};
const ACCESSORY_INCREMENT = 5;
function roundToIncrement(x) { return Math.max(0, Math.floor(x / ACCESSORY_INCREMENT + 0.5) * ACCESSORY_INCREMENT); }
function accessoryNameFor(slotKey, menus, absPass) {
    const list = ((menus && menus[slotKey]) || []).filter(Boolean);
    return list.length ? list[absPass % list.length] : null;
}
function accessoryE1(last) {
    const rir = Math.max(0, 10 - (last.rpe || 8));
    const bonus = last.result >= last.hi ? 1 : 0;
    return last.weight * (1 + (last.result + rir + bonus) / 30);
}
function accessorySchemeText(kind, sc) {
    return `${sc.sets} × ${sc.lo}–${sc.hi}${kind === 'time' ? ' s' : ''} @ RPE ${sc.rpe}`;
}
function accessorySuggest(kind, sc, last) {
    if (!last)
        return { weight: null, text: `No history — pick a load you can move for ${sc.lo}–${sc.hi}${kind === 'time' ? ' s' : ' reps'} at RPE ${sc.rpe}` };
    const lastText = `last ${last.weight > 0 ? `${last.weight} lb × ` : ''}${last.result}${kind === 'time' ? ' s' : ''}`;
    if (!(last.weight > 0))
        return { weight: 0, text: `Bodyweight — ${lastText}; aim for ${sc.lo}–${sc.hi}${kind === 'time' ? ' s' : ''}` };
    let w;
    if (kind === 'time') {
        w = last.result >= last.hi ? last.weight + ACCESSORY_INCREMENT : last.result < last.lo ? Math.max(0, last.weight - ACCESSORY_INCREMENT) : last.weight;
    }
    else {
        w = roundToIncrement(accessoryE1(last) / (1 + (sc.hi + (10 - sc.rpe)) / 30));
    }
    return { weight: w, text: `Suggested ${w} lb (${lastText})` };
}
function accessoryRowsFor(base, level, settings, profile, absPass) {
    const slots = ACCESSORY_SLOTS[base];
    if (!slots)
        return null;
    return slots.map((slot) => {
        const name = accessoryNameFor(slot.key, settings.accessoryMenus, absPass);
        const sc = settings.accessoryScheme[slot.kind][level];
        const last = name ? ((profile.accessoryLog || {})[name] || null) : null;
        return { ...slot, name, scheme: sc, last, suggest: name ? accessorySuggest(slot.kind, sc, last) : null };
    });
}
// Short multi-line summary of one slot at one wave level, for the Plan tab. Uses the
// current TM/VDOT/kettlebell snapshot — numbers shown will auto-adjust as those progress.
/* ---------- Travel Mode: equipment-light alt sessions ----------
   An alt keeps the slot's position and its L/M/H level but swaps the content for something doable in a hotel.
   Alt sessions are flagged and never feed TM / VDOT / bell progression: different movements and load basis
   would pollute the RPE averages those rules depend on. Volumes still follow the wave (sets, rounds, minutes).
   Hotel-gym only: nothing bodyweight reproduces the swing / snatch / get-up patterns, and the sequence never
   advances on its own, so with no equipment you simply don't log. Judgment call (edit here): strength alts
   are moderate-rep RPE work because max-strength loading can't be reproduced with hotel dumbbells. */
const TRAVEL_MODES = { gym: 'Hotel gym' };
const TRAVEL_STRENGTH = { L: { sets: 2, reps: 10, rpe: 7 }, M: { sets: 3, reps: 8, rpe: 7 }, H: { sets: 3, reps: 6, rpe: 8 } };
const TRAVEL_MOVES = {
    gym: { swing: 'DB Swings', swingLc: 'DB swings', swingReps: 10, getup: 'DB Get-Ups', getupNote: 'moderate dumbbell', bench: 'DB Bench Press', squat: 'DB Goblet Squat', pull: 'Pull-Up ladder (lat pulldown if no bar)' },
};
const TRAVEL_ACCESSORY_MENUS = {
    gym: { pull: ['One-Arm DB Row', 'DB Chest-Supported Row', 'DB Bent-Over Row'], press: ['DB Overhead Press', 'DB Push Press', 'Half-Kneeling DB Press'], leg: ['DB Split Squat', 'DB Step-Up', 'DB Reverse Lunge'], core: ['Dead Bug', 'Hanging Knee Raise', 'V-Up'], carry: ['DB Farmer Carry', 'DB Suitcase Carry', 'DB Rack Carry'], grip: ['DB Hold', 'Dead Hang (bar)', 'Plate Pinch Hold'] },
};
function travelPrescriptionFor(baseLetter, level, isTerminalLiss, settings, profile, mode) {
    const mv = TRAVEL_MOVES[mode];
    if (baseLetter === 'LISS') {
        const range = isTerminalLiss ? settings.lissLong : settings.lissShort;
        const p = profile.vdot ? paceForZone(profile.vdot, 'easy') : null;
        return {
            headline: `${range[level]} min`,
            detail: `RPE 3–4, conversational. Treadmill, bike or elliptical${p ? ` — on the treadmill: ${p.mph} mph @1% (easy pace ${p.pace})` : ''}.`,
        };
    }
    if (baseLetter === 'A') {
        const sets = settings.ssSetsWave[level], reps = mv.swingReps;
        return {
            headline: `${sets * reps} ${mv.swingLc} → ${sets} get-ups`,
            detail: `All ${sets} sets of ${reps} ${mv.swingLc} first, then all ${sets} get-up sets (1 rep each, alternating sides, ${mv.getupNote}). Don't mix the two. Use the heaviest dumbbell you can swing crisply.`,
        };
    }
    if (baseLetter === 'B') {
        const rounds = settings.qndRoundsWave[level];
        return {
            headline: `${rounds} round${rounds > 1 ? 's' : ''}`,
            detail: `Each round: 4×5 ${mv.swingLc} on the :30, rest 1:00, then 4×5 pushups on the :30.`,
        };
    }
    if (baseLetter === 'C') {
        const sets = settings.aaSetsWave[level], min = (sets * 75) / 60;
        const p = profile.vdot ? paceForZone(profile.vdot, 'easy') : null;
        return { headline: `${sets} sets × 5`, detail: `Light-to-moderate DB snatch, alternate sides — new set every 75s.${p ? ` No dumbbell? Treadmill ${min} min at ${p.mph} mph @1% (easy pace ${p.pace}).` : ''}` };
    }
    return { headline: '—', detail: '' };
}
function travelStrengthFor(supp, level, mode) {
    const sc = TRAVEL_STRENGTH[level], mv = TRAVEL_MOVES[mode];
    return { name: supp.tmKey === 'bench' ? mv.bench : mv.squat, sets: sc.sets, reps: sc.reps, rpe: sc.rpe, pullup: supp.includesPullup ? `${mv.pull}: ${pullupLadderText(level)}` : null };
}
function travelAccessoryRows(base, level, settings, mode, absPass) {
    const slots = ACCESSORY_SLOTS[base];
    if (!slots)
        return null;
    return slots.map((sl) => ({ key: sl.key, label: sl.label, kind: sl.kind, scheme: settings.accessoryScheme[sl.kind][level], name: accessoryNameFor(sl.key, TRAVEL_ACCESSORY_MENUS[mode], absPass) }));
}
function planSlotSummary(baseLetter, slot, level, isTerminalLiss, settings, profile, travelMode) {
    const base = travelMode ? travelPrescriptionFor(baseLetter, level, isTerminalLiss, settings, profile, travelMode) : prescriptionFor(baseLetter, level, isTerminalLiss, settings, profile, slot);
    const lines = [base.headline];
    const kbType = travelMode ? null : kbSessionTypeFor(baseLetter);
    if (kbType) {
        const bd = kbBreakdownFor(kbType, level, settings, getKb(profile, kbType));
        if (bd)
            lines.push(bd.hasPlus ? `${bd.pattern} · ${bd.current}/${bd.next}` : `@ ${bd.current}`);
    }
    const supp = supplementPrescriptionFor(slot, settings, profile);
    if (supp) {
        if (supp.mode === 'strength' && travelMode) {
            const ts = travelStrengthFor(supp, level, travelMode);
            lines.push(`${ts.name} ${ts.sets}×${ts.reps} @ RPE ${ts.rpe}`);
            if (supp.includesPullup)
                lines.push(`Pull-Up ${pullupLadderText(level)}`);
        }
        else if (supp.mode === 'strength') {
            const load = profile.tm[supp.tmKey] ? tmTableLookup(profile.tm[supp.tmKey], settings.strengthScheme[level].pct) : null;
            lines.push(`${supp.name}${load ? ` ${settings.strengthScheme[level].sets}×${settings.strengthScheme[level].reps} @ ${load}` : ''}`);
            if (supp.includesPullup)
                lines.push(`Pull-Up ${pullupLadderText(level)}`);
        }
        else if (supp.mode === 'endurance') {
            const lookupVdot = supp.zone === 'threshold' ? profile.vdot - 1 : profile.vdot;
            const p = profile.vdot ? paceForZone(lookupVdot, supp.zone) : null;
            const tf = supp.zone === 'threshold' ? tempoFormatFor(level, settings) : null;
            lines.push(`${supp.name}${tf ? ` ${tf.short}` : ''}${p ? ` · ${p.pace} · ${p.mph} mph TM` : ''}`);
        }
        else if (supp.mode === 'accessory') {
            const kind = ACCESSORY_SLOTS[supp.base][0].kind;
            const sc = settings.accessoryScheme[kind][level];
            lines.push(supp.base === 'B' ? `4 accessories · ${sc.sets}×${sc.lo}–${sc.hi}` : `Carry + Grip · ${sc.sets}×${sc.lo}–${sc.hi}s`);
        }
        else {
            lines.push(supp.name);
        }
    }
    return lines;
}
/* ---------- UI atoms ---------- */
function Badge({ color, children }) {
    return (React.createElement("span", { style: { background: color + '22', color, borderColor: color + '55' }, className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[11px] tracking-wide uppercase font-mono" }, children));
}
function LevelChip({ level }) {
    return React.createElement(Badge, { color: LEVEL_COLOR[level] }, LEVEL_NAME[level]);
}
/* ---------- Interval Timer ---------- */
function IntervalTimer({ title, phases, onClose }) {
    const [idx, setIdx] = useState(0);
    const [remaining, setRemaining] = useState(phases[0].seconds ?? 0);
    const [running, setRunning] = useState(false);
    const phase = phases[idx];
    useEffect(() => {
        if (!running || phase.seconds == null)
            return;
        if (remaining <= 0) {
            playBeep();
            const next = idx + 1;
            if (next < phases.length) {
                setIdx(next);
                setRemaining(phases[next].seconds ?? 0);
                if (phases[next].seconds == null)
                    setRunning(false);
            }
            else {
                setRunning(false);
            }
            return;
        }
        const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
        return () => clearTimeout(t);
    }, [running, remaining, idx, phase, phases]);
    function reset() {
        setIdx(0);
        setRemaining(phases[0].seconds ?? 0);
        setRunning(false);
    }
    function continueManual() {
        const next = idx + 1;
        if (next < phases.length) {
            setIdx(next);
            setRemaining(phases[next].seconds ?? 0);
            setRunning(phases[next].seconds != null);
        }
    }
    return (React.createElement("div", { className: "fixed inset-0 flex items-center justify-center p-4 z-50", style: { backgroundColor: 'rgba(0,0,0,0.85)' } },
        React.createElement("div", { className: "rounded-sm p-6 max-w-xs w-full text-center border", style: { backgroundColor: '#1d2019', borderColor: '#3d4130', color: '#e7e4d9' } },
            React.createElement("div", { className: "flex items-center justify-between mb-4" },
                React.createElement("span", { className: "font-mono text-[11px] uppercase tracking-widest", style: { color: '#8b9078' } }, title),
                React.createElement("button", { onClick: onClose },
                    React.createElement(X, { size: 16, style: { color: '#8b9078' } }))),
            React.createElement("div", { className: "text-lg font-display mb-0.5", style: { color: '#e7e4d9' } }, phase.label),
            React.createElement("div", { className: "text-xs mb-5", style: { color: '#8b9078' } }, phase.sub),
            phase.seconds != null ? (React.createElement("div", { className: "font-mono text-5xl mb-6 tabular-nums", style: { color: '#c99a2e' } },
                "0:",
                String(remaining).padStart(2, '0'))) : (React.createElement("div", { className: "mb-6" }, phase.done ? React.createElement(Check, { size: 40, className: "mx-auto", style: { color: '#6b7a4f' } }) : React.createElement(TimerIcon, { size: 40, className: "mx-auto", style: { color: '#8b9078' } }))),
            React.createElement("div", { className: "flex gap-2 justify-center" }, phase.done ? (React.createElement("button", { onClick: onClose, className: "flex-1 rounded-sm py-2.5 text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Done")) : phase.seconds == null ? (React.createElement("button", { onClick: continueManual, className: "flex-1 rounded-sm py-2.5 text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Continue")) : (React.createElement(React.Fragment, null,
                React.createElement("button", { onClick: () => setRunning(!running), className: "flex-1 flex items-center justify-center gap-1.5 rounded-sm py-2.5 text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } },
                    running ? React.createElement(Pause, { size: 15 }) : React.createElement(Play, { size: 15 }),
                    " ",
                    running ? 'Pause' : 'Start'),
                React.createElement("button", { onClick: reset, className: "px-3 border rounded-sm", style: { borderColor: '#2c2f26', color: '#8b9078' } },
                    React.createElement(RotateCcw, { size: 16 }))))),
            React.createElement("div", { className: "text-[10px] font-mono mt-4", style: { color: '#5a5f4c' } },
                idx + 1,
                " / ",
                phases.length))));
}
/* ---------- S&S Set Tracker — swings, then get-ups (alternating side) ---------- */
function SsSetTracker({ totalSets, bellFor, swingName = 'Swings', getupName = 'Get-Ups' }) {
    const [phase, setPhase] = useState('swings'); // 'swings' | 'getups' | 'done'
    const [count, setCount] = useState(0);
    function next() {
        const c = count + 1;
        if (phase === 'swings') {
            if (c >= totalSets) {
                setPhase('getups');
                setCount(0);
            }
            else
                setCount(c);
        }
        else if (phase === 'getups') {
            if (c >= totalSets) {
                setPhase('done');
                setCount(totalSets);
            }
            else
                setCount(c);
        }
    }
    function reset() { setPhase('swings'); setCount(0); }
    const swingSide = count % 2 === 0 ? 'LEFT' : 'RIGHT';
    const getupSide = count % 2 === 0 ? 'LEFT' : 'RIGHT';
    const label = phase === 'done' ? 'Set Tracker · Complete' : phase === 'swings' ? `${swingName} · ${count}/${totalSets}` : `${getupName} · ${count}/${totalSets}`;
    return (React.createElement("div", { className: "mt-4 border-t pt-4", style: { borderColor: '#2c2f26' } },
        React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-2", style: { color: '#8b9078' } }, label),
        phase === 'done' ? (React.createElement("div", { className: "flex items-center justify-between" },
            React.createElement("span", { className: "text-sm", style: { color: '#6b7a4f' } },
                swingName,
                " and ",
                getupName.toLowerCase(),
                " both logged."),
            React.createElement("button", { onClick: reset, className: "px-3 py-1.5 border rounded-sm text-xs font-mono", style: { borderColor: '#2c2f26', color: '#8b9078' } },
                React.createElement(RotateCcw, { size: 12, className: "inline mr-1" }),
                "Reset"))) : phase === 'swings' ? (React.createElement("div", { className: "flex items-center gap-3" },
            React.createElement("div", { className: "flex-1 text-center py-3 rounded-sm font-display text-xl tracking-widest", style: { backgroundColor: '#4a7a8c22', color: '#8fb4c2', border: '2px solid #4a7a8c' } },
                swingSide,
                " \u00B7 SET ",
                count + 1,
                bellFor ? ` · ${bellFor(count + 1)}` : ''),
            React.createElement("button", { onClick: next, className: "px-4 py-3 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Next"))) : (React.createElement("div", { className: "flex items-center gap-3" },
            React.createElement("div", { className: "flex-1 text-center py-3 rounded-sm font-display text-2xl tracking-widest", style: { backgroundColor: '#6b7a4f22', color: '#a9b98f', border: '2px solid #6b7a4f' } },
                getupSide,
                bellFor ? ` · ${bellFor(count + 1)}` : ''),
            React.createElement("button", { onClick: next, className: "px-4 py-3 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Next")))));
}
/* ---------- Setup Wizard ---------- */
function Setup({ onComplete }) {
    const [step, setStep] = useState(0);
    const [category, setCategory] = useState(1);
    const [microcycleLength, setMicrocycleLength] = useState(7);
    const [tm, setTm] = useState({ bench: '', frontSquat: '' });
    const [raceDist, setRaceDist] = useState(5000);
    const [raceTime, setRaceTime] = useState(20);
    const [vdotMode, setVdotMode] = useState('calc'); // 'calc' | 'manual'
    const [manualVdot, setManualVdot] = useState('');
    const categories = [
        { id: 1, label: 'Category 1 — Fail endurance', desc: 'Base + full Endurance supplement' },
        { id: 2, label: 'Category 2 — Pass endurance, relatively weaker there', desc: 'Endurance priority, Strength auxiliary' },
        { id: 3, label: 'Category 3 — Pass strength, relatively weaker there', desc: 'Strength priority, Endurance auxiliary' },
        { id: 4, label: 'Category 4 — Fail a strength event', desc: 'Base + full Strength supplement' },
    ];
    const steps = ['Mission', 'Frequency', 'Training Max', 'Aerobic Baseline'];
    const inputStyle = { backgroundColor: '#1d2019', borderColor: '#2c2f26', color: '#e7e4d9' };
    return (React.createElement("div", { className: "max-w-md mx-auto" },
        React.createElement("div", { className: "flex items-center gap-2 mb-6 font-mono text-[11px] uppercase tracking-widest" }, steps.map((label, i) => (React.createElement(React.Fragment, { key: label },
            React.createElement("span", { style: { color: i === step ? '#c99a2e' : '#8b9078' } }, label),
            i < steps.length - 1 && React.createElement("span", { style: { opacity: 0.3, color: '#8b9078' } }, "/"))))),
        step === 0 && (React.createElement("div", { className: "space-y-3" },
            React.createElement("h2", { className: "font-display text-2xl mb-1", style: { color: '#e7e4d9' } }, "Identify the mission."),
            React.createElement("p", { className: "text-sm mb-4", style: { color: '#8b9078' } }, "Be honest, not aspirational. Where does your fitness test performance actually land?"),
            categories.map((c) => (React.createElement("button", { key: c.id, onClick: () => setCategory(c.id), className: "w-full text-left p-3 rounded-sm transition flex items-start justify-between gap-3", style: category === c.id ? { border: '2px solid #c99a2e', backgroundColor: '#c99a2e1f' } : { border: '1px solid #2c2f26' } },
                React.createElement("div", null,
                    React.createElement("div", { className: "text-sm font-medium", style: { color: category === c.id ? '#f0dba8' : '#e7e4d9' } }, c.label),
                    React.createElement("div", { className: "text-xs mt-0.5", style: { color: '#8b9078' } }, c.desc)),
                category === c.id && React.createElement(Check, { size: 16, style: { color: '#c99a2e' }, className: "shrink-0 mt-0.5" })))))),
        step === 1 && (React.createElement("div", { className: "space-y-3" },
            React.createElement("h2", { className: "font-display text-2xl mb-1", style: { color: '#e7e4d9' } }, "Set your frequency."),
            React.createElement("p", { className: "text-sm mb-4", style: { color: '#8b9078' } }, "How many days can you actually recover from, honestly?"),
            [{ n: 4, d: 'Train 2–3 days/week — limited time or recovery' }, { n: 7, d: 'Train 3–5 days/week — the original template' }, { n: 10, d: 'Train 5–7 days/week — high frequency, more LISS to dissipate fatigue' }].map((o) => (React.createElement("button", { key: o.n, onClick: () => setMicrocycleLength(o.n), className: "w-full text-left p-3 rounded-sm transition flex items-start justify-between gap-3", style: microcycleLength === o.n ? { border: '2px solid #c99a2e', backgroundColor: '#c99a2e1f' } : { border: '1px solid #2c2f26' } },
                React.createElement("div", null,
                    React.createElement("div", { className: "text-sm font-medium", style: { color: microcycleLength === o.n ? '#f0dba8' : '#e7e4d9' } },
                        o.n,
                        "-Day Microcycle"),
                    React.createElement("div", { className: "text-xs mt-0.5", style: { color: '#8b9078' } }, o.d)),
                microcycleLength === o.n && React.createElement(Check, { size: 16, style: { color: '#c99a2e' }, className: "shrink-0 mt-0.5" })))))),
        step === 2 && (React.createElement("div", { className: "space-y-4" },
            React.createElement("h2", { className: "font-display text-2xl mb-1", style: { color: '#e7e4d9' } }, "Training max."),
            React.createElement("p", { className: "text-sm mb-4", style: { color: '#8b9078' } }, "True working max, not a one-rep ego lift. Loads will be prescribed at 70/80/90% of these. Weighted Pull-Up isn't included here \u2014 it's prescribed as a rep ladder instead."),
            [{ k: 'bench', l: 'Bench Press (lb/kg)' }, { k: 'frontSquat', l: 'Front Squat (lb/kg)' }].map((f) => (React.createElement("div", { key: f.k },
                React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, f.l),
                React.createElement("input", { type: "number", value: tm[f.k], onChange: (e) => setTm({ ...tm, [f.k]: e.target.value }), className: "w-full mt-1 rounded-sm px-3 py-2 font-mono focus:outline-none border", style: inputStyle })))))),
        step === 3 && (React.createElement("div", { className: "space-y-4" },
            React.createElement("h2", { className: "font-display text-2xl mb-1", style: { color: '#e7e4d9' } }, "Aerobic baseline."),
            React.createElement("p", { className: "text-sm mb-4", style: { color: '#8b9078' } }, "Threshold and Easy paces are looked up from your VDOT, not re-derived from a formula."),
            React.createElement("div", { className: "flex gap-1 mb-1 rounded-sm p-1 w-fit border", style: { borderColor: '#2c2f26' } }, [['calc', 'Calculate from race'], ['manual', 'Enter VDOT']].map(([id, label]) => (React.createElement("button", { key: id, onClick: () => setVdotMode(id), className: "px-3 py-1.5 text-xs font-mono rounded-sm", style: vdotMode === id ? { backgroundColor: '#c99a2e', color: '#14161a' } : { color: '#8b9078' } }, label)))),
            vdotMode === 'calc' ? (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "grid grid-cols-2 gap-3" },
                    React.createElement("div", null,
                        React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, "Distance (m)"),
                        React.createElement("input", { type: "number", value: raceDist, onChange: (e) => setRaceDist(Number(e.target.value)), className: "w-full mt-1 rounded-sm px-3 py-2 font-mono focus:outline-none border", style: inputStyle })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, "Time (min)"),
                        React.createElement("input", { type: "number", value: raceTime, onChange: (e) => setRaceTime(Number(e.target.value)), className: "w-full mt-1 rounded-sm px-3 py-2 font-mono focus:outline-none border", style: inputStyle }))),
                React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                    "VDOT (computed): ",
                    React.createElement("span", { style: { color: '#c99a2e' } }, computeVDOT(raceDist, raceTime).toFixed(1))))) : (React.createElement("div", null,
                React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, "VDOT"),
                React.createElement("input", { type: "number", value: manualVdot, onChange: (e) => setManualVdot(e.target.value), placeholder: "e.g. 45", className: "w-full mt-1 rounded-sm px-3 py-2 font-mono focus:outline-none border", style: inputStyle }))))),
        React.createElement("div", { className: "flex justify-between mt-8" },
            React.createElement("button", { disabled: step === 0, onClick: () => setStep(step - 1), className: "flex items-center gap-1 text-sm disabled:opacity-0 font-mono uppercase tracking-wide", style: { color: '#8b9078' } },
                React.createElement(ChevronLeft, { size: 14 }),
                " Back"),
            step < 3 ? (React.createElement("button", { onClick: () => setStep(step + 1), className: "flex items-center gap-1 px-4 py-2 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } },
                "Next ",
                React.createElement(ChevronRight, { size: 14 }))) : (React.createElement("button", { onClick: () => onComplete({
                    settings: { ...DEFAULT_SETTINGS, category, microcycleLength },
                    profile: { tm: { bench: Number(tm.bench) || 0, frontSquat: Number(tm.frontSquat) || 0 }, vdot: vdotMode === 'manual' ? (Number(manualVdot) || 0) : computeVDOT(raceDist, raceTime), raceDist, raceTime },
                }), className: "flex items-center gap-1 px-4 py-2 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Start Program")))));
}
/* ---------- Cycle Track (signature visual) ---------- */
function CycleTrack({ passIndex, sessionIndexInPass, baseList }) {
    return (React.createElement("div", { className: "space-y-3" },
        React.createElement("div", null,
            React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8b9078] mb-1.5" },
                "Mesocycle Wave \u00B7 Pass ",
                passIndex + 1,
                " / 9"),
            React.createElement("div", { className: "flex gap-1" }, WAVE_SEQ.map((lvl, i) => (React.createElement("div", { key: i, className: "flex-1 h-2 rounded-[1px]", style: {
                    background: i === passIndex ? LEVEL_COLOR[lvl] : LEVEL_COLOR[lvl] + '33',
                    boxShadow: i === passIndex ? `0 0 0 1px ${LEVEL_COLOR[lvl]}` : 'none',
                } }))))),
        React.createElement("div", null,
            React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8b9078] mb-1.5" },
                "This Pass \u00B7 ",
                baseList.length,
                " Sessions"),
            React.createElement("div", { className: "flex gap-1" }, baseList.map((b, i) => (React.createElement("div", { key: i, className: "flex-1 h-8 rounded-[1px] flex items-center justify-center text-[10px] font-mono border", style: {
                    background: i < sessionIndexInPass ? BASE_INFO[b].color + '33' : i === sessionIndexInPass ? BASE_INFO[b].color + '55' : 'transparent',
                    borderColor: i === sessionIndexInPass ? BASE_INFO[b].color : '#2c2f26',
                    color: i <= sessionIndexInPass ? '#e7e4d9' : '#5a5f4c',
                } }, BASE_INFO[b].name)))))));
}
/* ---------- Plan tab — the full 9-pass wave at a glance ---------- */
function PlanTab({ settings, profile, progress, baseList, passSlots }) {
    const cols = Math.min(baseList.length, 5);
    const travel = progress.travelMode === 'gym' ? 'gym' : null;
    return (React.createElement("div", { className: "space-y-3" },
        travel && React.createElement("p", { className: "text-xs", style: { color: '#c99a2e' } },
            "Travel Mode (",
            TRAVEL_MODES[travel],
            "): showing alt sessions. Turn it off on the Track tab to see your home plan."),
        React.createElement("p", { className: "text-xs", style: { color: '#8b9078' } }, "All 9 passes, using your current training max, VDOT, and kettlebell weights \u2014 each will auto-adjust as you progress."),
        WAVE_SEQ.map((lvl, passI) => {
            const isCurrent = passI === progress.passIndex;
            return (React.createElement("div", { key: passI, className: "rounded-sm border p-3", style: isCurrent ? { borderColor: '#c99a2e', backgroundColor: '#c99a2e0f' } : { borderColor: '#2c2f26' } },
                React.createElement("div", { className: "flex items-center justify-between mb-2" },
                    React.createElement("span", { className: "font-mono text-xs", style: { color: isCurrent ? '#c99a2e' : '#8b9078' } },
                        "Pass ",
                        passI + 1,
                        " / 9",
                        isCurrent ? ' · Current' : ''),
                    React.createElement(LevelChip, { level: lvl })),
                React.createElement("div", { className: "grid gap-1.5", style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } }, baseList.map((b, j) => {
                    const slot = passSlots[j];
                    const isTerminalLiss = b === 'LISS' && j === baseList.length - 1;
                    const lines = planSlotSummary(b, slot, lvl, isTerminalLiss, settings, profile, travel);
                    const isCurrentSession = isCurrent && j === progress.sessionIndexInPass;
                    return (React.createElement("div", { key: j, className: "rounded-[2px] p-1.5 border text-left", style: { borderColor: isCurrentSession ? BASE_INFO[b].color : '#2c2f2680', backgroundColor: BASE_INFO[b].color + '12' } },
                        React.createElement("div", { className: "font-mono text-[10px] uppercase tracking-wide", style: { color: BASE_INFO[b].color } }, BASE_INFO[b].name),
                        lines.map((ln, k) => (React.createElement("div", { key: k, className: "text-[10px] leading-tight mt-0.5", style: { color: k === 0 ? '#e7e4d9' : '#8b9078' } }, ln)))));
                }))));
        })));
}
/* ---------- Training Max Progress Chart (hand-rolled SVG, no chart library) ---------- */
function TmProgressChart({ tmHistory }) {
    if (!tmHistory || tmHistory.length === 0) {
        return React.createElement("p", { className: "text-xs", style: { color: '#5a5f4c' } }, "No history yet \u2014 this fills in as you complete setup and cycles.");
    }
    const W = 460, H = 200, padL = 34, padR = 10, padT = 10, padB = 24;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const benchVals = tmHistory.map((h) => h.bench || 0);
    const squatVals = tmHistory.map((h) => h.frontSquat || 0);
    const allVals = [...benchVals, ...squatVals, 0];
    const maxV = Math.max(...allVals, 10) * 1.1;
    const n = tmHistory.length;
    const xFor = (i) => padL + (n === 1 ? innerW / 2 : (innerW * i) / (n - 1));
    const yFor = (v) => padT + innerH - (v / maxV) * innerH;
    const pathFor = (vals) => vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`).join(' ');
    const gridLines = [0, 0.25, 0.5, 0.75, 1];
    return (React.createElement("div", null,
        React.createElement("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H },
            gridLines.map((f) => (React.createElement("line", { key: f, x1: padL, x2: W - padR, y1: padT + innerH * (1 - f), y2: padT + innerH * (1 - f), stroke: "#2c2f26", strokeDasharray: "3 3" }))),
            React.createElement("path", { d: pathFor(benchVals), fill: "none", stroke: "#c99a2e", strokeWidth: "2" }),
            React.createElement("path", { d: pathFor(squatVals), fill: "none", stroke: "#6b7a4f", strokeWidth: "2" }),
            benchVals.map((v, i) => React.createElement("circle", { key: 'b' + i, cx: xFor(i), cy: yFor(v), r: "3", fill: "#c99a2e" })),
            squatVals.map((v, i) => React.createElement("circle", { key: 's' + i, cx: xFor(i), cy: yFor(v), r: "3", fill: "#6b7a4f" })),
            tmHistory.map((h, i) => (n <= 8 || i === 0 || i === n - 1 ? (React.createElement("text", { key: i, x: xFor(i), y: H - 6, fontSize: "9", fill: "#8b9078", textAnchor: "middle" }, new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))) : null))),
        React.createElement("div", { className: "flex gap-4 mt-1 text-[11px]", style: { color: '#8b9078' } },
            React.createElement("span", null,
                React.createElement("span", { style: { color: '#c99a2e' } }, "\u25CF"),
                " Bench"),
            React.createElement("span", null,
                React.createElement("span", { style: { color: '#6b7a4f' } }, "\u25CF"),
                " Front Squat"))));
}
/* ---------- Rollover Modal ---------- */
function RolloverModal({ avgBench, avgSquat, lmSuggest, avgThreshold, avgEasy, avgSS, avgQnD, avgAA, category, currentTm, currentVdot, kettlebells, settings, onApply, onDismiss }) {
    const usesEasyPathway = category === 3;
    const thresholdResult = usesEasyPathway ? null : (avgThreshold != null ? resolveTmRows(avgThreshold) : null);
    const easyResult = usesEasyPathway ? resolveEasyVdotRule(avgEasy) : null;
    const vdotPoints = usesEasyPathway ? (easyResult ? easyResult.points : 0) : (thresholdResult ? thresholdResult.rows : 0);
    const benchResult = resolveLiftRows(avgBench);
    const squatResult = resolveLiftRows(avgSquat);
    const newBench = stepTmRows(currentTm.bench, benchResult.rows);
    const newSquat = stepTmRows(currentTm.frontSquat, squatResult.rows);
    const newVdot = currentVdot ? Math.max(0, currentVdot + vdotPoints) : currentVdot;
    const rowColorFor = (rows) => rows === 0 ? '#8b9078' : rows === 1 ? '#8fac6f' : rows === 2 ? '#c99a2e' : '#c76b52';
    const vdotColor = vdotPoints === 0 ? '#8b9078' : vdotPoints === 1 ? '#8fac6f' : vdotPoints === 2 ? '#c99a2e' : '#c76b52';
    const kbLabels = { ss: 'S&S Kettlebell', qnd: 'Q&D Kettlebell', aa: 'A+A Kettlebell' };
    const kbAvgs = { ss: avgSS, qnd: avgQnD, aa: avgAA };
    const kbResults = {};
    const kbPreviews = {};
    ['ss', 'qnd', 'aa'].forEach((type) => {
        const kb = getKb({ kettlebells }, type);
        kbResults[type] = resolveKbStages(kbAvgs[type]);
        if (kb.current) {
            const promotes = !!(kb.next && kb.stage >= KB_MAX_STAGE);
            const after = promotes ? 0 : Math.min(KB_MAX_STAGE, kb.stage + kbResults[type].stages);
            kbPreviews[type] = { before: kb.stage, after, promotes, kb };
        }
    });
    return (React.createElement("div", { className: "fixed inset-0 flex items-center justify-center p-4 z-50", style: { backgroundColor: 'rgba(0,0,0,0.88)' } },
        React.createElement("div", { className: "rounded-sm p-6 max-w-sm w-full border", style: { backgroundColor: '#1d2019', borderColor: '#3d4130' } },
            React.createElement("div", { className: "flex items-center gap-2 mb-3" },
                React.createElement(TrendingUp, { size: 16, style: { color: '#c99a2e' } }),
                React.createElement("h3", { className: "font-display text-xl", style: { color: '#e7e4d9' } }, "Cycle Complete")),
            React.createElement("div", { className: "rounded-sm p-3 mb-2 border", style: { borderColor: '#2c2f26', backgroundColor: '#14161a' } },
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, "Bench Press"),
                benchResult.noData ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } }, benchResult.label)) : (React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "font-mono text-sm mb-0.5", style: { color: rowColorFor(benchResult.rows) } },
                        benchResult.label,
                        " \u2014 ",
                        benchResult.rows === 0 ? 'no change' : `+${benchResult.rows} row${benchResult.rows > 1 ? 's' : ''} (${benchResult.rows * 5} lb)`),
                    React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                        "Avg RPE ",
                        avgBench.toFixed(1),
                        " \u00B7 ",
                        currentTm.bench,
                        " \u2192 ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, newBench))))),
            React.createElement("div", { className: "rounded-sm p-3 mb-3 border", style: { borderColor: '#2c2f26', backgroundColor: '#14161a' } },
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, "Front Squat"),
                squatResult.noData ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } }, squatResult.label)) : (React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "font-mono text-sm mb-0.5", style: { color: rowColorFor(squatResult.rows) } },
                        squatResult.label,
                        " \u2014 ",
                        squatResult.rows === 0 ? 'no change' : `+${squatResult.rows} row${squatResult.rows > 1 ? 's' : ''} (${squatResult.rows * 5} lb)`),
                    React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                        "Avg RPE ",
                        avgSquat.toFixed(1),
                        " \u00B7 ",
                        currentTm.frontSquat,
                        " \u2192 ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, newSquat))))),
            (benchResult.rows === 0 && !benchResult.noData) || (squatResult.rows === 0 && !squatResult.noData) ? (React.createElement("p", { className: "text-xs font-mono mb-3", style: { color: '#5a5f4c', marginTop: '-4px' } }, "RPE 10 means at or beyond max effort \u2014 holding rather than auto-decreasing. Adjust manually in Settings if a deload is warranted.")) : null,
            React.createElement("div", { className: "rounded-sm p-3 mb-3 border", style: { borderColor: usesEasyPathway && easyResult && easyResult.promptManual ? '#a8402f66' : '#2c2f26', backgroundColor: usesEasyPathway && easyResult && easyResult.promptManual ? '#a8402f14' : '#14161a' } }, category === 4 ? (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, "VDOT"),
                React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } }, "Category 4 never prescribes an endurance session \u2014 nothing to progress VDOT from. Adjust it manually in Settings if needed."))) : usesEasyPathway ? (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, "VDOT \u2014 Extended Aerobic (Easy-pace) sessions only"),
                easyResult.noData ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                    easyResult.label,
                    " \u2014 VDOT unchanged.")) : easyResult.promptManual ? (React.createElement(React.Fragment, null,
                    React.createElement("p", { className: "text-xs font-mono mb-1", style: { color: '#8b9078' } },
                        "Avg Easy-pace RPE: ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, avgEasy.toFixed(1))),
                    React.createElement("div", { className: "font-mono text-sm mb-1", style: { color: '#c76b52' } }, easyResult.label),
                    React.createElement("div", { className: "text-xs", style: { color: '#e7e4d9' } }, "\"Easy\" is running harder than it should \u2014 your VDOT-derived paces may be off. Not auto-adjusting; check and update VDOT manually in Settings."))) : (React.createElement(React.Fragment, null,
                    React.createElement("p", { className: "text-xs font-mono mb-1", style: { color: '#8b9078' } },
                        "Avg Easy-pace RPE: ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, avgEasy.toFixed(1))),
                    React.createElement("div", { className: "font-mono text-sm mb-1", style: { color: vdotColor } },
                        easyResult.label,
                        " \u2014 ",
                        vdotPoints === 0 ? 'no change' : `+${vdotPoints} VDOT`),
                    vdotPoints > 0 && (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                        "VDOT ",
                        currentVdot.toFixed(1),
                        " \u2192 ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, newVdot.toFixed(1)))))))) : (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, "VDOT \u2014 Threshold (Tempo) sessions only"),
                avgThreshold == null ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } }, "No Threshold-pace session logged this cycle \u2014 VDOT unchanged.")) : (React.createElement(React.Fragment, null,
                    React.createElement("p", { className: "text-xs font-mono mb-1", style: { color: '#8b9078' } },
                        "Avg Threshold RPE: ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, avgThreshold.toFixed(1))),
                    React.createElement("div", { className: "font-mono text-sm mb-1", style: { color: vdotColor } },
                        thresholdResult.label,
                        " \u2014 ",
                        vdotPoints === 0 ? 'no change' : `+${vdotPoints} VDOT`),
                    vdotPoints > 0 && (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                        "VDOT ",
                        currentVdot.toFixed(1),
                        " \u2192 ",
                        React.createElement("span", { style: { color: '#e7e4d9' } }, newVdot.toFixed(1))))))))),
            Object.keys(kbPreviews).length > 0 && (React.createElement("div", { className: "mb-3" },
                React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1.5", style: { color: '#8b9078' } }, "Kettlebell Bell-Swap"),
                ['ss', 'qnd', 'aa'].filter((type) => kbPreviews[type]).map((type) => {
                    const prev = kbPreviews[type];
                    const res = kbResults[type];
                    return (React.createElement("div", { key: type, className: "rounded-sm p-3 mb-2 border", style: { borderColor: prev.promotes ? '#c99a2e66' : '#2c2f26', backgroundColor: prev.promotes ? '#c99a2e14' : '#14161a' } },
                        React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-1", style: { color: '#8b9078' } }, kbLabels[type]),
                        prev.promotes ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#c99a2e' } },
                            "Full cycle trained all on S+ \u2014 ",
                            prev.kb.next,
                            " becomes the current bell and the pattern resets to stage 0. Set a new \"next\" weight in Settings to keep progressing.")) : res.noData ? (React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } }, res.label)) : (React.createElement(React.Fragment, null,
                            React.createElement("div", { className: "font-mono text-sm mb-0.5", style: { color: rowColorFor(res.stages) } },
                                res.label,
                                " \u2014 ",
                                res.stages === 0 ? 'no change' : `+${res.stages} stage${res.stages > 1 ? 's' : ''}${prev.kb.next ? '' : ' (no next bell weight set yet)'}`),
                            React.createElement("div", { className: "text-xs font-mono", style: { color: '#8b9078' } },
                                "Stage ",
                                prev.before,
                                "/",
                                KB_MAX_STAGE,
                                " \u2192 ",
                                React.createElement("span", { style: { color: '#e7e4d9' } },
                                    prev.after,
                                    "/",
                                    KB_MAX_STAGE),
                                " \u00B7 ",
                                kbPatternText(prev.after, 5))))));
                }))),
            lmSuggest && (React.createElement("div", { className: "rounded-sm p-3 mb-3 border", style: { borderColor: '#c99a2e55', backgroundColor: '#c99a2e14' } },
                React.createElement("div", { className: "text-xs", style: { color: '#e7e4d9' } },
                    "One or more Low/Medium-week sessions logged RPE \u22645 this cycle \u2014 consider bumping an ",
                    React.createElement("span", { style: { color: '#c99a2e' } }, "additional 1\u20132 rows"),
                    " on top of the above. Not applied automatically."))),
            React.createElement("div", { className: "flex gap-2 justify-end mt-2" },
                React.createElement("button", { onClick: onDismiss, className: "px-3 py-2 text-sm font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, "Skip"),
                React.createElement("button", { onClick: () => onApply(benchResult.rows, squatResult.rows, vdotPoints, { ss: kbResults.ss.stages, qnd: kbResults.qnd.stages, aa: kbResults.aa.stages }), className: "px-4 py-2 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Apply & Continue")))));
}
/* ---------- Settings Panel ---------- */
function SettingsPanel({ settings, profile, tmHistory, onSave, onClose, onReset }) {
    const [s, setS] = useState(JSON.parse(JSON.stringify(settings)));
    const [p, setP] = useState(JSON.parse(JSON.stringify(profile)));
    const [tab, setTab] = useState('settings'); // 'settings' | 'progress'
    const [tmUnlocked, setTmUnlocked] = useState(false);
    const [confirmReset, setConfirmReset] = useState(false);
    const [menuText, setMenuText] = useState(() => Object.fromEntries(Object.entries(settings.accessoryMenus || {}).map(([k, v]) => [k, (v || []).join('\n')])));
    const labelStyle = { color: '#8b9078' };
    const fieldStyle = { backgroundColor: '#14161a', borderColor: '#2c2f26', color: '#e7e4d9' };
    const whiteFieldStyle = { backgroundColor: '#ffffff', borderColor: '#2c2f26', color: '#000000' };
    return (React.createElement("div", { className: "fixed inset-0 flex items-start justify-center p-4 z-50 overflow-y-auto", style: { backgroundColor: 'rgba(0,0,0,0.88)' } },
        React.createElement("div", { className: "rounded-sm p-6 max-w-lg w-full my-8 border", style: { backgroundColor: '#1d2019', borderColor: '#3d4130' } },
            React.createElement("div", { className: "flex items-center justify-between mb-4" },
                React.createElement("h3", { className: "font-display text-xl", style: { color: '#e7e4d9' } }, "Settings"),
                React.createElement("button", { onClick: onClose },
                    React.createElement(X, { size: 18, style: { color: '#8b9078' } }))),
            React.createElement("div", { className: "flex gap-1 mb-5 border rounded-sm p-1 w-fit", style: { borderColor: '#2c2f26' } }, [['settings', 'Settings'], ['progress', 'Training Max Progress']].map(([id, label]) => (React.createElement("button", { key: id, onClick: () => setTab(id), className: "px-3 py-1.5 text-xs font-mono rounded-sm", style: tab === id ? { backgroundColor: '#c99a2e', color: '#14161a' } : { color: '#8b9078' } }, label)))),
            tab === 'progress' ? (React.createElement(TmProgressChart, { tmHistory: tmHistory })) : (React.createElement("div", { className: "space-y-5 text-sm" },
                React.createElement("div", null,
                    React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: labelStyle }, "Category"),
                    React.createElement("select", { value: s.category, onChange: (e) => setS({ ...s, category: Number(e.target.value) }), className: "w-full mt-1 rounded-sm px-2 py-1.5 border", style: fieldStyle },
                        React.createElement("option", { value: 1 }, "1 \u2014 Base + Endurance"),
                        React.createElement("option", { value: 2 }, "2 \u2014 Endurance priority"),
                        React.createElement("option", { value: 3 }, "3 \u2014 Strength priority"),
                        React.createElement("option", { value: 4 }, "4 \u2014 Base + Strength"))),
                React.createElement("div", null,
                    React.createElement("label", { className: "text-xs font-mono uppercase tracking-wide", style: labelStyle }, "Microcycle Length"),
                    React.createElement("select", { value: s.microcycleLength, onChange: (e) => setS({ ...s, microcycleLength: Number(e.target.value) }), className: "w-full mt-1 rounded-sm px-2 py-1.5 border", style: fieldStyle },
                        React.createElement("option", { value: 4 }, "4-Day"),
                        React.createElement("option", { value: 7 }, "7-Day"),
                        React.createElement("option", { value: 10 }, "10-Day"))),
                React.createElement("div", null,
                    React.createElement("div", { className: "text-xs font-mono uppercase tracking-wide mb-1", style: labelStyle }, "Training Max & VDOT"),
                    !tmUnlocked ? (React.createElement("div", { className: "rounded-sm p-3 border", style: { borderColor: '#2c2f26', backgroundColor: '#14161a' } },
                        React.createElement("p", { className: "text-xs mb-2", style: { color: '#8b9078' } }, "These normally advance automatically from your logged RPE at the end of each cycle. Editing them directly overrides that progression."),
                        React.createElement("button", { onClick: () => setTmUnlocked(true), className: "w-full px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wide border", style: { borderColor: '#c99a2e55', color: '#c99a2e' } }, "Override Automatic Progression"))) : (React.createElement(React.Fragment, null,
                        React.createElement("div", { className: "grid grid-cols-2 gap-2 mb-3" }, [['bench', 'Bench'], ['frontSquat', 'Front Squat']].map(([k, label]) => (React.createElement("div", { key: k },
                            React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, label),
                            React.createElement("input", { type: "number", value: p.tm[k], onChange: (e) => setP({ ...p, tm: { ...p.tm, [k]: Number(e.target.value) } }), className: "w-full rounded-sm px-2 py-1.5 font-mono border", style: whiteFieldStyle }))))),
                        React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, "VDOT"),
                        React.createElement("input", { type: "number", value: p.vdot ? Number(p.vdot.toFixed(1)) : '', onChange: (e) => setP({ ...p, vdot: Number(e.target.value) }), className: "w-full rounded-sm px-2 py-1.5 font-mono border", style: whiteFieldStyle })))),
                React.createElement("div", null,
                    React.createElement("div", { className: "text-xs font-mono uppercase tracking-wide mb-1", style: labelStyle }, "Accessory Menus"),
                    React.createElement("p", { className: "text-xs mb-2", style: { color: '#8b9078' } }, "One exercise per line. Each slot moves to the next exercise every pass, so a 3-exercise menu returns every third pass."),
                    [...ACCESSORY_SLOTS.B, ...ACCESSORY_SLOTS.C].map((slot) => (React.createElement("div", { key: slot.key, className: "mb-2" },
                        React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, slot.label),
                        React.createElement("textarea", { rows: 3, value: menuText[slot.key] || '', onChange: (e) => setMenuText({ ...menuText, [slot.key]: e.target.value }), className: "w-full rounded-sm px-2 py-1.5 font-mono border text-sm", style: whiteFieldStyle }))))),
                React.createElement("div", null,
                    React.createElement("div", { className: "text-xs font-mono uppercase tracking-wide mb-1", style: labelStyle }, "Kettlebell Weights"),
                    React.createElement("p", { className: "text-xs mb-2", style: { color: '#8b9078' } }, "Optional. Set a current (S) and next (S+) bell for any kettlebell session. Series swap to S+ in the order 2, 3, 4, 5, then 1 \u2014 one stage per cycle, advanced by High-week RPE like training max. Leave a session's weights at 0 to skip tracking it."),
                    [['ss', 'S&S'], ['qnd', 'Q&D'], ['aa', 'A+A']].map(([key, label]) => {
                        const kb = getKb(p, key);
                        return (React.createElement("div", { key: key, className: "rounded-sm p-2.5 border mb-2", style: { borderColor: '#2c2f26', backgroundColor: '#14161a' } },
                            React.createElement("div", { className: "flex items-center justify-between mb-1.5" },
                                React.createElement("span", { className: "text-xs font-mono", style: { color: '#e7e4d9' } }, label),
                                kb.current > 0 && kb.next > 0 && (React.createElement("span", { className: "text-[10px] font-mono", style: { color: '#8b9078' } },
                                    "Stage ",
                                    kb.stage,
                                    "/",
                                    KB_MAX_STAGE,
                                    " \u00B7 ",
                                    kbPatternText(kb.stage, 5)))),
                            React.createElement("div", { className: "grid grid-cols-2 gap-2" },
                                React.createElement("div", null,
                                    React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, "Current bell"),
                                    React.createElement("input", { type: "number", value: kb.current || '', onChange: (e) => setP({ ...p, kettlebells: { ...p.kettlebells, [key]: { ...kb, current: Number(e.target.value) || 0 } } }), className: "w-full rounded-sm px-2 py-1.5 font-mono border", style: whiteFieldStyle })),
                                React.createElement("div", null,
                                    React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, "Next bell"),
                                    React.createElement("input", { type: "number", value: kb.next || '', onChange: (e) => setP({ ...p, kettlebells: { ...p.kettlebells, [key]: { ...kb, next: Number(e.target.value) || 0 } } }), className: "w-full rounded-sm px-2 py-1.5 font-mono border", style: whiteFieldStyle }))),
                            kb.current > 0 && kb.next > 0 && (React.createElement("div", { className: "mt-2" },
                                React.createElement("span", { className: "text-[10px]", style: { color: '#5a5f4c' } }, "Stage (manual correction)"),
                                React.createElement("select", { value: kb.stage, onChange: (e) => setP({ ...p, kettlebells: { ...p.kettlebells, [key]: { ...kb, stage: Number(e.target.value) } } }), className: "w-full rounded-sm px-2 py-1.5 font-mono border", style: whiteFieldStyle }, [0, 1, 2, 3, 4, 5].map((n) => React.createElement("option", { key: n, value: n },
                                    n,
                                    " \u2014 ",
                                    kbPatternText(n, 5))))))));
                    })),
                React.createElement("div", null,
                    React.createElement("div", { className: "text-xs font-mono uppercase tracking-wide mb-1", style: { color: '#c76b52' } }, "Danger Zone"),
                    !confirmReset ? (React.createElement("button", { onClick: () => setConfirmReset(true), className: "w-full px-3 py-2 rounded-sm text-xs font-mono uppercase tracking-wide border", style: { borderColor: '#a8402f66', color: '#c76b52' } }, "Reset This App's Data")) : (React.createElement("div", { className: "rounded-sm p-3 border", style: { borderColor: '#a8402f66', backgroundColor: '#a8402f14' } },
                        React.createElement("p", { className: "text-xs mb-2", style: { color: '#e7e4d9' } }, "Erases your setup, session history, and training max on this device. Doesn't touch anything on your other installed apps, even if they share this same GitHub Pages domain. Can't be undone."),
                        React.createElement("div", { className: "flex gap-2" },
                            React.createElement("button", { onClick: () => setConfirmReset(false), className: "flex-1 px-3 py-2 rounded-sm text-xs font-mono", style: { color: '#8b9078' } }, "Cancel"),
                            React.createElement("button", { onClick: onReset, className: "flex-1 px-3 py-2 rounded-sm text-xs font-mono", style: { backgroundColor: '#a8402f', color: '#e7e4d9' } }, "Confirm Reset"))))))),
            tab === 'settings' && (React.createElement("div", { className: "flex justify-end gap-2 mt-6" },
                React.createElement("button", { onClick: onClose, className: "px-3 py-2 text-sm font-mono uppercase tracking-wide", style: { color: '#8b9078' } }, "Cancel"),
                React.createElement("button", { onClick: () => onSave({ ...s, accessoryMenus: Object.fromEntries(Object.entries(menuText).map(([k, v]) => [k, v.split('\n').map((x) => x.trim()).filter(Boolean)])) }, p), className: "px-4 py-2 rounded-sm text-sm font-medium", style: { backgroundColor: '#c99a2e', color: '#14161a' } }, "Save"))))));
}
/* ---------- Main App ---------- */
function NovocaineApp() {
    const [loaded, setLoaded] = useState(false);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [profile, setProfile] = useState(DEFAULT_PROFILE);
    const [progress, setProgress] = useState(DEFAULT_PROGRESS);
    const [history, setHistory] = useState([]);
    const [tmHistory, setTmHistory] = useState([]);
    const [needsSetup, setNeedsSetup] = useState(true);
    const [mainView, setMainView] = useState('track'); // 'track' | 'plan'
    const [showSettings, setShowSettings] = useState(false);
    const [rollover, setRollover] = useState(null);
    const [rpeInput, setRpeInput] = useState(6);
    const [noteInput, setNoteInput] = useState('');
    const [accInputs, setAccInputs] = useState({}); // { [slotKey]: { weight, result } }
    const [logging, setLogging] = useState(false);
    const [showTimer, setShowTimer] = useState(false);
    const [saveError, setSaveError] = useState(false);
    useEffect(() => {
        (async () => {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const d = JSON.parse(raw);
                    const loadedProfile = d.profile || DEFAULT_PROFILE;
                    setSettings({ ...DEFAULT_SETTINGS, ...(d.settings || {}), ssSetsWave: DEFAULT_SETTINGS.ssSetsWave, qndRoundsWave: DEFAULT_SETTINGS.qndRoundsWave, aaSetsWave: DEFAULT_SETTINGS.aaSetsWave, exerciseNames: DEFAULT_SETTINGS.exerciseNames, tempoFormat: DEFAULT_SETTINGS.tempoFormat, accessoryScheme: DEFAULT_SETTINGS.accessoryScheme });
                    setProfile({ ...DEFAULT_PROFILE, ...loadedProfile, kettlebells: loadedProfile.kettlebells || DEFAULT_PROFILE.kettlebells });
                    setProgress({ ...DEFAULT_PROGRESS, ...(d.progress || {}) });
                    setHistory(d.history || []);
                    setTmHistory(d.tmHistory || []);
                    setNeedsSetup(false);
                }
            }
            catch (e) { /* no saved state yet */ }
            setLoaded(true);
        })();
    }, []);
    const persist = useCallback((next) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
        catch (e) {
            setSaveError(true);
        }
    }, []);
    const baseList = BASE_LISTS[settings.microcycleLength];
    const passSlots = buildPassSlots(baseList, settings.category);
    const level = WAVE_SEQ[progress.passIndex % 9];
    const currentIdx = progress.sessionIndexInPass;
    const currentBase = baseList[currentIdx];
    const currentSlot = passSlots[currentIdx];
    const isTerminalLiss = currentBase === 'LISS' && currentIdx === baseList.length - 1;
    const travel = progress.travelMode === 'gym' ? 'gym' : null; // anything else (incl. stale values) = home plan
    const basePrescription = travel ? travelPrescriptionFor(currentBase, level, isTerminalLiss, settings, profile, travel) : prescriptionFor(currentBase, level, isTerminalLiss, settings, profile, currentSlot);
    const supp = supplementPrescriptionFor(currentSlot, settings, profile);
    const currentKbType = travel ? null : kbSessionTypeFor(currentBase);
    const currentKbBreakdown = currentKbType ? kbBreakdownFor(currentKbType, level, settings, getKb(profile, currentKbType)) : null;
    const absPass = progress.cycleCount * 9 + progress.passIndex;
    const accRows = !travel && supp && supp.mode === 'accessory' ? accessoryRowsFor(supp.base, level, settings, profile, absPass) : null;
    const travelAccRows = travel && supp && supp.mode === 'accessory' ? travelAccessoryRows(supp.base, level, settings, travel, absPass) : null;
    const travelStrength = travel && supp && supp.mode === 'strength' ? travelStrengthFor(supp, level, travel) : null;
    const swingName = travel ? TRAVEL_MOVES[travel].swing : 'Swings';
    const kbBellLabel = currentKbBreakdown ? currentKbBreakdown.labelForUnit : null;
    const timerPhases = currentBase === 'B' ? buildQndPhases(settings.qndRoundsWave[level], kbBellLabel, swingName)
        : currentBase === 'C' ? buildAaPhases(settings.aaSetsWave[level], kbBellLabel, travel ? 'DB Snatch' : null) : null;
    function changeTravelMode(m) {
        const np = { ...progress, travelMode: m };
        setProgress(np);
        setLogging(false);
        setAccInputs({});
        persist({ settings, profile, progress: np, history, tmHistory });
    }
    function handleSetupComplete({ settings: newSettings, profile: newProfile }) {
        const mergedProfile = { ...newProfile, kettlebells: newProfile.kettlebells || DEFAULT_PROFILE.kettlebells, accessoryLog: newProfile.accessoryLog || {} };
        const initialTm = [{ date: new Date().toISOString(), bench: mergedProfile.tm.bench, frontSquat: mergedProfile.tm.frontSquat }];
        const next = { settings: newSettings, profile: mergedProfile, progress: DEFAULT_PROGRESS, history: [], tmHistory: initialTm };
        setSettings(newSettings);
        setProfile(mergedProfile);
        setProgress(DEFAULT_PROGRESS);
        setHistory([]);
        setTmHistory(initialTm);
        setNeedsSetup(false);
        persist(next);
    }
    function advance(rpe) {
        let loggedProfile = profile;
        let accNote = null;
        if (accRows) {
            const log = { ...(profile.accessoryLog || {}) };
            const parts = [];
            accRows.forEach((r) => {
                const inp = accInputs[r.key] || {};
                const result = Number(inp.result);
                if (!r.name || !result)
                    return;
                const weight = inp.weight !== '' && inp.weight != null ? Number(inp.weight) || 0 : (r.suggest && r.suggest.weight) || 0;
                log[r.name] = { weight, result, rpe: r.scheme.rpe, lo: r.scheme.lo, hi: r.scheme.hi, level, date: new Date().toISOString() };
                parts.push(`${r.name} ${weight > 0 ? `${weight} lb × ` : ''}${result}${r.kind === 'time' ? ' s' : ''}`);
            });
            if (parts.length) {
                loggedProfile = { ...profile, accessoryLog: log };
                accNote = parts.join(' · ');
            }
        }
        const entry = {
            date: new Date().toISOString(), passIndex: progress.passIndex, level,
            base: currentBase, baseHeadline: basePrescription.headline,
            supplement: travelStrength ? travelStrength.name : supp ? supp.name : null, note: travelAccRows ? travelAccRows.map((r) => r.name).join(' · ') : accNote, rpe, alt: travel,
            kbWeight: currentKbBreakdown ? (currentKbBreakdown.hasPlus ? `${currentKbBreakdown.pattern} ${currentKbBreakdown.current}/${currentKbBreakdown.next}` : `${currentKbBreakdown.current}`) : null,
        };
        let nextIdx = currentIdx + 1;
        let nextPass = progress.passIndex;
        let nextCycle = progress.cycleCount;
        let rpeBucketBench = [...(progress.rpeThisCycleBench || [])];
        let rpeBucketSquat = [...(progress.rpeThisCycleSquat || [])];
        let rpeBucketLM = [...(progress.rpeThisCycleLM || [])];
        let rpeBucketThreshold = [...(progress.rpeThisCycleThreshold || [])];
        let rpeBucketEasy = [...(progress.rpeThisCycleEasy || [])];
        let rpeBucketSS = [...(progress.rpeThisCycleSS || [])];
        let rpeBucketQnD = [...(progress.rpeThisCycleQnD || [])];
        let rpeBucketAA = [...(progress.rpeThisCycleAA || [])];
        const countsForProgression = !travel; // alt sessions never feed TM / VDOT / bell progression
        if (countsForProgression) {
            if (level === 'H' && rpe != null && supp && supp.mode === 'strength' && supp.tmKey === 'bench')
                rpeBucketBench.push(rpe);
            if (level === 'H' && rpe != null && supp && supp.mode === 'strength' && supp.tmKey === 'frontSquat')
                rpeBucketSquat.push(rpe);
            if ((level === 'L' || level === 'M') && rpe != null)
                rpeBucketLM.push(rpe);
            if (level === 'H' && rpe != null && supp && supp.mode === 'endurance' && supp.zone === 'threshold')
                rpeBucketThreshold.push(rpe);
            if (level === 'H' && rpe != null && supp && supp.mode === 'endurance' && supp.zone === 'easy')
                rpeBucketEasy.push(rpe);
            if (level === 'H' && rpe != null && currentKbType === 'ss')
                rpeBucketSS.push(rpe);
            if (level === 'H' && rpe != null && currentKbType === 'qnd')
                rpeBucketQnD.push(rpe);
            if (level === 'H' && rpe != null && currentKbType === 'aa')
                rpeBucketAA.push(rpe);
        }
        let triggerRollover = null;
        if (nextIdx >= baseList.length) {
            nextIdx = 0;
            nextPass = (progress.passIndex + 1) % 9;
            if (nextPass === 0) {
                nextCycle += 1;
                const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
                triggerRollover = {
                    avgBench: avg(rpeBucketBench), avgSquat: avg(rpeBucketSquat),
                    lmSuggest: rpeBucketLM.some((r) => r <= 5),
                    avgThreshold: avg(rpeBucketThreshold), avgEasy: avg(rpeBucketEasy),
                    avgSS: avg(rpeBucketSS), avgQnD: avg(rpeBucketQnD), avgAA: avg(rpeBucketAA),
                };
                rpeBucketBench = [];
                rpeBucketSquat = [];
                rpeBucketLM = [];
                rpeBucketThreshold = [];
                rpeBucketEasy = [];
                rpeBucketSS = [];
                rpeBucketQnD = [];
                rpeBucketAA = [];
            }
        }
        const newProgress = {
            passIndex: nextPass, sessionIndexInPass: nextIdx, cycleCount: nextCycle,
            rpeThisCycleBench: rpeBucketBench, rpeThisCycleSquat: rpeBucketSquat, rpeThisCycleLM: rpeBucketLM,
            rpeThisCycleThreshold: rpeBucketThreshold, rpeThisCycleEasy: rpeBucketEasy,
            rpeThisCycleSS: rpeBucketSS, rpeThisCycleQnD: rpeBucketQnD, rpeThisCycleAA: rpeBucketAA,
            travelMode: travel,
        };
        const newHistory = [entry, ...history].slice(0, 500);
        setProgress(newProgress);
        setHistory(newHistory);
        setLogging(false);
        setNoteInput('');
        setAccInputs({});
        if (loggedProfile !== profile)
            setProfile(loggedProfile);
        persist({ settings, profile: loggedProfile, progress: newProgress, history: newHistory, tmHistory });
        if (triggerRollover != null)
            setRollover(triggerRollover);
    }
    function skipSession() {
        advance(null);
    }
    function applyRollover(benchRows, squatRows, vdotPoints, kbDelta) {
        const nextProfile = {
            ...profile,
            tm: { bench: stepTmRows(profile.tm.bench, benchRows), frontSquat: stepTmRows(profile.tm.frontSquat, squatRows) },
            vdot: profile.vdot ? Math.max(0, profile.vdot + vdotPoints) : profile.vdot,
            kettlebells: applyKbDelta(profile.kettlebells, kbDelta, settings),
        };
        const nextTmHistory = [...tmHistory, { date: new Date().toISOString(), bench: nextProfile.tm.bench, frontSquat: nextProfile.tm.frontSquat }];
        setProfile(nextProfile);
        setTmHistory(nextTmHistory);
        persist({ settings, profile: nextProfile, progress, history, tmHistory: nextTmHistory });
        setRollover(null);
    }
    if (!loaded)
        return React.createElement("div", { className: "min-h-screen bg-[#14161a]" });
    return (React.createElement("div", { className: "min-h-screen bg-[#14161a] text-[#e7e4d9]", style: { fontFamily: "'Inter', system-ui, sans-serif" } },
        React.createElement("style", null, `
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');
        .font-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.01em; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `),
        React.createElement("div", { className: "max-w-md mx-auto px-5 py-8" },
            React.createElement("div", { className: "flex items-center justify-between mb-8" },
                React.createElement("div", { className: "flex items-center gap-2" },
                    React.createElement("span", { className: "font-display text-lg tracking-wide" }, "NOVOCAINE")),
                !needsSetup && (React.createElement("button", { onClick: () => setShowSettings(true) },
                    React.createElement(SettingsIcon, { size: 18, className: "text-[#8b9078]" })))),
            needsSetup ? (React.createElement(Setup, { onComplete: handleSetupComplete })) : (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "flex gap-1 mb-5 border rounded-sm p-1 w-fit", style: { borderColor: '#2c2f26' } }, [['track', 'Track'], ['plan', 'Plan']].map(([id, label]) => (React.createElement("button", { key: id, onClick: () => setMainView(id), className: "px-3 py-1.5 text-xs font-mono rounded-sm", style: mainView === id ? { backgroundColor: '#c99a2e', color: '#14161a' } : { color: '#8b9078' } }, label)))),
                React.createElement("div", { className: "flex items-center gap-2 mb-5 -mt-2" },
                    React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest", style: { color: travel ? '#c99a2e' : '#8b9078' } }, "Travel Mode"),
                    React.createElement("div", { className: "flex gap-1 border rounded-sm p-0.5", style: { borderColor: travel ? '#c99a2e66' : '#2c2f26' } }, [[null, 'Off'], ['gym', 'Hotel gym']].map(([id, label]) => (React.createElement("button", { key: label, onClick: () => changeTravelMode(id), className: "px-2 py-1 text-[11px] font-mono rounded-sm", style: travel === id ? { backgroundColor: id ? '#c99a2e' : '#2c2f26', color: id ? '#14161a' : '#e7e4d9' } : { color: '#8b9078' } }, label))))),
                mainView === 'plan' ? (React.createElement(PlanTab, { settings: settings, profile: profile, progress: progress, baseList: baseList, passSlots: passSlots })) : (React.createElement("div", { className: "space-y-6" },
                    React.createElement(CycleTrack, { passIndex: progress.passIndex, sessionIndexInPass: currentIdx, baseList: baseList }),
                    React.createElement("div", { className: "border border-[#2c2f26] rounded-sm p-5", style: { background: `linear-gradient(135deg, ${BASE_INFO[currentBase].color}14, transparent)` } },
                        React.createElement("div", { className: "flex items-center justify-between mb-3" },
                            React.createElement(Badge, { color: BASE_INFO[currentBase].color }, BASE_INFO[currentBase].kind),
                            React.createElement(LevelChip, { level: level })),
                        travel && (React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest mb-2", style: { color: '#c99a2e' } },
                            "Travel alt \u00B7 ",
                            TRAVEL_MODES[travel],
                            " \u00B7 RPE not used for progression")),
                        React.createElement("h2", { className: "font-display text-2xl mb-0.5" }, BASE_INFO[currentBase].name),
                        React.createElement("p", { className: "text-xs text-[#8b9078] mb-4" }, BASE_INFO[currentBase].full),
                        React.createElement("div", { className: "font-mono text-3xl text-[#c99a2e] mb-1" }, basePrescription.headline),
                        currentKbBreakdown && (React.createElement("div", { className: "font-mono text-sm mb-1", style: { color: '#c99a2e' } }, kbLineFor(currentKbBreakdown, currentKbType))),
                        React.createElement("p", { className: "text-sm text-[#8b9078] mb-4" }, basePrescription.detail),
                        currentBase === 'A' && (React.createElement(SsSetTracker, { key: `ss-${progress.passIndex}-${currentIdx}-${travel || 'home'}`, totalSets: settings.ssSetsWave[level], bellFor: kbBellLabel, swingName: swingName, getupName: travel ? TRAVEL_MOVES[travel].getup : 'Get-Ups' })),
                        timerPhases && (React.createElement("div", { className: "border-t pt-3 mt-1", style: { borderColor: '#2c2f26' } },
                            React.createElement("button", { onClick: () => setShowTimer(true), className: "w-full flex items-center justify-center gap-1.5 rounded-sm py-2.5 text-sm font-medium border", style: { borderColor: '#c99a2e55', color: '#c99a2e' } },
                                React.createElement(TimerIcon, { size: 15 }),
                                " Start Set Timer"))),
                        supp && (React.createElement("div", { className: "border-t border-[#2c2f26] pt-3 mt-1" },
                            React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8b9078] mb-1" },
                                "Supplement \u2014 ",
                                supp.mode === 'endurance' ? 'Endurance' : 'Strength',
                                " ",
                                currentSlot.subLetter),
                            React.createElement("div", { className: "text-sm text-[#e7e4d9]" }, travelStrength ? travelStrength.name : supp.name),
                            travelStrength ? (React.createElement(React.Fragment, null,
                                React.createElement("div", { className: "font-mono text-sm text-[#c99a2e] mt-0.5" },
                                    travelStrength.sets,
                                    "\u00D7",
                                    travelStrength.reps,
                                    " @ RPE ",
                                    travelStrength.rpe),
                                React.createElement("div", { className: "text-xs text-[#8b9078]" },
                                    "Choose the variation or load that makes the last rep feel like RPE ",
                                    travelStrength.rpe,
                                    "."),
                                travelStrength.pullup && (React.createElement("div", { className: "mt-2 pt-2 border-t border-[#2c2f2680]" },
                                    React.createElement("div", { className: "font-mono text-sm text-[#c99a2e]" }, travelStrength.pullup))))) : travelAccRows ? (React.createElement("div", { style: { marginTop: 4 } }, travelAccRows.map((row) => (React.createElement("div", { key: row.key, style: { borderTop: '1px solid #2c2f2680', paddingTop: 8, marginTop: 8 } },
                                React.createElement("div", { style: { fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8b9078' } }, row.label),
                                React.createElement("div", { style: { fontSize: 14, color: '#e7e4d9' } }, row.name),
                                React.createElement("div", { style: { fontFamily: 'monospace', fontSize: 14, color: '#c99a2e' } }, accessorySchemeText(row.kind, row.scheme))))))) : supp.mode === 'strength' ? (React.createElement(React.Fragment, null,
                                React.createElement("div", { className: "font-mono text-sm text-[#c99a2e] mt-0.5" }, profile.tm[supp.tmKey]
                                    ? `${settings.strengthScheme[level].sets}×${settings.strengthScheme[level].reps} @ ${tmTableLookup(profile.tm[supp.tmKey], settings.strengthScheme[level].pct)} (${settings.strengthScheme[level].pct}% TM)`
                                    : 'Set training max in Settings'),
                                supp.includesPullup && (React.createElement("div", { className: "mt-2 pt-2 border-t border-[#2c2f2680]" },
                                    React.createElement("div", { className: "text-sm text-[#e7e4d9]" }, "Weighted Pull-Up"),
                                    React.createElement("div", { className: "font-mono text-sm text-[#c99a2e] mt-0.5" }, pullupLadderText(level)))))) : supp.mode === 'accessory' && accRows ? (React.createElement("div", { style: { marginTop: 4 } }, accRows.map((row) => {
                                const inp = accInputs[row.key] || { weight: '', result: '' };
                                const setInp = (patch) => setAccInputs({ ...accInputs, [row.key]: { ...inp, ...patch } });
                                const fieldStyle = { backgroundColor: '#ffffff', color: '#000000', border: '1px solid #2c2f26', borderRadius: 3, padding: '6px 8px', fontFamily: 'monospace', fontSize: 14, width: '100%' };
                                return (React.createElement("div", { key: row.key, style: { borderTop: '1px solid #2c2f2680', paddingTop: 8, marginTop: 8 } },
                                    React.createElement("div", { style: { fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8b9078' } }, row.label),
                                    React.createElement("div", { style: { fontSize: 14, color: '#e7e4d9' } }, row.name || 'Add exercises in Settings'),
                                    row.name && (React.createElement(React.Fragment, null,
                                        React.createElement("div", { style: { fontFamily: 'monospace', fontSize: 14, color: '#c99a2e' } }, accessorySchemeText(row.kind, row.scheme)),
                                        React.createElement("div", { style: { fontSize: 12, color: '#8b9078' } }, row.suggest.text),
                                        React.createElement("div", { style: { display: 'flex', gap: 8, marginTop: 6 } },
                                            React.createElement("input", { type: "number", inputMode: "decimal", value: inp.weight, onChange: (e) => setInp({ weight: e.target.value }), placeholder: row.suggest.weight != null ? `lb (${row.suggest.weight})` : 'lb', style: fieldStyle }),
                                            React.createElement("input", { type: "number", inputMode: "numeric", value: inp.result, onChange: (e) => setInp({ result: e.target.value }), placeholder: row.kind === 'time' ? 'last-set sec' : 'last-set reps', style: fieldStyle }))))));
                            }))) : (React.createElement("div", { className: "font-mono text-sm text-[#c99a2e] mt-0.5" },
                                (() => {
                                    const lookupVdot = supp.zone === 'threshold' ? profile.vdot - 1 : profile.vdot;
                                    const p = paceForZone(lookupVdot, supp.zone);
                                    if (!p)
                                        return 'Set VDOT in Settings';
                                    const label = `${p.pace} (${p.mph} mph treadmill @1%)`;
                                    return supp.zone === 'easy' ? `Easy pace, RPE 3–4 · ${label}` : label;
                                })(),
                                supp.zone === 'threshold' && tempoFormatFor(level, settings) && (React.createElement("div", { style: { color: '#e7e4d9', marginTop: 2 } },
                                    tempoFormatFor(level, settings).text,
                                    " \u00B7 ",
                                    tempoFormatFor(level, settings).total,
                                    " min at threshold")))))),
                        !logging ? (React.createElement("div", { className: "flex gap-2 mt-5" },
                            React.createElement("button", { onClick: () => setLogging(true), className: "flex-1 flex items-center justify-center gap-1.5 bg-[#c99a2e] text-[#14161a] rounded-sm py-2.5 text-sm font-medium" },
                                React.createElement(Check, { size: 15 }),
                                " Log Complete"),
                            React.createElement("button", { onClick: skipSession, className: "px-3 border border-[#2c2f26] rounded-sm text-[#8b9078]" },
                                React.createElement(SkipForward, { size: 16 })))) : (React.createElement("div", { className: "mt-5 border-t border-[#2c2f26] pt-4" },
                            React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8b9078] mb-2" },
                                "RPE \u2014 ",
                                rpeInput),
                            React.createElement("input", { type: "range", min: 1, max: 10, value: rpeInput, onChange: (e) => setRpeInput(Number(e.target.value)), className: "w-full accent-[#c99a2e]" }),
                            React.createElement("div", { className: "flex gap-2 mt-3" },
                                React.createElement("button", { onClick: () => advance(rpeInput), className: "flex-1 bg-[#c99a2e] text-[#14161a] rounded-sm py-2.5 text-sm font-medium" }, "Save"),
                                React.createElement("button", { onClick: () => setLogging(false), className: "px-4 border border-[#2c2f26] rounded-sm text-[#8b9078] text-sm" }, "Cancel"))))),
                    history.length > 0 && (React.createElement("div", null,
                        React.createElement("div", { className: "text-[10px] font-mono uppercase tracking-widest text-[#8b9078] mb-2" }, "History"),
                        React.createElement("div", { className: "space-y-1.5 max-h-64 overflow-y-auto" }, history.slice(0, 20).map((h, i) => (React.createElement("div", { key: i, className: "border-b border-[#2c2f26] pb-1.5" },
                            React.createElement("div", { className: "flex items-center justify-between text-xs" },
                                React.createElement("div", { className: "flex items-center gap-2" },
                                    React.createElement(Badge, { color: BASE_INFO[h.base].color }, BASE_INFO[h.base].name),
                                    React.createElement("span", { className: "text-[#8b9078]" }, new Date(h.date).toLocaleDateString())),
                                React.createElement("span", { className: "font-mono text-[#5a5f4c]" },
                                    h.alt ? `${TRAVEL_MODES[h.alt]} alt · ` : '',
                                    h.rpe != null ? `RPE ${h.rpe}` : 'skipped',
                                    h.kbWeight ? ` · ${h.kbWeight}` : '')),
                            h.note && React.createElement("div", { className: "text-[11px] text-[#8b9078] mt-1 pl-0.5" }, h.note))))))),
                    saveError && React.createElement("p", { className: "text-xs text-[#a8402f]" }, "Couldn't save \u2014 your progress may not persist.")))))),
        showSettings && (React.createElement(SettingsPanel, { settings: settings, profile: profile, tmHistory: tmHistory, onClose: () => setShowSettings(false), onSave: (s, p) => {
                const nextTmHistory = [...tmHistory, { date: new Date().toISOString(), bench: p.tm.bench, frontSquat: p.tm.frontSquat }];
                setSettings(s);
                setProfile(p);
                setTmHistory(nextTmHistory);
                setShowSettings(false);
                persist({ settings: s, profile: p, progress, history, tmHistory: nextTmHistory });
            }, onReset: async () => {
                try {
                    localStorage.removeItem(STORAGE_KEY);
                }
                catch (e) { /* ignore */ }
                setSettings(DEFAULT_SETTINGS);
                setProfile(DEFAULT_PROFILE);
                setProgress(DEFAULT_PROGRESS);
                setHistory([]);
                setTmHistory([]);
                setNeedsSetup(true);
                setShowSettings(false);
            } })),
        rollover != null && (React.createElement(RolloverModal, { avgBench: rollover.avgBench, avgSquat: rollover.avgSquat, lmSuggest: rollover.lmSuggest, avgThreshold: rollover.avgThreshold, avgEasy: rollover.avgEasy, avgSS: rollover.avgSS, avgQnD: rollover.avgQnD, avgAA: rollover.avgAA, category: settings.category, currentTm: profile.tm, currentVdot: profile.vdot, kettlebells: profile.kettlebells, settings: settings, onApply: applyRollover, onDismiss: () => setRollover(null) })),
        showTimer && timerPhases && (React.createElement(IntervalTimer, { title: BASE_INFO[currentBase].name, phases: timerPhases, onClose: () => setShowTimer(false) }))));
}
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(NovocaineApp));
