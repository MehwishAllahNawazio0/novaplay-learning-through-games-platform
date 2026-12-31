window.NovaGames = {};
window.NovaData = {
  levels: [
    { id: 'easy', label: 'Easy', color: '#8ec91a' },
    { id: 'medium', label: 'Medium', color: '#ffb703' },
    { id: 'hard', label: 'Hard', color: '#ff5d8f' }
  ],
  games: [
    { id: 'snowman', title: 'Make a Snowman', emoji: '⛄', deco: ['❄️', '✨'], grades: [1, 6], c1: '#8fd3ff', c2: '#2a6fdb', ready: true,
      desc: 'Roll three snowballs, then design your very own snowman with faces, hats, scarves and stickers.',
      goal: 'Creativity, colours, patterns and symmetry.' },
    { id: 'blocky-blast', title: 'Blocky Blast Puzzle', emoji: '🧱', deco: ['⭐', '💥'], grades: [1, 6], c1: '#ffb703', c2: '#e63946', ready: true,
      desc: 'Place colourful blocks on the grid and complete rows or columns to blast them away.',
      goal: 'Spatial reasoning and planning ahead.' },
    { id: 'bubble-buster', title: 'Bubble Buster: Addition to 20', emoji: '🫧', deco: ['➕', '✨'], grades: [1, 6], c1: '#5eead4', c2: '#0b8fb0', ready: true,
      desc: 'Aim a number bubble at another bubble so that the two numbers add up to the target.',
      goal: 'Number pairs and addition facts within 20.' },
    { id: 'arithmetica', title: 'ArithmeticA', emoji: '🧮', deco: ['✖️', '➗'], grades: [1, 6], c1: '#ff8fab', c2: '#c9184a', ready: true,
      desc: 'Solve fast arithmetic challenges in Practice, Challenge or optional Timed mode.',
      goal: 'Fluent addition, subtraction, multiplication and division.' },
    { id: 'tingly-bubble', title: 'Tingly Bubble Shooter', emoji: '🎈', deco: ['🌟', '💫'], grades: [1, 6], c1: '#b8a9ff', c2: '#5a3fd1', ready: true,
      desc: 'Aim, shoot and match three or more bubbles of the same colour to clear the board.',
      goal: 'Aiming, colour matching and strategy.' },
    { id: 'let-me-grow', title: 'Let Me Grow', emoji: '🌻', deco: ['💧', '🌱'], grades: [1, 6], c1: '#80ed99', c2: '#0b8f76', ready: true,
      desc: 'Turn the pipes so water reaches every flower, but keep the little bugs dry!',
      goal: 'Logic, path planning and cause and effect.' }
  ],
  badges: [
    { id: 'all', top: 'ALL', num: 'GAMES', c: '#ffb703', sm: true, cls: 'ng-badge--all', dark: true },
    { id: 1, top: 'CLASS', num: '1', c: '#ff4d5e' },
    { id: 2, top: 'CLASS', num: '2', c: '#ff8a3d' },
    { id: 3, top: 'CLASS', num: '3', c: '#ffc933', dark: true },
    { id: 4, top: 'CLASS', num: '4', c: '#8ec91a' },
    { id: 5, top: 'CLASS', num: '5', c: '#14c8a4' },
    { id: 6, top: 'CLASS', num: '6', c: '#3a86ff' },
    { id: 7, top: 'CLASS', num: '7', c: '#8e55ff' },
    { id: 'print', top: '', num: 'PRINTABLES', c: '#ffffff', sm: true, cls: 'ng-badge--print', dark: true }
  ]
};