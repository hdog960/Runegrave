const carving = (stone, body, glow, ...profiles) => ({ stone, body, glow,
    rows: profiles.map(half => half + [...half.slice(0, -1)].reverse().join('')) });
export const ELITE_BOSS_ART = {
    'flint-marshal': carving('#38313a', '#806351', '#f0cbaa', '..t.....', '..ts...s', '...ts.ss', '...sctsf', '..sccffc', '..sctcfc', '.scccfcc', 'sccsctcc', 'sctcctcc', '.ssscccc', '...scccs', '...sss.s'),
    'mound-mother': carving('#3d373f', '#796261', '#e7bfc3', '..s..t.t', '..st.tst', '...stctf', '...sctfc', '..sccffc', '.sccctcc', 'sccccctc', 'scctcccc', 'sctccccc', 'scsccccc', '.ssccccc', '...sssss'),
    'forge-acolyte': carving('#3c3434', '#8f6250', '#f9c48b', '..t....t', '..st..tt', '...stcts', '...scttf', '..sctfcs', '..sccfct', '.sctccct', 'stccctct', 'scccctct', '.sctcccs', '...scccs', '..sss..s'),
    'chimney-crown': carving('#383940', '#705b60', '#e7bb9e', 't..t...t', 'st.st.tt', '.st.sttt', '..stccts', '...sctff', '..sctfcc', '.sccfctc', 'scccctct', 'sccccctf', 'sccccctc', '.scccccs', '..sss...'),
    'ice-vesper': carving('#344750', '#67878d', '#edf3e1', '...t...t', '..tft.st', '...t.tct', '..stctff', '.sctfctc', 'sftccctf', 'sccctcct', '.sccccct', '..stccct', '...sctcc', '...scccs', '..sss...'),
    'north-lantern': carving('#344d62', '#688595', '#d9f4f1', '..t.....', '..st..tt', '...sttft', '...sctfc', '..sctffc', '..sccfct', '.stccctc', 'sctcftft', 'sctffttt', '.sccctfc', '...scccs', '...sss..'),
    'river-confessor': carving('#344147', '#5c7380', '#dbd9df', '...t...t', '..st...t', '..sct.tt', '...sccsf', '...sctfc', '..scctfc', '.sctcctc', 'stcccfcc', 'sccccftc', 'sctcctcc', '.sscccct', '...sssss'),
    'wake-prior': carving('#473a4f', '#7c6586', '#f1c7df', '......tt', '.....tft', '....tftf', '...stcfc', '..stcfcc', '..sccfcc', '.sctcctc', 'sccccctf', 'sctccctc', 'scctcccc', '.scctccc', '..ssss.s'),
    'spear-luminant': carving('#594a45', '#9b8364', '#fff0bc', '..s.....', '..st...t', '..stt.tt', '...scttf', '...sctfc', '..sctfcc', '.sccctcc', 'tcccftcc', 'stcctttt', '.sctccfc', '...scccs', '..sss...'),
    'golden-liegeman': carving('#564b40', '#927050', '#f1d891', 't...s..t', 'st.st.tt', '.ssttctt', '..sccccf', '..sctffc', '..sccctf', '.sccctct', 'stccctcc', 'scccctct', '.sccctcs', '...scccs', '...sss..'),
    'judges-celestial': carving('#554c5c', '#81738f', '#f5e3c8', 't......t', '.t....tt', '..t..tft', '..ststfc', '...stffc', '..sccfcf', '.sctccct', 'stcccfct', 'sctctftt', 'sccccfcc', '.scccccs', '..sss...'),
    'lamp-regent': carving('#534c49', '#9a7961', '#f8e4ba', '..t.t..t', '..ststtt', '...stctt', '...stccf', '..stcftc', '..sccfct', '.sccctcf', 'sccctctf', 'sctccctt', '.scccctc', '...scccs', '..sss...'),
    'harbor-bishop': carving('#414851', '#657e7b', '#eadbbb', '...t...t', '..st...t', '..sst.tt', '..sctctf', '...scffc', '..sccfct', '.sctccct', 'sctcctcc', 'stcccfcc', 'sccctccc', '.sccccct', '..sss...'),
    'drowned-bailiff': carving('#374b51', '#69818c', '#e4e3c9', 't..s....', 'ts.sc..t', 'stssc.st', '.scccsff', '..sccccf', '..sctfct', '.sctcccc', 'scccctcf', 'sctccctc', 'sccccccc', '.scctccc', '..ss.sss'),
    'gullet-matron': carving('#374340', '#657b62', '#d8e8af', 's......t', 'sc....tt', '.sccstct', '..ssctcf', '...sctfc', '..sccfct', '.sctcccc', 'scccctcc', 'sctcccfc', '.sctcccc', '...scccs', '...ss.ss'),
    'venom-bailiff': carving('#354746', '#617973', '#caddb4', '...s...t', '...st..t', '..sctsts', '..scttcf', '...sctcf', '..sccfct', '.sccttcc', 'scccctcc', 'sctccctc', '.sctcccc', '...scccs', '...ss...'),
    'heart-surgeon': carving('#3e4b48', '#6f8875', '#e0eac2', '..t...tt', '..st..tf', '...sttct', '...sctcf', '..sctffc', '..sccfct', '.sctcccf', 'stctctct', 'sctccctc', 'scsccccc', '.sscccct', '...sssss'),
    'coiled-margrave': carving('#3a4642', '#687a66', '#dce8b0', 's......t', 'scs...tt', '.scs.stt', '..ssctcf', '...sccfc', '..sccfct', '.sccctcc', 'sctcctcc', 'stccctfc', 'sctcctcc', '.scccctc', '..ss.sss')
};
