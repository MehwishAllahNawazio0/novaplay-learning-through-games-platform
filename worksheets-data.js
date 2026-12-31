/* ==========================================================================
   NovaPlay Worksheets Library — Authentic FYP Curriculum Dataset
   Subjects: Maths, English, Science, Urdu, Islamiat, Drawing & Art
   Grades: Class 1 to Class 7 (Covering Pre-K/Early to Advanced)
   ========================================================================== */

(function () {
    'use strict';

    const subjects = ['Maths', 'English', 'Science', 'Urdu', 'Islamiat', 'Drawing & Art'];

    // Real curriculum-aligned worksheet topics
    const syllabus = {
        'Maths': [
            // Class 1
            [
                { title: 'Fun Counting & Addition Safari', topic: 'Addition to 20', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'calculation', prompt: 'Solve: 7 + 5 = ____', answerText: '12' },
                      { activityType: 'calculation', prompt: 'Solve: 14 - 6 = ____', answerText: '8' },
                      { activityType: 'write', prompt: 'What number comes next: 2, 4, 6, 8, ____?', answerText: '10' },
                      { activityType: 'drawing', prompt: 'Draw 6 red balloons and 4 blue balloons. Count total balloons.', answerText: '10 balloons' }
                  ]},
                { title: 'Shapes, Sizes & Number Line', topic: 'Geometry & Number Line', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'How many sides does a triangle have?', answerText: '3' },
                      { activityType: 'calculation', prompt: 'Start at 9 on number line and jump 4 steps back: 9 - 4 = ____', answerText: '5' },
                      { activityType: 'write', prompt: 'Which is bigger: 45 or 54?', answerText: '54' },
                      { activityType: 'drawing', prompt: 'Draw a square and divide it into 2 equal halves.', answerText: '2 halves' }
                  ]}
            ],
            // Class 2
            [
                { title: '2-Digit Addition & Subtraction', topic: 'Regrouping Numbers', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'calculation', prompt: 'Calculate: 38 + 27 = ____', answerText: '65' },
                      { activityType: 'calculation', prompt: 'Calculate: 72 - 35 = ____', answerText: '37' },
                      { activityType: 'calculation', prompt: 'Multiply: 5 × 4 = ____', answerText: '20' },
                      { activityType: 'word', prompt: 'Ali has 15 marbles. Sara gives him 12 more. How many marbles does Ali have now?', answerText: '27' }
                  ]},
                { title: 'Time, Money & Times Tables', topic: 'Clock and Currency', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'If the short hand is on 3 and long hand is on 12, what time is it?', answerText: '3:00' },
                      { activityType: 'calculation', prompt: 'Rs. 50 - Rs. 23 = Rs. ____', answerText: '27' },
                      { activityType: 'calculation', prompt: 'Table of 3: 3 × 7 = ____', answerText: '21' },
                      { activityType: 'write', prompt: 'How many 10-rupee notes make 50 rupees?', answerText: '5' }
                  ]}
            ],
            // Class 3
            [
                { title: 'Multiplication Tables & Basic Division', topic: 'Multiplication & Division', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'calculation', prompt: 'Calculate: 8 × 7 = ____', answerText: '56' },
                      { activityType: 'calculation', prompt: 'Divide: 36 ÷ 6 = ____', answerText: '6' },
                      { activityType: 'write', prompt: 'What is 1/2 of 20?', answerText: '10' },
                      { activityType: 'word', prompt: 'Share 24 chocolates equally among 4 friends. How many does each get?', answerText: '6' }
                  ]},
                { title: 'Fractions Intro & Perimeter', topic: 'Fractions and Shapes', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'Write the fraction for three quarters.', answerText: '3/4' },
                      { activityType: 'calculation', prompt: 'Find the perimeter of a rectangle with length 6cm and width 4cm.', answerText: '20cm' },
                      { activityType: 'calculation', prompt: 'Solve: 120 + 345 = ____', answerText: '465' },
                      { activityType: 'drawing', prompt: 'Draw a circle and shade 1/4 of it neatly.', answerText: '1/4 shaded' }
                  ]}
            ],
            // Class 4
            [
                { title: 'Long Division & Fractions Math', topic: 'Fractions & Division', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'calculation', prompt: 'Solve: 144 ÷ 12 = ____', answerText: '12' },
                      { activityType: 'calculation', prompt: 'Add fractions: 2/5 + 1/5 = ____', answerText: '3/5' },
                      { activityType: 'calculation', prompt: 'Multiply: 25 × 14 = ____', answerText: '350' },
                      { activityType: 'write', prompt: 'Convert 1500 meters into kilometers (km).', answerText: '1.5 km' }
                  ]},
                { title: 'Angles, Area & Bar Graphs', topic: 'Geometry & Data', diff: 'Hard', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'What do we call an angle that is exactly 90 degrees?', answerText: 'Right angle' },
                      { activityType: 'calculation', prompt: 'Area of a square with side 8 cm = ____ cm²', answerText: '64' },
                      { activityType: 'write', prompt: 'An angle measuring 45 degrees is called an _______ angle.', answerText: 'acute' },
                      { activityType: 'drawing', prompt: 'Draw an obtuse angle and write its estimate degrees.', answerText: 'obtuse angle' }
                  ]}
            ],
            // Class 5
            [
                { title: 'BODMAS / PEMDAS & Decimals', topic: 'Order of Operations', diff: 'Medium', time: 30,
                  items: [
                      { activityType: 'calculation', prompt: 'Solve: 12 + 6 × 3 - 4 = ____', answerText: '26' },
                      { activityType: 'calculation', prompt: 'Calculate: 4.75 + 3.50 = ____', answerText: '8.25' },
                      { activityType: 'calculation', prompt: 'Convert 3/4 into percentage: ____%', answerText: '75' },
                      { activityType: 'word', prompt: 'A car travels 180 km in 3 hours. What is its speed per hour?', answerText: '60 km/h' }
                  ]},
                { title: 'Volume, Prime Numbers & Ratios', topic: 'Factors & 3D Geometry', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'calculation', prompt: 'Volume of cuboid (L=5cm, W=4cm, H=3cm) = ____ cm³', answerText: '60' },
                      { activityType: 'write', prompt: 'List all prime numbers between 10 and 20.', answerText: '11, 13, 17, 19' },
                      { activityType: 'calculation', prompt: 'Simplify ratio 15 : 25 = ____', answerText: '3:5' },
                      { activityType: 'write', prompt: 'Find the LCM of 4 and 6.', answerText: '12' }
                  ]}
            ],
            // Class 6
            [
                { title: 'Integers, Ratios & Basic Algebra', topic: 'Integers & Algebra', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'calculation', prompt: 'Solve: (-15) + (+8) = ____', answerText: '-7' },
                      { activityType: 'calculation', prompt: 'Solve for x: 3x + 6 = 21. x = ____', answerText: '5' },
                      { activityType: 'calculation', prompt: 'Find 20% of 250 = ____', answerText: '50' },
                      { activityType: 'write', prompt: 'If the radius of a circle is 7 cm, calculate its diameter.', answerText: '14 cm' }
                  ]},
                { title: 'Direct Proportions & Statistics', topic: 'Statistics & Graphs', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'calculation', prompt: 'Find the Mean of: 4, 8, 6, 10, 12 = ____', answerText: '8' },
                      { activityType: 'calculation', prompt: 'If 4 pens cost Rs. 80, how much will 7 pens cost?', answerText: '140' },
                      { activityType: 'write', prompt: 'What is the value of π (Pi) in fraction form?', answerText: '22/7' },
                      { activityType: 'calculation', prompt: 'Solve: (-4) × (-6) = ____', answerText: '24' }
                  ]}
            ],
            // Class 7
            [
                { title: 'Linear Equations & Pythagoras Theorem', topic: 'Algebra & Triangles', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'calculation', prompt: 'Solve: 5x - 8 = 2x + 7. x = ____', answerText: '5' },
                      { activityType: 'calculation', prompt: 'In a right triangle with base 3 and height 4, find hypotenuse.', answerText: '5' },
                      { activityType: 'calculation', prompt: 'Calculate: (2a + 3b) - (a - 2b) = a + ____b', answerText: '5' },
                      { activityType: 'write', prompt: 'Write the formula for the surface area of a cylinder.', answerText: '2πr(r+h)' }
                  ]},
                { title: 'Probability, Cylinders & Statistics', topic: 'Advanced Mensuration', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'What is the probability of rolling an even number on a 6-sided die?', answerText: '1/2' },
                      { activityType: 'calculation', prompt: 'Find the median of numbers: 3, 5, 7, 9, 11, 13, 15', answerText: '9' },
                      { activityType: 'calculation', prompt: 'Factorize: x² - 9 = (x - 3)(x + ____)', answerText: '3' },
                      { activityType: 'write', prompt: 'State whether the angles of a triangle can be 60°, 70°, and 60° (Yes/No).', answerText: 'No' }
                  ]}
            ]
        ],

        'English': [
            // Class 1
            [
                { title: 'CVC Phonics & Sight Words', topic: 'Phonics & Reading', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'fill', prompt: 'Fill vowel for pet animal: c _ t (a/e/o)', answerText: 'a' },
                      { activityType: 'write', prompt: 'Write the rhyming word for "Sun": ____', answerText: 'Run' },
                      { activityType: 'write', prompt: 'Which word is a noun: run, happy, book?', answerText: 'book' },
                      { activityType: 'write', prompt: 'Rewrite with a capital letter: "the sky is blue."', answerText: 'The sky is blue.' }
                  ]},
                { title: 'Naming Words & Simple Sentences', topic: 'Nouns & Sentences', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'Write plural of "Cat": ____', answerText: 'Cats' },
                      { activityType: 'fill', prompt: 'Complete sentence: The bird is flying ____ the sky. (in/on)', answerText: 'in' },
                      { activityType: 'write', prompt: 'Write one action word (verb) you do at school.', answerText: 'read' },
                      { activityType: 'write', prompt: 'Write your favourite fruit name in a neat sentence.', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 2
            [
                { title: 'Action Verbs & Punctuation', topic: 'Verbs & Capital Letters', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'Find the verb: "The rabbit hops fast."', answerText: 'hops' },
                      { activityType: 'write', prompt: 'Add punctuation: where are you going', answerText: 'Where are you going?' },
                      { activityType: 'write', prompt: 'Write plural of: "Box" and "Baby"', answerText: 'boxes, babies' },
                      { activityType: 'write', prompt: 'Write two describing words (adjectives) for ice cream.', answerText: 'sweet, cold' }
                  ]},
                { title: 'Short Story Comprehension', topic: 'Reading & Understanding', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'Read: "Ahmad watered the seed every day. In a week, a green sprout grew." What did Ahmad water?', answerText: 'the seed' },
                      { activityType: 'write', prompt: 'Opposite of "Happy" is: ____', answerText: 'Sad' },
                      { activityType: 'fill', prompt: 'Use is/are: The children ____ playing.', answerText: 'are' },
                      { activityType: 'write', prompt: 'Write 2 sentences about your pet or favourite animal.', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 3
            [
                { title: 'Adjectives, Adverbs & Tenses', topic: 'Parts of Speech', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'Identify adverb in: "The turtle walked slowly."', answerText: 'slowly' },
                      { activityType: 'write', prompt: 'Change to past tense: "I play football today."', answerText: 'I played football yesterday.' },
                      { activityType: 'write', prompt: 'Write a synonym for "Large": ____', answerText: 'Big' },
                      { activityType: 'fill', prompt: 'Conjunction: I wanted to go out, ____ it was raining. (but/so)', answerText: 'but' }
                  ]},
                { title: 'Reading Passage: The Clever Fox', topic: 'Comprehension & Vocabulary', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'Give an antonym for the word "Brave": ____', answerText: 'Coward' },
                      { activityType: 'fill', prompt: 'Use a / an: Sara ate ____ apple.', answerText: 'an' },
                      { activityType: 'write', prompt: 'Combine these sentences using "and": Ali likes apples. Ali likes oranges.', answerText: 'Ali likes apples and oranges.' },
                      { activityType: 'write', prompt: 'Write a 3-sentence description of a rainy day.', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 4
            [
                { title: 'Compound Sentences & Suffixes', topic: 'Grammar Mastery', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'Add suffix to "Care" to make an adjective: Care + ____', answerText: 'ful' },
                      { activityType: 'write', prompt: 'Identify preposition: "The cat jumped over the fence."', answerText: 'over' },
                      { activityType: 'write', prompt: 'Write the comparative degree of "Fast": ____', answerText: 'Faster' },
                      { activityType: 'write', prompt: 'Write a compound sentence using "because".', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'Creative Story Paragraph Writing', topic: 'Writing Skills', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'Find the pronoun: "Mariam said that she will visit Lahore."', answerText: 'she' },
                      { activityType: 'write', prompt: 'Fix the error: "He don’t like vegetables."', answerText: 'He doesn’t like vegetables.' },
                      { activityType: 'write', prompt: 'Write two rhyming words for "Bright".', answerText: 'Night, Light' },
                      { activityType: 'write', prompt: 'Write a 4-line paragraph on: "My Dream Superpower".', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 5
            [
                { title: 'Active & Passive Voice Explorer', topic: 'Voice & Direct Speech', diff: 'Medium', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'Change to passive: "The chef cooked a delicious meal."', answerText: 'A delicious meal was cooked by the chef.' },
                      { activityType: 'write', prompt: 'Identify the simile: "He was as brave as a lion."', answerText: 'as brave as a lion' },
                      { activityType: 'write', prompt: 'Provide a synonym for "Ancient": ____', answerText: 'Old' },
                      { activityType: 'fill', prompt: 'Use correct tense: She ____ (finish) her homework just now.', answerText: 'has finished' }
                  ]},
                { title: 'Informational Text & Inference', topic: 'Advanced Comprehension', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'What is the main idea of a paragraph called?', answerText: 'Topic sentence' },
                      { activityType: 'write', prompt: 'Explain the idiom: "Piece of cake".', answerText: 'Very easy' },
                      { activityType: 'write', prompt: 'Punctuate properly: ali said i will win this game', answerText: 'Ali said, "I will win this game."' },
                      { activityType: 'write', prompt: 'Write 4 sentences on: "Why Trees Are Important".', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 6
            [
                { title: 'Clauses, Conjunctions & Metaphors', topic: 'Complex Grammar', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'Identify dependent clause: "Although it was dark, we continued walking."', answerText: 'Although it was dark' },
                      { activityType: 'write', prompt: 'Turn into indirect speech: She said, "I am studying."', answerText: 'She said that she was studying.' },
                      { activityType: 'write', prompt: 'What figure of speech is: "The classroom was a zoo"?', answerText: 'Metaphor' },
                      { activityType: 'write', prompt: 'Provide an antonym for "Abundant": ____', answerText: 'Scarce' }
                  ]},
                { title: 'Argumentative & Summary Writing', topic: 'Essay Writing', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'Write a transition word used to show contrast (e.g. However, Moreover).', answerText: 'However' },
                      { activityType: 'write', prompt: 'Identify prefix in word "Unbelievable".', answerText: 'Un' },
                      { activityType: 'write', prompt: 'Write two advantages of reading books daily.', answerText: 'Teacher reviewed' },
                      { activityType: 'write', prompt: 'Write a short 5-sentence summary of your favourite story.', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 7
            [
                { title: 'Persuasive Writing & Rhetoric', topic: 'Advanced Syntax', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'What punctuation is used to connect two independent clauses without a conjunction?', answerText: 'Semicolon' },
                      { activityType: 'write', prompt: 'Change to passive: "Scientists have discovered a new planet."', answerText: 'A new planet has been discovered by scientists.' },
                      { activityType: 'write', prompt: 'Define personification with a short example.', answerText: 'Giving human traits to non-human things' },
                      { activityType: 'write', prompt: 'Write a thesis statement for an essay on "Technology in Education".', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'Critical Reading & Literary Analysis', topic: 'Literary Devices', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'Explain the difference between mood and tone in literature.', answerText: 'Tone is author attitude; mood is reader feeling.' },
                      { activityType: 'write', prompt: 'Identify the rhetorical question: "Who doesn’t want to be happy?"', answerText: 'Who doesn’t want to be happy?' },
                      { activityType: 'write', prompt: 'Give one word for: "A person who loves books".', answerText: 'Bibliophile' },
                      { activityType: 'write', prompt: 'Write a persuasive paragraph arguing why school sports are vital.', answerText: 'Teacher reviewed' }
                  ]}
            ]
        ],

        'Science': [
            // Class 1
            [
                { title: 'Living vs Non-Living Things', topic: 'Nature & Life', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'Is a cat Living or Non-living?', answerText: 'Living' },
                      { activityType: 'write', prompt: 'Name the 2 things plants need to make food: Water and ______.', answerText: 'Sunlight' },
                      { activityType: 'write', prompt: 'Which sense organ helps us hear music?', answerText: 'Ears' },
                      { activityType: 'drawing', prompt: 'Draw a flower and label its leaf and stem.', answerText: 'flower drawing' }
                  ]},
                { title: 'Our Five Senses & Animal Homes', topic: 'Human Body & Animals', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'Where does a bird live? (Nest / Den)', answerText: 'Nest' },
                      { activityType: 'write', prompt: 'Which sense do you use to smell a rose?', answerText: 'Nose' },
                      { activityType: 'write', prompt: 'Name an animal that can swim in water.', answerText: 'Fish' },
                      { activityType: 'drawing', prompt: 'Draw your favourite pet animal.', answerText: 'pet drawing' }
                  ]}
            ],
            // Class 2
            [
                { title: 'Plant Life Cycle & Habitats', topic: 'Plants and Seasons', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'What grows from a seed first: Roots or Leaves?', answerText: 'Roots' },
                      { activityType: 'write', prompt: 'Name the three states of matter: Solid, Liquid and ______.', answerText: 'Gas' },
                      { activityType: 'write', prompt: 'What season comes after Winter?', answerText: 'Spring' },
                      { activityType: 'write', prompt: 'Give an example of a solid object.', answerText: 'Rock' }
                  ]},
                { title: 'States of Matter & Weather', topic: 'Matter and Atmosphere', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'Water turns into ice when it is ______ (Heated / Frozen).', answerText: 'Frozen' },
                      { activityType: 'write', prompt: 'The main natural source of light on Earth is the ______.', answerText: 'Sun' },
                      { activityType: 'write', prompt: 'Is air a solid, liquid, or gas?', answerText: 'Gas' },
                      { activityType: 'drawing', prompt: 'Draw a sunny day and a rainy day symbol.', answerText: 'weather symbols' }
                  ]}
            ],
            // Class 3
            [
                { title: 'Food Chains & The Water Cycle', topic: 'Ecosystems & Water', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'In a food chain (Grass -> Deer -> Lion), who is the producer?', answerText: 'Grass' },
                      { activityType: 'write', prompt: 'What is the process called when liquid water turns into water vapor?', answerText: 'Evaporation' },
                      { activityType: 'write', prompt: 'Animals that eat only plants are called: ______.', answerText: 'Herbivores' },
                      { activityType: 'write', prompt: 'True or False: The Earth orbits around the Sun.', answerText: 'True' }
                  ]},
                { title: 'Forces, Magnets & Motion', topic: 'Physics for Kids', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'A magnet has two poles: North pole and ______ pole.', answerText: 'South' },
                      { activityType: 'write', prompt: 'Does a magnet attract an iron nail? (Yes / No)', answerText: 'Yes' },
                      { activityType: 'write', prompt: 'What force pulls objects toward the center of the Earth?', answerText: 'Gravity' },
                      { activityType: 'drawing', prompt: 'Draw a magnet attracting three paper clips.', answerText: 'magnet drawing' }
                  ]}
            ],
            // Class 4
            [
                { title: 'Human Digestive System', topic: 'Biology & Health', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'In which organ does digestion start in the human body?', answerText: 'Mouth' },
                      { activityType: 'write', prompt: 'Name the acidic sac that breaks down food: ______.', answerText: 'Stomach' },
                      { activityType: 'write', prompt: 'Name the three layers of the Earth: Crust, Mantle and ______.', answerText: 'Core' },
                      { activityType: 'write', prompt: 'What is an electric conductor? Give one example.', answerText: 'Copper' }
                  ]},
                { title: 'Simple Circuits & Earth Layers', topic: 'Electricity & Geology', diff: 'Hard', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'What 3 basic components are needed to make a simple electric circuit?', answerText: 'Battery, wire, bulb' },
                      { activityType: 'write', prompt: 'Which layer of the Earth do humans live on?', answerText: 'Crust' },
                      { activityType: 'write', prompt: 'Is plastic an electrical insulator or conductor?', answerText: 'Insulator' },
                      { activityType: 'drawing', prompt: 'Draw a simple circuit diagram with a switch, battery, and bulb.', answerText: 'circuit diagram' }
                  ]}
            ],
            // Class 5
            [
                { title: 'Respiratory & Circulatory Systems', topic: 'Human Anatomy', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'Which organ pumps blood throughout the entire human body?', answerText: 'Heart' },
                      { activityType: 'write', prompt: 'What gas do humans inhale for respiration?', answerText: 'Oxygen' },
                      { activityType: 'write', prompt: 'Name the red pigment in blood that carries oxygen.', answerText: 'Hemoglobin' },
                      { activityType: 'write', prompt: 'Name the largest planet in our solar system.', answerText: 'Jupiter' }
                  ]},
                { title: 'Solar System & Microorganisms', topic: 'Space & Microbiology', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'Name the microorganism used to make bread and yogurt.', answerText: 'Yeast' },
                      { activityType: 'write', prompt: 'Which planet is known as the Red Planet?', answerText: 'Mars' },
                      { activityType: 'write', prompt: 'Differentiate between physical change and chemical change with one example.', answerText: 'Melting ice vs burning paper' },
                      { activityType: 'drawing', prompt: 'Draw the Sun with Earth and Moon revolving.', answerText: 'solar model' }
                  ]}
            ],
            // Class 6
            [
                { title: 'Plant Cells vs Animal Cells', topic: 'Cell Biology', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'Which organelle is present in plant cells but absent in animal cells?', answerText: 'Cell wall' },
                      { activityType: 'write', prompt: 'What is the powerhouse of the cell called?', answerText: 'Mitochondria' },
                      { activityType: 'write', prompt: 'Name the green pigment in leaves essential for photosynthesis.', answerText: 'Chlorophyll' },
                      { activityType: 'write', prompt: 'What energy transformation takes place in a solar panel?', answerText: 'Light to Electrical' }
                  ]},
                { title: 'Energy Transformations & Ecology', topic: 'Physics & Environment', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'State the law of conservation of energy.', answerText: 'Energy cannot be created or destroyed' },
                      { activityType: 'write', prompt: 'Give one primary cause of acid rain.', answerText: 'Sulfur dioxide' },
                      { activityType: 'write', prompt: 'Differentiate between kinetic energy and potential energy.', answerText: 'Energy of motion vs stored energy' },
                      { activityType: 'drawing', prompt: 'Sketch a plant cell labeling nucleus, vacuole and cell wall.', answerText: 'cell sketch' }
                  ]}
            ],
            // Class 7
            [
                { title: 'Human Nervous System & Brain', topic: 'Neurology & Biology', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'What is the structural and functional unit of the nervous system?', answerText: 'Neuron' },
                      { activityType: 'write', prompt: 'Name the three main parts of the human brain: Cerebrum, Cerebellum and ______.', answerText: 'Medulla' },
                      { activityType: 'write', prompt: 'What chemical elements make up a water molecule (H2O)?', answerText: 'Hydrogen and Oxygen' },
                      { activityType: 'write', prompt: 'What is the pH value of pure water at room temperature?', answerText: '7' }
                  ]},
                { title: 'Periodic Table & Heat Transfer', topic: 'Chemistry & Thermodynamics', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'Name the three methods of heat transfer: Conduction, Convection and ______.', answerText: 'Radiation' },
                      { activityType: 'write', prompt: 'What subatomic particles are found inside the nucleus of an atom?', answerText: 'Protons and Neutrons' },
                      { activityType: 'write', prompt: 'Which law states: To every action there is an equal and opposite reaction?', answerText: 'Newton third law' },
                      { activityType: 'drawing', prompt: 'Draw a diagram illustrating convection currents in boiling water.', answerText: 'convection diagram' }
                  ]}
            ]
        ],

        'Urdu': [
            // Class 1
            [
                { title: 'حروفِ تہجی اور بنیادی الفاظ (Huroof & Words)', topic: 'حروف کی پہچان', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'لفظ "ب" سے بننے والی ایک چیز کا نام لکھیں (جیسے: بلی / بستہ):', answerText: 'بلی' },
                      { activityType: 'write', prompt: 'حروف جوڑیں: س + ی + ب = ______', answerText: 'سیب' },
                      { activityType: 'write', prompt: 'لفظ "دن" کا متضاد (الٹ) کیا ہے؟', answerText: 'رات' },
                      { activityType: 'drawing', prompt: 'ایک پیارا سا تارا (ستارہ) بنائیں۔', answerText: 'ستارہ' }
                  ]},
                { title: 'دو چشمی حروف اور مصوتے', topic: 'الفاظ سازی', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'اردو کے چار مصوتے کون سے ہیں؟ (ا، و، ____، ے)', answerText: 'ی' },
                      { activityType: 'write', prompt: 'حرف جوڑ کر لفظ بنائیں: د + ل = ______', answerText: 'دل' },
                      { activityType: 'write', prompt: 'واحد کی جمع بنائیں: تارا کی جمع ______ ہے', answerText: 'تارے' },
                      { activityType: 'write', prompt: 'اپنا پسندیدہ پھل کا نام اردو میں لکھیں۔', answerText: 'آم' }
                  ]}
            ],
            // Class 2
            [
                { title: 'واحد جمع اور الفاظ متضاد', topic: 'بنیادی قواعد', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'لفظ "سردی" کا متضاد کیا ہے؟', answerText: 'گرمی' },
                      { activityType: 'write', prompt: 'جمع لکھیں: کتاب کی جمع ______ ہے', answerText: 'کتابیں' },
                      { activityType: 'write', prompt: 'مذکر کی مؤنث بنائیں: لڑکا کا مؤنث ______ ہے', answerText: 'لڑکی' },
                      { activityType: 'write', prompt: 'لفظ "پھول" کو ایک اچھے جملے میں استعمال کریں۔', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'جملہ سازی اور تفہیم عبارت', topic: 'جملے اور فہم', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'بے ترتیب الفاظ کو درست کریں: ہے / لڑکا / اچھا / احمد', answerText: 'احمد اچھا لڑکا ہے۔' },
                      { activityType: 'write', prompt: 'لفظ "سچ" کا متضاد کیا ہے؟', answerText: 'جھوٹ' },
                      { activityType: 'write', prompt: 'ہمارے قومی پرندے کا نام کیا ہے؟', answerText: 'چکور' },
                      { activityType: 'write', prompt: 'اپنے اسکول کے بارے میں دو خوبصورت جملے لکھیں۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 3
            [
                { title: 'اسم، فعل اور صفت کی پہچان', topic: 'اجزائے کلام', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'جملے میں سے اسم چنیں: "علی اسکول جاتا ہے۔"', answerText: 'علی' },
                      { activityType: 'write', prompt: 'جملے میں سے فعل (کام) الگ کریں: "بچہ دودھ پیتا ہے۔"', answerText: 'پیتا ہے' },
                      { activityType: 'write', prompt: 'صفت پہچانیں: "باغ میں لال گلاب کھلا ہے۔"', answerText: 'لال' },
                      { activityType: 'write', prompt: 'ہم معنی (مترادف) لفظ لکھیں: "سورج" کا مترادف ______ ہے۔', answerText: 'آفتاب' }
                  ]},
                { title: 'مضمون نگاری: میرا بہترین دوست', topic: 'انشاء پردازی', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'مذکر مؤنث ملائیں: بیل کا مؤنث ______ ہے', answerText: 'گائے' },
                      { activityType: 'write', prompt: 'خالی جگہ پر کریں: پرندے درخت پر ______ رہے ہیں۔ (اڑ / تیر)', answerText: 'اڑ' },
                      { activityType: 'write', prompt: 'لفظ "محنت" کا جملہ بنائیں۔', answerText: 'Teacher reviewed' },
                      { activityType: 'write', prompt: 'اپنے بہترین دوست کی دو خوبیاں بیان کریں۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 4
            [
                { title: 'اسمِ خاص اور اسمِ عام', topic: 'قواعدِ زبان', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: '"لاہور" اسمِ خاص ہے یا اسمِ عام؟', answerText: 'اسم خاص' },
                      { activityType: 'write', prompt: 'حروفِ ربط پہچانیں: "میز ______ کتاب رکھی ہے۔" (پر / سے)', answerText: 'پر' },
                      { activityType: 'write', prompt: 'لفظ "تاریک" کا مترادف لفظ کیا ہے؟', answerText: 'اندھیرا' },
                      { activityType: 'write', prompt: 'خط کا آغاز کن الفاظ سے کیا جاتا ہے؟ (جیسے: محترم ابا جان)', answerText: 'محترم' }
                  ]},
                { title: 'محاورات اور کہانی نویسی', topic: 'محاورات', diff: 'Hard', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'محاورہ "آسمان سر پر اٹھانا" کا کیا مطلب ہے؟', answerText: 'بہت شور مچانا' },
                      { activityType: 'write', prompt: 'لفظ "آسان" کا متضاد کیا ہے؟', answerText: 'مشکل' },
                      { activityType: 'write', prompt: 'سابقہ "با" لگا کر دو الفاظ بنائیں (جیسے: باادب):', answerText: 'باحیا، باوقار' },
                      { activityType: 'write', prompt: 'کہانی "پیاسا کوا" کا اخلاقی سبق ایک جملے میں لکھیں۔', answerText: 'ضرورت ایجاد کی ماں ہے' }
                  ]}
            ],
            // Class 5
            [
                { title: 'زمانہ ماضی، حال اور مستقبل', topic: 'فعل کے زمانے', diff: 'Medium', time: 30,
                  items: [
                      { activityType: 'write', prompt: '"احمد کھانا کھا رہا ہے" یہ کون سا زمانہ ہے؟ (ماضی / حال / مستقبل)', answerText: 'حال' },
                      { activityType: 'write', prompt: 'جملے کو مستقبل میں بدلیں: "ہم میچ کھیلتے ہیں۔"', answerText: 'ہم میچ کھیلیں گے۔' },
                      { activityType: 'write', prompt: 'لاحقہ "دار" لگا کر ایک لفظ بنائیں (جیسے: سمجھ + دار):', answerText: 'دکاندار' },
                      { activityType: 'write', prompt: 'قومی شاعر ڈاکٹر علامہ اقبال کی پیدائش کس شہر میں ہوئی؟', answerText: 'سیالکوٹ' }
                  ]},
                { title: 'مضمون: وقت کی پابندی', topic: 'مضمون نویسی', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'محاورہ "نو دو گیارہ ہونا" کا مطلب کیا ہے؟', answerText: 'بھاگ جانا' },
                      { activityType: 'write', prompt: 'جمع لکھیں: "خبر" کی جمع ______ ہے', answerText: 'اخبار' },
                      { activityType: 'write', prompt: 'لفظ "خوبصورت" کا الٹ (متضاد) کیا ہے؟', answerText: 'بدصورت' },
                      { activityType: 'write', prompt: 'وقت کی پابندی پر 3 جامع جملے تحریر کریں۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 6
            [
                { title: 'اسم صفت کی اقسام اور خطوط نویسی', topic: 'مرکبات و خطوط', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'جملے میں صفتِ مقداری کی نشاندہی کریں: "مجھے دو کلو چینی چاہیے۔"', answerText: 'دو کلو' },
                      { activityType: 'write', prompt: 'رسمی خط اور غیر رسمی خط میں ایک بنیادی فرق بتائیں۔', answerText: 'رسمی خط اداروں کے لیے ہوتا ہے' },
                      { activityType: 'write', prompt: 'ضرب المثل مکمل کریں: "جیسا کرو گے ______"', answerText: 'ویسا بھرو گے' },
                      { activityType: 'write', prompt: 'اشعار کی تفہیم: "پیامِ مشرق" کس عظیم شاعر کی تصنیف ہے؟', answerText: 'علامہ اقبال' }
                  ]},
                { title: 'تلخیص نگاری اور ادبی ذخیرہ الفاظ', topic: 'ادب و فہم', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'تلخیص نگاری کا کیا مطلب ہوتا ہے؟', answerText: 'عبارت کو مختصر کرنا' },
                      { activityType: 'write', prompt: 'تانیث (مؤنث) بتائیں: "شاعر" کی مؤنث ______ ہے', answerText: 'شاعرہ' },
                      { activityType: 'write', prompt: 'لفظ "افتخار" کا کیا مطلب ہے؟', answerText: 'فخر' },
                      { activityType: 'write', prompt: 'کسی اخلاقی موضوع پر ایک مؤثر پیراگراف لکھیے۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 7
            [
                { title: 'ترکیبِ نحوی اور ادبی اصطلاحات', topic: 'ترکیبِ نحوی', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'جملے کے بنیادی اجزاء بتائیں: فاعل، فعل اور ______۔', answerText: 'مفعول' },
                      { activityType: 'write', prompt: 'جملہ اسمیہ کے دو اجزاء کون سے ہوتے ہیں؟ (مبتدا اور ______)', answerText: 'خبر' },
                      { activityType: 'write', prompt: 'تشبیہ کے ارکان کی تعداد کتنی ہوتی ہے؟', answerText: 'چار' },
                      { activityType: 'write', prompt: 'لفظ "استقامت" کا مترادف کیا ہے؟', answerText: 'ثابت قدمی' }
                  ]},
                { title: 'مکالمہ نگاری اور سوانح حیات', topic: 'تخلیقی تحریر', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'روزمرہ اور محاورے میں بنیادی فرق کیا ہے؟', answerText: 'محاورہ مجازی معنوں میں آتا ہے' },
                      { activityType: 'write', prompt: 'قافیہ اور ردیف میں کیا فرق ہوتا ہے؟', answerText: 'قافیہ ہم آواز اور ردیف ہو بہو دہرایا جاتا ہے' },
                      { activityType: 'write', prompt: 'سوانح حیات (Biography) کسے کہتے ہیں؟', answerText: 'کسی شخص کی زندگی کا احوال' },
                      { activityType: 'write', prompt: 'دو طالب علموں کے درمیان امتحانات کی تیاری پر مختصر مکالمہ لکھیں۔', answerText: 'Teacher reviewed' }
                  ]}
            ]
        ],

        'Islamiat': [
            // Class 1
            [
                { title: 'کلمہ طیبہ اور اللہ کی توحید', topic: 'بنیادی عقائد', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'ہم سب کا پیدا کرنے والا کون ہے؟', answerText: 'اللہ تعالیٰ' },
                      { activityType: 'write', prompt: 'پہلا کلمہ کون سا ہے؟ (کلمہ ______)', answerText: 'طیبہ' },
                      { activityType: 'write', prompt: 'کھانا کھانے سے پہلے کیا پڑھنا چاہیے؟', answerText: 'بسم اللہ' },
                      { activityType: 'drawing', prompt: 'مسجد کے گنبد اور مینار کی خوبصورت تصویر بنائیں۔', answerText: 'مسجد' }
                  ]},
                { title: 'اسلام کے ارکان اور اخلاقِ حسنہ', topic: 'ارکانِ اسلام', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'write', prompt: 'اسلام کے کتنے بنیادی ارکان ہیں؟', answerText: '5' },
                      { activityType: 'write', prompt: 'مسلمان دن رات میں کتنی نمازیں پڑھتے ہیں؟', answerText: '5' },
                      { activityType: 'write', prompt: 'سلام کرنے کے مسنون الفاظ کیا ہیں؟', answerText: 'السلام علیکم' },
                      { activityType: 'write', prompt: 'سچ بولنا اچھی عادت ہے یا بری؟', answerText: 'اچھی' }
                  ]}
            ],
            // Class 2
            [
                { title: 'نماز کے اوقات اور وضو کے فرائض', topic: 'نماز و طہارت', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'وضو میں کتنے فرائض ہیں؟', answerText: '4' },
                      { activityType: 'write', prompt: 'صبح کے وقت پڑھی جانے والی نماز کا نام کیا ہے؟', answerText: 'فجر' },
                      { activityType: 'write', prompt: 'قرآن پاک کس نبی پر نازل ہوا؟', answerText: 'حضرت محمد ﷺ' },
                      { activityType: 'write', prompt: 'چھینک آنے پر مسلمان کو کیا کہنا چاہیے؟', answerText: 'الحمد للہ' }
                  ]},
                { title: 'سیرت النبی ﷺ اور والدین کا احترام', topic: 'سیرتِ طیبہ', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'ہمارے پیارے نبی حضرت محمد ﷺ کی والدہ ماجدہ کا نام کیا تھا؟', answerText: 'حضرت آمنہ' },
                      { activityType: 'write', prompt: 'رمضان المبارک کے مہینے میں مسلمان کیا رکھتے ہیں؟', answerText: 'روزے' },
                      { activityType: 'write', prompt: 'والدین کے ساتھ کیسا سلوک کرنا چاہیے؟', answerText: 'احترام اور محبت' },
                      { activityType: 'write', prompt: 'سفر شروع کرنے کی دعا کا مفہوم بیان کریں۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 3
            [
                { title: 'قرآن مجید اور آسمانی کتابیں', topic: 'کتبِ سماوی', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'write', prompt: 'مشہور آسمانی کتابیں کتنی ہیں؟', answerText: '4' },
                      { activityType: 'write', prompt: 'حضرت عیسیٰ علیہ السلام پر کون سی کتاب نازل ہوئی؟', answerText: 'انجیل' },
                      { activityType: 'write', prompt: 'قرآن پاک کی سب سے پہلی نازل ہونے والی سورت کا نام بتائیں۔', answerText: 'سورۃ العلق' },
                      { activityType: 'write', prompt: 'مسجد میں داخل ہونے کی دعا کیا ہے؟', answerText: 'اللہم افتح لی ابواب رحمتک' }
                  ]},
                { title: 'امانت، دیانت اور سچائی', topic: 'اخلاقیات', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'مکہ والے ہمارے پیارے نبی ﷺ کو سچائی کی وجہ سے کیا کہتے تھے؟', answerText: 'صادق اور امین' },
                      { activityType: 'write', prompt: 'پڑوسیوں کے حقوق کی اسلام میں کیا اہمیت ہے؟', answerText: 'بہت زیادہ' },
                      { activityType: 'write', prompt: 'نمازِ مغرب کی کتنی رکعتیں ہوتی ہیں؟', answerText: '7' },
                      { activityType: 'write', prompt: 'کسی مسلمان کی مدد کرنے کا کیا ثواب ہے؟', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 4
            [
                { title: 'ارکانِ اسلام: زکوٰۃ اور روزہ', topic: 'عبادات', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'زکوٰۃ سال میں کتنی بار ادا کی جاتی ہے؟', answerText: 'ایک بار' },
                      { activityType: 'write', prompt: 'روزہ کس اسلامی مہینے میں فرض ہے؟', answerText: 'رمضان' },
                      { activityType: 'write', prompt: 'غزوۂ بدر کس ہجری میں لڑی گئی؟', answerText: '2 ہجری' },
                      { activityType: 'write', prompt: 'صبر اور شکر کی اسلامی تعلیمات پر ایک مختصر نوٹ لکھیں۔', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'غزوۂ بدر اور اسلامی فتوحات', topic: 'تاریخِ اسلام', diff: 'Hard', time: 25,
                  items: [
                      { activityType: 'write', prompt: 'غزوۂ بدر میں مسلمانوں کی تعداد کتنی تھی؟', answerText: '313' },
                      { activityType: 'write', prompt: 'فرشتوں کے سردار کون سے فرشتے ہیں؟', answerText: 'حضرت جبرائیل علیہ السلام' },
                      { activityType: 'write', prompt: 'نمازِ جنازہ میں کتنی تکبیریں ہوتی ہیں؟', answerText: '4' },
                      { activityType: 'write', prompt: 'ایثار و قربانی کا کیا مطلب ہوتا ہے؟', answerText: 'دوسروں کو اپنے اوپر ترجیح دینا' }
                  ]}
            ],
            // Class 5
            [
                { title: 'حج کے مناسک اور خلفائے راشدین', topic: 'حج و خلافت', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'حج کس اسلامی مہینے میں ادا کیا جاتا ہے؟', answerText: 'ذوالحجہ' },
                      { activityType: 'write', prompt: 'مسلمانوں کے پہلے خلیفہ راشد کا نام کیا ہے؟', answerText: 'حضرت ابوبکر صدیق رضی اللہ عنہ' },
                      { activityType: 'write', prompt: 'طواف کعبہ کے کتنے چکر لگائے جاتے ہیں؟', answerText: '7' },
                      { activityType: 'write', prompt: 'حقوق العباد کی کیا اہمیت ہے؟ مختصر جواب دیں۔', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'حقوق العباد اور معاشرتی ذمہ داریاں', topic: 'معاشرت', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'write', prompt: 'حضرت عمر فاروق رضی اللہ عنہ کا لقب کیا تھا؟', answerText: 'فاروق' },
                      { activityType: 'write', prompt: 'علم حاصل کرنا ہر مسلمان مرد اور عورت پر کیا ہے؟', answerText: 'فرض' },
                      { activityType: 'write', prompt: 'صلہ رحمی کا کیا مطلب ہوتا ہے؟', answerText: 'رشتہ داروں سے حسن سلوک' },
                      { activityType: 'write', prompt: 'یتیموں اور مسکینوں کی کفالت پر حدیث کا مفہوم لکھیں۔', answerText: 'Teacher reviewed' }
                  ]}
            ],
            // Class 6
            [
                { title: 'عقیدۂ توحید، رسالت اور آخرت', topic: 'ایمانیات', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'شرک کی تعریف کیا ہے؟', answerText: 'اللہ کے ساتھ کسی کو شریک ٹھہرانا' },
                      { activityType: 'write', prompt: 'قرآن مجید کو کس خلیفہ راشد کے دور میں ایک نسخے پر جمع کیا گیا؟', answerText: 'حضرت عثمان غنی رضی اللہ عنہ' },
                      { activityType: 'write', prompt: 'غزوۂ احد میں تیر اندازوں کے دستے کا کیا واقعہ پیش آیا؟', answerText: 'Teacher reviewed' },
                      { activityType: 'write', prompt: 'آخرت پر ایمان لانے سے انسان کی زندگی پر کیا اثر پڑتا ہے؟', answerText: 'نیکی کی طرف مائل ہوتا ہے' }
                  ]},
                { title: 'خلافتِ راشدہ اور عدل و انصاف', topic: 'سیرت و نظام', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'باب العلم کن خلیفہ راشد کو کہا جاتا ہے؟', answerText: 'حضرت علی مرتضیٰ رضی اللہ عنہ' },
                      { activityType: 'write', prompt: 'میثاقِ مدینہ کی تاریخی اہمیت کیا ہے؟', answerText: 'پہلا تحریری آئین' },
                      { activityType: 'write', prompt: 'اسلام میں عدل و انصاف کا کیا معیار مقرر کیا گیا ہے؟', answerText: 'سب کے لیے یکساں قانون' },
                      { activityType: 'write', prompt: 'امر بالمعروف اور نہی عن المنکر کا کیا مفہوم ہے؟', answerText: 'نیکی کا حکم اور برائی سے روکنا' }
                  ]}
            ],
            // Class 7
            [
                { title: 'خطبہ حجت الوداع اور انسانی حقوق', topic: 'انسانی حقوق', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'خطبہ حجت الوداع میں رنگ و نسل پر فضیلت کا معیار کیا قرار دیا گیا؟', answerText: 'تقویٰ' },
                      { activityType: 'write', prompt: 'قرآن و حدیث کی روشنی میں خواتین کے حقوق بیان کریں۔', answerText: 'Teacher reviewed' },
                      { activityType: 'write', prompt: 'صلح حدیبیہ کو قرآن میں کیا قرار دیا گیا؟', answerText: 'فتح مبین' },
                      { activityType: 'write', prompt: 'اسلامی ریاست میں اقلیتوں کے حقوق کی حفاظت کیسے کی جاتی ہے؟', answerText: 'Teacher reviewed' }
                  ]},
                { title: 'اسلامی تہذیب و سائنسی خدمات', topic: 'تاریخ و تمدن', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'write', prompt: 'علمِ الجبرا کے بانی کس مسلمان سائنسدان کو مانا جاتا ہے؟', answerText: 'الخوارزمی' },
                      { activityType: 'write', prompt: 'قانون فی الطب کس مشہور مسلمان طبیب کی کتاب ہے؟', answerText: 'ابن سینا' },
                      { activityType: 'write', prompt: 'جہاد بالنفس اور جہاد بالسیف میں کیا فرق ہے؟', answerText: 'خواہشات سے لڑنا بمقابلہ دفاعی جنگ' },
                      { activityType: 'write', prompt: 'عفو و درگزر اور برداشت کی معاشرتی اہمیت پر نوٹ تحریر کریں۔', answerText: 'Teacher reviewed' }
                  ]}
            ]
        ],

        'Drawing & Art': [
            // Class 1
            [
                { title: 'Shapes, Lines & Primary Colors', topic: 'Basic Drawing', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a house using only a square, a triangle, and a rectangle.', answerText: 'house drawing' },
                      { activityType: 'write', prompt: 'Name the 3 primary colors: Red, Blue, and ______.', answerText: 'Yellow' },
                      { activityType: 'drawing', prompt: 'Draw a smiling sun with 8 shining rays.', answerText: 'sun drawing' },
                      { activityType: 'drawing', prompt: 'Draw three colorful balloons floating in the air.', answerText: 'balloons' }
                  ]},
                { title: 'Trace & Complete The Butterfly', topic: 'Symmetry & Curves', diff: 'Easy', time: 15,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a beautiful butterfly with patterned wings.', answerText: 'butterfly' },
                      { activityType: 'write', prompt: 'What color do you get if you mix Red and Yellow? (Orange / Purple)', answerText: 'Orange' },
                      { activityType: 'drawing', prompt: 'Draw a green tree with red apples hanging on it.', answerText: 'apple tree' },
                      { activityType: 'drawing', prompt: 'Draw a fish swimming underwater with bubbles.', answerText: 'fish' }
                  ]}
            ],
            // Class 2
            [
                { title: 'Step-by-Step Cartoon Animals', topic: 'Cartooning', diff: 'Easy', time: 20,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a cute cartoon puppy face with floppy ears.', answerText: 'puppy face' },
                      { activityType: 'write', prompt: 'Name two secondary colors made by mixing primary colors.', answerText: 'Green, Orange' },
                      { activityType: 'drawing', prompt: 'Draw an underwater ocean scene with seaweed and coral.', answerText: 'ocean scene' },
                      { activityType: 'drawing', prompt: 'Draw a rocket blasting off into outer space.', answerText: 'rocket drawing' }
                  ]},
                { title: 'Symmetrical Patterns & Borders', topic: 'Patterns & Shading', diff: 'Medium', time: 20,
                  items: [
                      { activityType: 'drawing', prompt: 'Create a repeating geometric border using circles and triangles.', answerText: 'border pattern' },
                      { activityType: 'write', prompt: 'What is symmetry in drawing?', answerText: 'Both sides match' },
                      { activityType: 'drawing', prompt: 'Draw a slice of juicy watermelon showing its seeds.', answerText: 'watermelon' },
                      { activityType: 'drawing', prompt: 'Draw a superhero mask of your own design.', answerText: 'superhero mask' }
                  ]}
            ],
            // Class 3
            [
                { title: '3D Shapes & Pencil Shading', topic: '3D Forms', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a 3D Cube and show shadow on one side.', answerText: '3d cube' },
                      { activityType: 'drawing', prompt: 'Draw a 3D Sphere (ball) with light source shading.', answerText: 'shaded sphere' },
                      { activityType: 'write', prompt: 'Warm colors include: Red, Yellow, and ______.', answerText: 'Orange' },
                      { activityType: 'drawing', prompt: 'Draw a city skyline with buildings of different heights.', answerText: 'city skyline' }
                  ]},
                { title: 'Optical Illusion Grid & Mandalas', topic: 'Pattern Art', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw an optical illusion checkerboard pattern.', answerText: 'checkerboard' },
                      { activityType: 'drawing', prompt: 'Design a circular mandala art pattern with 4 rings.', answerText: 'mandala art' },
                      { activityType: 'write', prompt: 'Cool colors include: Blue, Green, and ______.', answerText: 'Purple' },
                      { activityType: 'drawing', prompt: 'Draw a hot air balloon floating over green hills.', answerText: 'balloon landscape' }
                  ]}
            ],
            // Class 4
            [
                { title: 'One-Point Perspective Landscape', topic: 'Perspective', diff: 'Medium', time: 25,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a long road vanishing into the horizon using 1-point perspective.', answerText: 'perspective road' },
                      { activityType: 'write', prompt: 'What is the point on the horizon line called where lines meet?', answerText: 'Vanishing point' },
                      { activityType: 'drawing', prompt: 'Practice cross-hatching pencil shading in three squares.', answerText: 'cross hatching' },
                      { activityType: 'drawing', prompt: 'Design a clean awareness poster on "Save Water".', answerText: 'poster design' }
                  ]},
                { title: 'Still Life & Light Reflection', topic: 'Still Life Art', diff: 'Hard', time: 25,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a still life fruit bowl containing an apple, banana, and orange.', answerText: 'fruit bowl still life' },
                      { activityType: 'drawing', prompt: 'Draw a ceramic coffee mug showing cast shadow.', answerText: 'cup shadow' },
                      { activityType: 'write', prompt: 'What is the shadow cast on the ground called?', answerText: 'Cast shadow' },
                      { activityType: 'drawing', prompt: 'Draw a realistic eye showing pupil reflection.', answerText: 'realistic eye' }
                  ]}
            ],
            // Class 5
            [
                { title: 'Two-Point Perspective Cityscape', topic: 'Advanced Perspective', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a street corner building using 2-point perspective.', answerText: '2 point perspective' },
                      { activityType: 'drawing', prompt: 'Draw a human face using standard proportional grid lines.', answerText: 'facial proportions' },
                      { activityType: 'write', prompt: 'What are complementary colors? Give one pair (e.g. Blue & Orange).', answerText: 'Opposite on color wheel' },
                      { activityType: 'drawing', prompt: 'Illustrate a fantasy animal combining features of a bird and lion.', answerText: 'fantasy creature' }
                  ]},
                { title: 'Poster Design & Typography', topic: 'Graphic Arts', diff: 'Hard', time: 30,
                  items: [
                      { activityType: 'drawing', prompt: 'Design a bold, colorful title card for "NOVAPLAY GAMING".', answerText: 'typography title' },
                      { activityType: 'drawing', prompt: 'Draw an environmental awareness poster: "Protect Our Oceans".', answerText: 'ocean poster' },
                      { activityType: 'write', prompt: 'Why is visual contrast important in poster design?', answerText: 'Makes text readable' },
                      { activityType: 'drawing', prompt: 'Draw an intricate nature pattern inspired by tree bark and leaves.', answerText: 'nature pattern' }
                  ]}
            ],
            // Class 6
            [
                { title: 'Human Anatomy & Gesture Drawing', topic: 'Figure Drawing', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw a dynamic stick-figure pose performing athletic action (running/jumping).', answerText: 'gesture pose' },
                      { activityType: 'drawing', prompt: 'Draw a human hand in two different gestures.', answerText: 'hand drawings' },
                      { activityType: 'write', prompt: 'Rough, fast sketches that capture action are called ______ sketches.', answerText: 'Gesture' },
                      { activityType: 'drawing', prompt: 'Create an Islamic geometric tile pattern with 8-fold symmetry.', answerText: 'islamic tile' }
                  ]},
                { title: 'Arabic & Urdu Calligraphy Art', topic: 'Calligraphy & Lettering', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'drawing', prompt: 'Create stylized artistic calligraphy of the word "اقْرَأْ" or "علم".', answerText: 'calligraphy art' },
                      { activityType: 'drawing', prompt: 'Draw a dramatic still life of an open antique book and candle.', answerText: 'antique still life' },
                      { activityType: 'write', prompt: 'Name the traditional pen used in Islamic calligraphy.', answerText: 'Qalam' },
                      { activityType: 'drawing', prompt: 'Draw a landscape applying aerial perspective (faded mountains in background).', answerText: 'aerial perspective' }
                  ]}
            ],
            // Class 7
            [
                { title: 'Three-Point Perspective & Concept Art', topic: 'Architectural Sketching', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw tall skyscrapers from a worm’s-eye view using 3-point perspective.', answerText: '3 point perspective' },
                      { activityType: 'drawing', prompt: 'Design an original sci-fi or fantasy game character concept.', answerText: 'character concept' },
                      { activityType: 'write', prompt: 'Explain the difference between worm-eye view and bird-eye view.', answerText: 'Looking up vs looking down' },
                      { activityType: 'drawing', prompt: 'Design an isometric gaming bedroom / study setup.', answerText: 'isometric room' }
                  ]},
                { title: 'Anime Character & Digital Art Concepts', topic: 'Character Design', diff: 'Hard', time: 35,
                  items: [
                      { activityType: 'drawing', prompt: 'Draw an expressive anime/manga style face showing emotions.', answerText: 'anime face' },
                      { activityType: 'drawing', prompt: 'Create a logo identity badge for a high-tech space academy.', answerText: 'logo badge' },
                      { activityType: 'write', prompt: 'What is a color palette and why is it important in character design?', answerText: 'Maintains visual harmony' },
                      { activityType: 'drawing', prompt: 'Draw a balanced composition featuring foreground, middle ground, and distant sky.', answerText: 'complete composition' }
                  ]}
            ]
        ]
    };

    // Compile into standard NovaPlay Worksheets Bank
    const bank = [];
    for (let c = 1; c <= 7; c++) {
        for (const sub of subjects) {
            const list = syllabus[sub][c - 1] || [];
            list.forEach((sheet, idx) => {
                bank.push({
                    id: `nv-c${c}-${sub.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx + 1}`,
                    title: sheet.title,
                    subject: sub,
                    classLevel: c,
                    topic: sheet.topic,
                    difficulty: sheet.diff,
                    type: 'Printable + Interactive',
                    description: `Real age-banded classroom worksheet for Class ${c} ${sub}. Interactive solving, canvas drawing, auto-score checking, and A4 print ready.`,
                    minutes: sheet.time,
                    questions: sheet.items.length,
                    items: sheet.items,
                    keywords: [sub, sheet.title, sheet.topic, `Class ${c}`, 'test', 'exam', 'practice']
                });
            });
        }
    }

    window.NOVAPLAY_SUBJECTS = subjects;
    window.NOVAPLAY_WORKSHEETS = bank;
})();