const CHAMBERS = [
    { title: 'BANK OF GJÖLL', rune: 'ᛚ', strength: 1, waves: [['river-wight', 'river-wight', 'bone-stalker']] },
    { title: 'THE DEBTORS’ STAIRS', rune: 'ᚾ', strength: 2, waves: [['oath-collector', 'mire-slinger']] },
    { title: 'PIER OF THE UNBURIED', rune: 'ᛏ', strength: 2, waves: [['river-wight', 'oath-collector'], ['cairn-crow']] },
    { title: 'THE WEEPING LOOM', rune: 'ᛇ', strength: 2, waves: [['lament-weaver', 'ash-hound', 'shard-husk']] },
    { title: 'OATH STONES', rune: 'ᛃ', strength: 2, waves: [['oath-collector', 'river-wight'], ['lament-weaver']] },
    { title: 'SALT AND MARROW', rune: 'ᛒ', strength: 3, waves: [['river-wight', 'mist-binder'], ['oath-collector']] },
    { title: 'HALL OF PETITIONERS', rune: 'ᛞ', strength: 2, waves: [['lament-weaver', 'tarn-warden'], ['river-wight']] },
    { title: 'THE LAST FERRY', rune: 'ᛟ', strength: 3, waves: [['oath-collector', 'lantern-deer'], ['lament-weaver']] },
    { title: 'THE PALE LANTERNS', rune: 'ᚲ', strength: 3, waves: [['river-wight', 'lament-weaver'], ['river-wight', 'cairn-crow']] },
    { title: 'THE CUT THREAD', rune: 'ᚺ', strength: 3, waves: [['oath-collector', 'briar-boar'], ['river-wight', 'cairn-crow']] }
];
export const HEL_CHAMBERS = CHAMBERS.map((room, index) => ({
    ...room, id: `hel-${index + 1}`, family: index % 2 === 0 ? 'FATE' : 'SPIRIT', accent: index % 2 === 0 ? '#c8a6da' : '#96c5c2', artBaseId: index % 2 === 0 ? 'fs-21' : 'fs-16'
}));
const SHORE = [
    { title: 'THE SUNKEN LANDING', rune: 'ᛚ', strength: 1, waves: [['drowned-rower', 'brine-vesper']] },
    { title: 'THE WET TALLY', rune: 'ᚾ', strength: 1, waves: [['tally-keeper', 'river-wight']] },
    { title: 'OARS OF THE LOST', rune: 'ᚱ', strength: 2, waves: [['drowned-rower', 'river-wight'], ['brine-vesper']] },
    { title: 'BENEATH THE QUAY', rune: 'ᚢ', strength: 2, waves: [['brine-vesper', 'brine-vesper'], ['oath-collector']] },
    { title: 'THE OATH POST', rune: 'ᛏ', strength: 2, waves: [['tally-keeper', 'drowned-rower'], ['brine-vesper']] },
    { title: 'THE DEAD EDDY', rune: 'ᛁ', strength: 2, waves: [['tally-keeper', 'lament-weaver'], ['river-wight']] },
    { title: 'LANTERN IN THE REEDS', rune: 'ᛇ', strength: 3, waves: [['brine-vesper', 'lament-weaver'], ['drowned-rower']] },
    { title: 'CHAINS IN THE SAND', rune: 'ᚲ', strength: 2, waves: [['oath-collector', 'tally-keeper'], ['river-wight', 'brine-vesper']] },
    { title: 'THE BROKEN OAR', rune: 'ᚺ', strength: 3, waves: [['drowned-rower', 'brine-vesper'], ['drowned-rower', 'river-wight']] },
    { title: 'STEPS TO THE TALLY STONE', rune: 'ᛞ', strength: 3, waves: [['tally-keeper', 'brine-vesper'], ['oath-collector', 'brine-vesper']] }
];
export const NASTROND_CHAMBERS = SHORE.map((room, index) => ({
    ...room, id: `shore-${index + 1}`, family: 'SPIRIT', accent: '#c6aedb'
}));
const ECHO_CHAMBERS = [
    { title: 'GUARDS OF THE LAST NAME', rune: 'ᛏ', strength: 2, waves: [['unseated-judge', 'wake-moth']] },
    { title: 'PALLBEARERS’ ROAD', rune: 'ᛟ', strength: 2, waves: [['oarless-dead', 'grave-stitcher']] },
    { title: 'THE UNWRITTEN VERSE', rune: 'ᚺ', strength: 2, waves: [['hollow-skald', 'wake-moth'], ['grave-stitcher']] },
    { title: 'COURT OF ECHOES', rune: 'ᚾ', strength: 3, waves: [['grave-stitcher', 'seam-rider'], ['unseated-judge']] },
    { title: 'THREADS ON THE WATER', rune: 'ᛚ', strength: 3, waves: [['seam-rider', 'wake-moth'], ['oarless-dead', 'grave-stitcher']] },
    { title: 'THE DROWNED CHOIR', rune: 'ᛞ', strength: 3, waves: [['hollow-skald', 'oarless-dead'], ['wake-moth', 'unseated-judge']] },
    { title: 'WAKE AT THE LAST OAR', rune: 'ᛜ', strength: 3, waves: [['seam-rider', 'oarless-dead'], ['hollow-skald']] }
];
export const HEL_ECHO_CHAMBERS = ECHO_CHAMBERS.map((room, index) => ({
    ...room, id: `hel-echo-${index + 1}`, family: 'SPIRIT', accent: '#ccb6dc', artBaseId: 'fs-16'
}));
