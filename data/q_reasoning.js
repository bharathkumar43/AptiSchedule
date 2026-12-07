// Reasoning question bank. Row: [topic, question, options, answerIndex, explanation, level, passageId]
const SYL = ['Only I follows', 'Only II follows', 'Either I or II follows', 'Neither I nor II follows', 'Both I and II follow'];
const DS = ['Statement I alone is sufficient, II alone is not', 'Statement II alone is sufficient, I alone is not', 'Either I alone or II alone is sufficient', 'Both I and II together are needed', 'Even I and II together are not sufficient'];
const ASM = ['Only assumption I is implicit', 'Only assumption II is implicit', 'Either I or II is implicit', 'Neither I nor II is implicit', 'Both I and II are implicit'];

QB.addPassage('seat1', 'Linear seating (7 persons)',
  'Seven friends A, B, C, D, E, F and G sit in a straight row facing north (not necessarily in this order).\n• D sits at one of the extreme ends.\n• Only two persons sit between D and B.\n• A sits immediately to the right of B.\n• F sits at an extreme end.\n• G sits immediately to the left of F.\n• E is not an immediate neighbour of D.');
QB.addPassage('seat2', 'Circular seating (6 persons, facing centre)',
  'Six persons P, Q, R, S, T and U sit around a circular table facing the centre (not necessarily in this order).\n• T sits second to the left of P.\n• Q sits immediately to the left of T.\n• S sits immediately to the right of P.\n• R is not an immediate neighbour of S.\n(Facing the centre: left = clockwise, right = anticlockwise.)');
QB.addPassage('floor1', 'Floor puzzle (5 floors)',
  'Five persons A, B, C, D and E live on different floors of a 5-floor building. The ground floor is numbered 1 and the top floor 5.\n• D lives on an odd-numbered floor below E.\n• Only two persons live between D and A.\n• C lives on a floor above A.\n• B lives immediately below E.');
QB.addPassage('sched1', 'Day scheduling (Monday–Friday)',
  'Five persons P, Q, R, S and T attend a seminar, one on each day from Monday to Friday of the same week.\n• P attends immediately after R.\n• Q attends on Friday.\n• Only one person attends between P and S.\n• S attends on some day after T.\n• R attends before Wednesday.');
QB.addPassage('io1', 'Input–Output machine',
  'A machine rearranges words and numbers step by step. In each step, the next word in dictionary order is moved to the extreme left, and the next number in increasing order is moved to the extreme right.\n\nInput: 57 dog 12 cat 89 egg 34 bat\nStep I: bat 57 dog cat 89 egg 34 12\n(continue the same rule until every element is arranged)');
QB.addPassage('code1', 'Code language',
  'In a certain code language:\n"bank loan rate" is written as "ka pi zo"\n"loan is easy" is written as "pi mu te"\n"easy rate cut" is written as "te zo na"');

QB.add('reasoning', [
  // ---- Syllogism ----
  ['r_syllogism', 'Statements: All pens are books. Some books are tables.\nConclusions: I. Some tables are pens. II. Some books are pens.', SYL, 1, 'All pens are books ⇒ some books are pens (II). No definite link between tables and pens.', 1],
  ['r_syllogism', 'Statements: All cats are dogs. All dogs are rats.\nConclusions: I. All cats are rats. II. Some rats are dogs.', SYL, 4, 'All cats → dogs → rats (I). All dogs are rats ⇒ some rats are dogs (II).', 1],
  ['r_syllogism', 'Statements: Some A are B. No B is C.\nConclusions: I. Some A are not C. II. No A is C.', SYL, 0, 'The A that are B can never be C ⇒ some A are not C. Other A may be C, so II is not definite.', 2],
  ['r_syllogism', 'Statements: No flower is a tree. All trees are plants.\nConclusions: I. Some plants are not flowers. II. No plant is a flower.', SYL, 0, 'The plants that are trees are not flowers (I). Other plants may be flowers.', 2],
  ['r_syllogism', 'Statements: Some boys are girls. Some girls are students.\nConclusions: I. Some boys are students. II. No boy is a student.', SYL, 2, 'Neither is definite, but "some" and "no" between the same terms form a complementary pair ⇒ Either I or II.', 2],
  ['r_syllogism', 'Statements: All banks are offices. No office is a shop.\nConclusions: I. No bank is a shop. II. Some shops are banks.', SYL, 0, 'Banks lie inside offices, which have no overlap with shops.', 1],
  ['r_syllogism', 'Statements: Only a few red are blue. All blue are green.\nConclusions: I. Some red are green. II. All red being blue is a possibility.', SYL, 0, '"Only a few red are blue" means some red are blue and some are not. So II is impossible; I follows through blue.', 3],
  ['r_syllogism', 'Statements: Some phones are laptops. All laptops are tablets.\nConclusions: I. Some tablets are phones. II. All phones being tablets is a possibility.', SYL, 4, 'Phones that are laptops are tablets (I). Nothing prevents all phones from being tablets (II).', 2],
  ['r_syllogism', 'Statements: No man is a woman. Some women are doctors.\nConclusions: I. Some doctors are not men. II. Some men are doctors.', SYL, 0, 'The doctors who are women are not men (I). II is not definite.', 2],
  ['r_syllogism', 'Statements: All rivers are lakes. All lakes are ponds.\nConclusions: I. All ponds are rivers. II. Some ponds are lakes.', SYL, 1, '"All lakes are ponds" ⇒ some ponds are lakes. The reverse of an "all" statement is not definite.', 1],
  // ---- Blood relations ----
  ['r_blood', 'Pointing to a man, Rita said, "He is the son of my grandfather\'s only son." How is the man related to Rita?', ['Brother', 'Cousin', 'Uncle', 'Father', 'Nephew'], 0, 'Her grandfather\'s only son is her father; her father\'s son is her brother.', 1],
  ['r_blood', 'A is the brother of B. B is the sister of C. C is the father of D. How is A related to D?', ['Uncle', 'Father', 'Brother', 'Grandfather', 'Cousin'], 0, 'A, B and C are siblings; A is male; C is D\'s father ⇒ A is D\'s uncle.', 1],
  ['r_blood', 'P is the mother of Q. Q is the sister of R. R is the son of S. How is S related to P?', ['Husband', 'Son', 'Brother', 'Father', 'Cannot be determined'], 0, 'R\'s parents are P (mother) and S, so S is the father ⇒ P\'s husband.', 2],
  ['r_blood', 'Introducing a woman, Arun said, "She is the daughter of the only child of my mother." How is the woman related to Arun?', ['Daughter', 'Sister', 'Niece', 'Cousin', 'Wife'], 0, 'The only child of Arun\'s mother is Arun himself.', 1],
  ['r_blood', 'If A + B means A is the father of B, A − B means A is the wife of B, and A × B means A is the brother of B, what does P + Q − R mean?', ['P is the father-in-law of R', 'P is the father of R', 'P is the brother of R', 'P is the uncle of R', 'P is the grandfather of R'], 0, 'P is father of Q; Q is wife of R ⇒ P is R\'s father-in-law.', 2],
  ['r_blood', 'M is the son of N. N is the daughter of O. O is the husband of P. How is M related to P?', ['Grandson', 'Son', 'Nephew', 'Brother', 'Son-in-law'], 0, 'N is the daughter of O and P; M is N\'s son ⇒ P\'s grandson.', 1],
  ['r_blood', 'Pointing to a girl in a photo, a man said, "Her mother is the only daughter of my mother." How is the man related to the girl?', ['Maternal uncle', 'Father', 'Brother', 'Cousin', 'Grandfather'], 0, 'The only daughter of his mother is his sister, who is the girl\'s mother.', 2],
  ['r_blood', 'A\'s mother is B\'s sister. B is C\'s daughter. How is A related to C?', ['Grandchild', 'Son', 'Nephew', 'Brother', 'Uncle'], 0, 'A\'s mother is also C\'s daughter, so A is C\'s grandchild (gender unknown).', 2],
  // ---- Seating ----
  ['r_seating', 'Who sits exactly in the middle of the row?', ['B', 'E', 'A', 'C', 'G'], 0, 'Final order (left to right): D C E B A G F. G must be left of F, so F = right end, D = left end, B = 4th, A = 5th, E = 3rd, C = 2nd.', 2, 'seat1'],
  ['r_seating', 'How many persons sit between C and G?', ['Three', 'Two', 'Four', 'One', 'None'], 0, 'D C E B A G F → E, B, A are between C and G.', 2, 'seat1'],
  ['r_seating', 'Who sits second to the right of E?', ['A', 'B', 'G', 'C', 'F'], 0, 'E is 3rd; 5th is A.', 2, 'seat1'],
  ['r_seating', 'Which pair sits at the two extreme ends?', ['D and F', 'D and G', 'C and F', 'A and D', 'B and F'], 0, 'D C E B A G F.', 1, 'seat1'],
  ['r_seating', 'What is the position of C with respect to A?', ['Third to the left', 'Second to the left', 'Third to the right', 'Immediate left', 'Fourth to the left'], 0, 'C is 2nd, A is 5th ⇒ C is third to the left of A.', 2, 'seat1'],
  ['r_seating', 'Who sits opposite P?', ['Q', 'R', 'S', 'T', 'U'], 0, 'Clockwise from P: P, R, T, Q, U, S. Opposite of P is Q.', 2, 'seat2'],
  ['r_seating', 'Who sits immediately to the left of U?', ['S', 'Q', 'P', 'R', 'T'], 0, 'Left = clockwise. After U comes S.', 2, 'seat2'],
  ['r_seating', 'Who sits between R and Q?', ['T', 'P', 'U', 'S', 'None'], 0, 'Clockwise: P, R, T, Q, U, S.', 2, 'seat2'],
  ['r_seating', 'Who sits opposite R?', ['U', 'S', 'Q', 'T', 'P'], 0, 'R is seat 2 of 6, so opposite is seat 5 = U.', 2, 'seat2'],
  ['r_seating', 'Moving clockwise from S to T, how many persons sit between them?', ['Two', 'One', 'Three', 'Four', 'None'], 0, 'S → P → R → T: P and R are between them.', 2, 'seat2'],
  // ---- Puzzles ----
  ['r_puzzles', 'Who lives on the topmost floor?', ['C', 'A', 'E', 'B', 'D'], 0, 'If D were on 5 it could not be below E, so D = 1 and A = 4. C is above A, so C = 5. B is immediately below E, so B = 2 and E = 3.', 2, 'floor1'],
  ['r_puzzles', 'Who lives immediately above B?', ['E', 'A', 'D', 'C', 'No one'], 0, 'Floors: 5 C, 4 A, 3 E, 2 B, 1 D.', 2, 'floor1'],
  ['r_puzzles', 'How many persons live between D and C?', ['Three', 'Two', 'One', 'Four', 'None'], 0, 'D = 1, C = 5 ⇒ B, E and A are between them.', 2, 'floor1'],
  ['r_puzzles', 'On which floor does E live?', ['3', '2', '4', '5', '1'], 0, '5 C, 4 A, 3 E, 2 B, 1 D.', 2, 'floor1'],
  ['r_puzzles', 'Which of the following is true?', ['A lives immediately below C', 'B lives on floor 3', 'E lives above A', 'D lives immediately below E', 'C lives on floor 4'], 0, 'A is on 4 and C is on 5.', 2, 'floor1'],
  ['r_puzzles', 'Who attends on Wednesday?', ['T', 'P', 'S', 'R', 'Q'], 0, 'R before Wednesday and P right after R. If R = Tuesday, P = Wednesday and S = Monday, but then T is after S, which is not allowed. So R = Monday, P = Tuesday, S = Thursday, T = Wednesday, Q = Friday.', 3, 'sched1'],
  ['r_puzzles', 'Who attends immediately before Q?', ['S', 'T', 'P', 'R', 'No one'], 0, 'Mon R, Tue P, Wed T, Thu S, Fri Q.', 3, 'sched1'],
  ['r_puzzles', 'How many persons attend between R and S?', ['Two', 'One', 'Three', 'None', 'Four'], 0, 'R Monday, S Thursday ⇒ P and T in between.', 3, 'sched1'],
  ['r_puzzles', 'On which day does P attend?', ['Tuesday', 'Monday', 'Wednesday', 'Thursday', 'Friday'], 0, 'Mon R, Tue P, Wed T, Thu S, Fri Q.', 3, 'sched1'],
  // ---- Input–Output ----
  ['r_input_output', 'How many steps are needed to complete the arrangement?', ['Four', 'Three', 'Five', 'Six', 'Seven'], 0, 'Steps: I bat…12; II cat bat 57 dog 89 egg 12 34; III dog cat bat 89 egg 12 34 57; IV egg dog cat bat 12 34 57 89.', 2, 'io1'],
  ['r_input_output', 'Which of the following is Step II?', ['cat bat 57 dog 89 egg 12 34', 'bat cat 57 dog 89 egg 12 34', 'cat bat dog 57 89 egg 12 34', 'cat bat 57 dog egg 89 12 34', 'cat bat 57 89 dog egg 12 34'], 0, 'From Step I take out cat and 34: cat + (bat 57 dog 89 egg 12) + 34.', 2, 'io1'],
  ['r_input_output', 'In Step III, which element is third from the left?', ['bat', 'cat', '89', 'dog', 'egg'], 0, 'Step III: dog cat bat 89 egg 12 34 57.', 2, 'io1'],
  ['r_input_output', 'Which of the following is the last step?', ['egg dog cat bat 12 34 57 89', 'bat cat dog egg 12 34 57 89', 'egg dog cat bat 89 57 34 12', 'dog cat bat egg 12 34 57 89', 'egg dog bat cat 12 34 57 89'], 0, 'Step IV: take out egg and 89.', 2, 'io1'],
  // ---- Coding (sentence / new pattern) ----
  ['r_coding', 'What is the code for "bank"?', ['ka', 'pi', 'zo', 'te', 'mu'], 0, '"loan" (in 1 & 2) = pi; "rate" (in 1 & 3) = zo; so "bank" = ka.', 2, 'code1'],
  ['r_coding', 'What is the code for "cut"?', ['na', 'te', 'zo', 'mu', 'ka'], 0, '"easy" (in 2 & 3) = te; "rate" = zo; so "cut" = na.', 2, 'code1'],
  // ---- Data sufficiency ----
  ['r_data_suff', 'How is M related to N?\nI. M is the brother of N\'s father.\nII. N is the son of M\'s sister.', DS, 2, 'I: M is N\'s paternal uncle. II: M is N\'s maternal uncle. Each alone answers.', 2],
  ['r_data_suff', 'Who is the tallest among A, B and C?\nI. A is taller than B.\nII. C is shorter than B.', DS, 3, 'Together: A > B > C ⇒ A is the tallest.', 1],
  ['r_data_suff', 'What is the code for "sky"?\nI. "blue sky clear" is written as "ta na pa".\nII. "sky is clear" is written as "pa ra ta".', DS, 4, 'Common words "sky, clear" share codes "ta, pa" – we cannot tell which is which.', 2],
  ['r_data_suff', 'On which day of the week is Ravi\'s birthday?\nI. His mother says it is after Wednesday but before Friday.\nII. His sister says it is on Thursday.', DS, 2, 'Both statements independently give Thursday.', 1],
  ['r_data_suff', 'In which direction is P from Q?\nI. P is to the north of R.\nII. R is to the west of Q.', DS, 3, 'Together: P is north of a point that is west of Q ⇒ P is north-west of Q.', 2],
  // ---- Critical reasoning ----
  ['r_critical', 'Statement: "Use our toothpaste for whiter teeth." – an advertisement.\nAssumptions: I. People want whiter teeth. II. People are influenced by advertisements.', ASM, 4, 'An advert assumes both the desire and that ads influence buyers.', 1],
  ['r_critical', 'Statement: The government has decided to make yoga compulsory in all schools.\nAssumptions: I. Yoga is beneficial for students. II. Students do not like yoga.', ASM, 0, 'The decision assumes benefit; nothing implies dislike.', 1],
  ['r_critical', 'Statement: Several cases of food poisoning were reported after a wedding feast in a village.\nCourses of action: I. The health department should send a medical team immediately. II. All weddings in the village should be banned.', ['Only I follows', 'Only II follows', 'Either I or II follows', 'Neither I nor II follows', 'Both I and II follow'], 0, 'I solves the immediate problem; II is extreme and impractical.', 1],
  ['r_critical', 'Statement I: The RBI raised the repo rate by 50 basis points.\nStatement II: Banks increased interest rates on home loans.', ['Statement I is the cause and Statement II is its effect', 'Statement II is the cause and Statement I is its effect', 'Both statements are independent causes', 'Both statements are effects of independent causes', 'Both statements are effects of some common cause'], 0, 'A higher repo rate raises banks\' cost of funds, so loan rates rise.', 1],
  ['r_critical', 'Statement: All employees of the bank who completed the training were promoted. Ravi, an employee of the bank, was not promoted.\nWhich of the following definitely follows?', ['Ravi did not complete the training', 'Ravi completed the training', 'Ravi will be promoted next year', 'The training is not useful', 'Only Ravi was not promoted'], 0, 'If he had completed it, he would have been promoted (contrapositive).', 2],
  // ---- Analogy ----
  ['r_analogy', 'Doctor : Hospital :: Teacher : ?', ['School', 'Book', 'Student', 'Exam', 'Library'], 0, 'Place of work.', 1],
  ['r_analogy', '8 : 64 :: 11 : ?', ['121', '132', '110', '144', '99'], 0, 'Square: 8² = 64, 11² = 121.', 1],
  ['r_analogy', 'ACE : BDF :: GIK : ?', ['HJL', 'HIJ', 'IKM', 'GHI', 'HKL'], 0, 'Each letter +1.', 1],
  ['r_analogy', 'Bird : Nest :: Bee : ?', ['Hive', 'Den', 'Burrow', 'Stable', 'Kennel'], 0, 'Home of the creature.', 1],
  ['r_analogy', '3 : 27 :: 5 : ?', ['125', '25', '75', '150', '100'], 0, 'Cube: 3³ = 27, 5³ = 125.', 1],
  ['r_analogy', 'Pen : Write :: Knife : ?', ['Cut', 'Sharp', 'Steel', 'Kitchen', 'Fork'], 0, 'Tool : function.', 1],
  ['r_analogy', 'Cow : Calf :: Dog : ?', ['Puppy', 'Kitten', 'Cub', 'Foal', 'Lamb'], 0, 'Animal : young one.', 1],
  // ---- Classification ----
  ['r_classification', 'Find the odd one out.', ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter'], 0, 'The Moon is a satellite, the rest are planets.', 1],
  ['r_classification', 'Find the odd one out.', ['144', '27', '64', '125', '216'], 0, '144 is not a perfect cube.', 1],
  ['r_classification', 'Find the odd one out.', ['Mango', 'Rose', 'Lotus', 'Lily', 'Jasmine'], 0, 'Mango is a fruit; others are flowers.', 1],
  ['r_classification', 'Find the odd one out.', ['MOP', 'BCD', 'FGH', 'JKL', 'RST'], 0, 'MOP letters are not consecutive.', 1],
  ['r_classification', 'Find the odd one out.', ['21', '11', '13', '17', '23'], 0, '21 = 3 × 7 is not prime.', 1],
  ['r_classification', 'Find the odd one out.', ['Bank', 'Rupee', 'Dollar', 'Yen', 'Euro'], 0, 'Others are currencies.', 1],
  // ---- Mathematical operations ----
  ['r_math_ops', 'If "+" means "×", "−" means "÷", "×" means "−" and "÷" means "+", find 8 + 6 − 3 × 4 ÷ 2.', ['14', '16', '18', '12', '10'], 0, '8 × 6 ÷ 3 − 4 + 2 = 16 − 4 + 2 = 14.', 2],
  ['r_math_ops', 'If A means "+", B means "−", C means "×" and D means "÷", find 20 D 4 C 3 A 6 B 2.', ['19', '21', '17', '23', '15'], 0, '20 ÷ 4 × 3 + 6 − 2 = 15 + 6 − 2 = 19.', 2],
  ['r_math_ops', 'Find the missing number:\nRow 1: 2, 3, 13\nRow 2: 4, 5, 41\nRow 3: 6, 1, ?', ['37', '35', '36', '49', '43'], 0, 'Third = first² + second²: 36 + 1 = 37.', 2],
  ['r_math_ops', 'If 3 * 4 = 25 and 5 * 12 = 169, then 6 * 8 = ?', ['100', '48', '64', '196', '14'], 0, 'a * b = a² + b²: 36 + 64 = 100.', 1],
  // ---- Venn / sets ----
  ['r_venn', 'In a group of 60 people, 35 like tea, 30 like coffee and 10 like both. How many like neither?', ['5', '10', '15', '0', '25'], 0, 'At least one = 35 + 30 − 10 = 55. Neither = 60 − 55 = 5.', 1],
  ['r_venn', 'In a class, 25 students play cricket, 20 play football and 8 play both. How many play at least one game?', ['37', '45', '33', '53', '29'], 0, '25 + 20 − 8 = 37.', 1],
  ['r_venn', 'Which arrangement best describes Mammals, Whales and Fish?', ['Whales fully inside Mammals; Fish separate', 'Whales inside Fish; Mammals separate', 'All three overlap partly', 'All three completely separate', 'Fish inside Mammals'], 0, 'Whales are mammals; fish are a different class.', 1],
  // ---- Word arrangement, calendar, clock ----
  ['r_dictionary', 'Arrange in dictionary order: 1. Banana 2. Bandit 3. Banner 4. Band 5. Bang', ['1, 4, 2, 5, 3', '1, 4, 5, 2, 3', '4, 1, 2, 5, 3', '1, 2, 4, 5, 3', '1, 4, 2, 3, 5'], 0, 'Banana, Band, Bandit, Bang, Banner.', 1],
  ['r_dictionary', 'What is the angle between the hands of a clock at 3:40?', ['130°', '120°', '140°', '110°', '150°'], 0, '|30H − 5.5M| = |90 − 220| = 130°.', 2],
  ['r_dictionary', 'If 1 January 2026 is a Thursday, what day is 1 January 2027?', ['Friday', 'Thursday', 'Saturday', 'Wednesday', 'Sunday'], 0, '2026 is not a leap year: 365 days = 52 weeks + 1 odd day.', 1],
  ['r_dictionary', 'What is the angle between the hands of a clock at 7:20?', ['100°', '90°', '110°', '120°', '80°'], 0, '|30 × 7 − 5.5 × 20| = |210 − 110| = 100°.', 2],
  ['r_dictionary', 'How many odd days are there in a leap year?', ['2', '1', '0', '3', '7'], 0, '366 = 52 weeks + 2 days.', 1],
  // ---- Non-verbal (text-based) ----
  ['r_nonverbal', 'A clock seen in a mirror shows 3:15. What is the actual time?', ['8:45', '9:45', '8:15', '9:15', '3:45'], 0, 'Actual = 11:60 − mirror time = 11:60 − 3:15 = 8:45.', 2],
  ['r_nonverbal', 'A cube painted on all faces is cut into 27 equal small cubes. How many small cubes have exactly two faces painted?', ['12', '8', '6', '1', '24'], 0, 'Edge cubes (not corners): 12 × (3 − 2) = 12.', 2],
  ['r_nonverbal', 'A cube painted on all faces is cut into 27 equal small cubes. How many have no face painted?', ['1', '0', '8', '6', '12'], 0, 'Inner cube: (3 − 2)³ = 1.', 1],
  ['r_nonverbal', 'A cube painted on all faces is cut into 64 equal small cubes. How many have exactly one face painted?', ['24', '8', '16', '32', '12'], 0, '6 faces × (4 − 2)² = 24.', 2],
  ['r_nonverbal', 'On a standard die, opposite faces add up to 7. Which number is opposite 2?', ['5', '4', '6', '3', '1'], 0, '2 + 5 = 7.', 1]
]);
