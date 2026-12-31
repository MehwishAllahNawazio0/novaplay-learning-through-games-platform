/* ==========================================================
   NOVAPLAY — Library data
   Sirf yahan paths / titles / grades change karein.
   Grade ids: prek, k, 1, 2, 3, 4, 5, 6  (6 = "6+")
   ========================================================== */
window.NV_DATA = {
  gradeOrder: ['prek', 'k', '1', '2', '3', '4', '5', '6'],

  games: [
    { id: 'make-snowman',  title: 'Make a Snowman', img: './public/images/games/make_snowman.webp',  from: 'prek', to: '5', free: true, href: 'games/make-snowman/' },
    { id: 'blocky-blast',  title: 'Blocky Blast',   img: './public/images/games/blocky_blast.jfif',  from: 'k',    to: '6', free: true, href: 'games/blocky-blast/' },
    { id: 'bubble-buster', title: 'Bubble Buster',  img: './public/images/games/bubble-buster.jfif', from: 'prek', to: '6', free: true, href: 'games/bubble-buster/' },
    { id: 'arithmetica',   title: 'Arithmetica',    img: './public/images/games/arithmetica.jfif',   from: '2',    to: '6', free: true, href: 'games/arithmetica/' },
    { id: 'tingly-bubble', title: 'Tingly Bubble',  img: './public/images/games/tingly-bubble.jfif', from: 'k',    to: '4', free: true, href: 'games/tingly-bubble/' },
    { id: 'let-me-grow',   title: 'Let Me Grow',    img: './public/images/games/let_me_grow.jfif',   from: '1',    to: '5', free: true, href: 'games/let-me-grow/' }
  ],

  /* Pehli 5 = upar wali row, baqi 5 = neeche wali row */
  grades: [
    { id: 'all',  label: 'All Games',    img: './public/images/games/all_games.png' },
     { id: '1',    label: 'Grade 1',      img: './public/images/games/pre_K.png' },
    { id: 'prek', label: 'Pre-K',        img: './public/images/games/class_K.png' },
    { id: 'k',    label: 'Kindergarten', img: './public/images/games/grade_one.png' },
     { id: '1',    label: 'Grade 1',      img: './public/images/games/grade_two.png' },
    { id: '2',    label: 'Grade 2',      img: './public/images/games/grade_three.png' },
    { id: '3',    label: 'Grade 3',      img: './public/images/games/grade_four.png' },
    { id: '4',    label: 'Grade 4',      img: './public/images/games/grade_five.png' },
    { id: '5',    label: 'Grade 5',      img: './public/images/games/grade_six.png' },
    { id: '6',    label: 'Grade 6+',     img: './public/images/games/printable.png' },
  ]
};



