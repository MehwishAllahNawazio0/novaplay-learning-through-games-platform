'use strict';
// Each difference: [x1, y1, x2, y2, clue] on a 1344 x 756 picture.
const LEVELS = [
  { id: 'kitchen', title: 'The Busy Kitchen', diffs: [
    [60,175,200,320,'Fridge magnets changed'], [244,389,406,508,'A fruit bowl appeared'], [796,357,868,437,'The kettle changed colour'],
    [941,305,1013,386,'Yellow flowers disappeared'], [755,455,819,588,'An extra towel is hanging']] },
  { id: 'park', title: 'A Day in the Park', diffs: [
    [797,54,885,148,'The kite flew away'], [968,354,1069,418,'The slide changed colour'], [911,454,978,542,'A dustbin appeared'],
    [670,580,875,669,'More pigeons arrived'], [928,584,980,625,'Another bird appeared']] },
  { id: 'library', title: 'The Quiet Library', diffs: [
    [302,320,352,422,'A globe appeared'], [590,395,673,449,'A book is open on the middle table'], [913,501,1085,547,'A book is open on the front table'],
    [1101,445,1159,518,'The mug became a pencil holder'], [1036,366,1136,430,'The lamp changed colour'], [1190,380,1325,498,'A book trolley appeared']] },
  { id: 'market', title: 'The Fruit Market', diffs: [
    [840,112,1060,172,'Bags appeared on the shelf'], [659,244,906,324,'Pineapples became bananas'], [528,332,723,424,'Oranges became green apples'],
    [413,543,623,745,'The watermelons are gone'], [802,501,979,717,'Red baskets appeared'], [1051,386,1192,644,'An extra trolley appeared']] },
  { id: 'farm', title: 'Life on the Farm', diffs: [
    [106,478,425,615,'The tractor became hay bales'], [744,391,831,444,'The wagon changed colour'], [998,464,1104,538,'The cow is different'],
    [526,525,726,713,'A wheelbarrow and tools appeared'], [1044,612,1186,700,'An extra sheep arrived'], [798,676,913,738,'The white hens left']] },
  { id: 'garden', title: 'The Secret Garden', diffs: [
    [1180,235,1310,318,'The hose changed colour'], [1211,319,1344,475,'The yellow flower pot is gone'], [395,495,510,565,'The flowers changed colour'],
    [356,585,445,715,'A small pot appeared'], [911,495,1134,752,'A watering can appeared'], [1215,650,1315,751,'Cutters appeared']] },
  { id: 'lab', title: 'The Science Lab', diffs: [
    [1215,234,1285,416,'A skeleton model appeared'], [973,411,1101,627,'An extra microscope appeared'], [685,500,805,602,'Test tube colours changed'],
    [890,500,960,586,'The blue liquid is gone'], [918,385,960,440,'The flame went out'], [978,392,1018,440,'A thin rod appeared'],
    [1234,600,1344,756,'A stool is missing']] },
  { id: 'beach', title: 'Sunny Beach', diffs: [
    [902,172,1248,265,'The umbrella changed colour'], [428,278,514,313,'Another boat arrived'], [159,374,250,451,'The towel on the chair is gone'],
    [263,442,356,487,'The blue cloth is gone'], [489,453,577,536,'A beach ball appeared'], [986,453,1085,548,'The cool box became a bag'],
    [262,529,338,600,'The bucket changed colour'], [778,629,826,670,'A new shell near the middle'], [866,670,923,708,'Another new shell'],
    [1010,675,1058,718,'A small shell on the right']] }
];
