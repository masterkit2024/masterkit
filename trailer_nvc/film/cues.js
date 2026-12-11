// All timing in one place (trailer seconds). mix.py reads the same numbers from media/cues.json (written by edl.py).
export const CUT = {
  city: 3.2, lab: 10.0, labB: 16.6, labC: 21.2, street: 25.8, dark: 30.6, eyeWide: 34.6, eyeClose: 37.0, factory: 42.6,
  mDrones: 45.6, mBridge: 47.2, mMush: 48.5, mRun: 49.8, hangar: 51.0,
  roof: 67.9, roofB: 70.0, roofC: 73.6, aRun: 76.3, aGrok: 79.5, aSky1: 83.2, aSky2: 86.4, aQuick: 89.6, aCanyon: 94.9, aJump: 98.6, black: 102.2,
  forest: 103.4, fTwo: 109.4, fClose: 118.2, fBoom: 120.5, title: 123.4, end: 130.4,
};
// hangar: the seven spotlight clicks, then the wide shot, then the neuro-link flash
export const HIT = { clicks: [53.2, 55.32, 57.44, 58.5, 59.55, 60.6, 61.13], wide: 61.67, link: 63.78, eyeOpen: 35.0, forestBoom: 120.7, boomRun: 77.3, wassup: 80.6 };
// voice line start times (trailer seconds)
export const VO = { N1: 3.8, N2: 11.4, N3: 21.5, N4: 26.4, N5: 30.7, A1: 37.3, P1: 70.2, R1: 73.35, R2: 80.6, R3: 104.6, C1: 109.6, C2: 113.4, R4: 118.4, R5: 122.2 };
