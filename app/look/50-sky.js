// The four skies, the air and the finish live in the game's own script
// (WATCH_SKY, AIR, CINEMATIC_LOOK). These are their switches.
LOOK.sky={switches:SKY_SWITCH,table:WATCH_SKY,now:SKY_NOW,turn:SKY_TURN,air:AIR,fill:skyFill,uniforms:auroraUniforms};
LOOK.report=LOOK.report||{};
LOOK.report.sky={watches:Object.keys(WATCH_SKY)};
