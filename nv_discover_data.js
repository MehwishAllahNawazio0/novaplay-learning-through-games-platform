/* ==========================================================
   NOVAPLAY — Discover More Games (data)
   Row 1: Rainbow Sort, Little Animal Count, Make a Snowman, Blocky Blast, Little Detective Mystery
   Row 2: Number Train, Phonics Pop, Arithmetica, Tingly Bubble, Let Me Grow
   ========================================================== */
window.NV_DISCOVER = {
  speed: { desktop: 38, mobile: 28 },

  imageBase: './public/images/discover/',
  extensions: ['webp', 'png', 'jpg', 'jpeg'],

  rows: [
    [
      { id: 'rainbow-sort',     title: 'Rainbow Sort Adventure',   topic: 'Colors & Sorting',      grade: 'Pre-K',        icon: 'fa-palette',          a: '#ff5d73', b: '#ffb703', img: './public/images/games/rainbow.png' },
      { id: 'animal-count',     title: 'Little Animal Count',      topic: 'Counting',              grade: 'Pre-K',        icon: 'fa-paw',              a: '#7ccf1d', b: '#14a3a8', img: './public/images/games/animal_count.jfif' },
      { id: 'make-a-snowman',   title: 'Make a Snowman',           topic: 'Creativity & Winter',   grade: 'Pre-K – 5',    icon: 'fa-snowman',          a: '#6fcdf5', b: '#2c9a8c', img: './public/images/games/make_snowman.webp' },
      { id: 'blocky-blast',     title: 'Blocky Blast',             topic: 'Logic & Spatial',       grade: 'Grades K – 6', icon: 'fa-cubes',            a: '#14508a', b: '#ff9f1c', img: './public/images/games/blocky_blast.jfif' },
      { id: 'little-detective', title: 'Little Detective Mystery', topic: 'Observation & Clues',   grade: 'Grades 5 – 7', icon: 'fa-magnifying-glass', a: '#00b7e5', b: '#14b89c'  , img: './public/images/games/little_detective.jpg'}
    ],
    [
      { id: 'number-train',     title: 'Number Train',             topic: 'Number Sequencing',     grade: 'Kindergarten', icon: 'fa-train',            a: '#00b7e5', b: '#2b59d1', img: './public/images/games/number-train.jfif' },
      { id: 'phonics-pop',      title: 'Phonics Pop',              topic: 'Phonics & Sounds',      grade: 'Kindergarten', icon: 'fa-comment-dots',     a: '#ff9f1c', b: '#ff5d73', img: './public/images/games/phonics_pop.jfif' },
      { id: 'arithmetica',      title: 'Arithmetica',              topic: 'Fast Math Facts',       grade: 'Grades 2 – 6', icon: 'fa-calculator',       a: '#ff9a2e', b: '#e0480e', img: './public/images/games/arithmetica.jfif' },
      { id: 'tingly-bubble',    title: 'Tingly Bubble',            topic: 'Aim & Match Colors',    grade: 'Grades K – 4', icon: 'fa-bullseye',         a: '#12417a', b: '#00d084', img: './public/images/games/tingly-bubble.jfif' },
      { id: 'let-me-grow',      title: 'Let Me Grow',              topic: 'Water & Nature Puzzle', grade: 'Grades 1 – 5', icon: 'fa-seedling',         a: '#38b6e8', b: '#5bc86a', img: './public/images/games/let_me_grow.jfif' }
    ]
  ],

  hrefBase: 'games/'
};