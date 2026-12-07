// Quant static bank (arithmetic topics are mostly covered by js/generators.js).
const QDS = ['Statement I alone is sufficient, II alone is not', 'Statement II alone is sufficient, I alone is not', 'Either I alone or II alone is sufficient', 'Both I and II together are needed', 'Even I and II together are not sufficient'];

QB.addPassage('di1', 'DI: Loans sanctioned (in hundreds)',
  'Number of loans sanctioned (in hundreds) by five banks:\n\nBank | 2024 | 2025\nA | 240 | 300\nB | 180 | 210\nC | 320 | 280\nD | 150 | 225\nE | 210 | 245');
QB.addPassage('di2', 'DI: Company expenditure 2025',
  'A company spent ₹50 lakh in 2025, distributed as follows:\n\nSalary 30% | Raw material 25% | Rent 10% | Marketing 15% | Transport 12% | Others 8%');

QB.add('quant', [
  // ---- DI ----
  ['q_di', 'What is the percentage increase in loans sanctioned by Bank D from 2024 to 2025?', ['50%', '40%', '75%', '33.33%', '45%'], 0, '(225 − 150)/150 × 100 = 50%.', 1, 'di1'],
  ['q_di', 'What is the total number of loans (in hundreds) sanctioned by all banks in 2025?', ['1260', '1100', '1240', '1280', '1300'], 0, '300 + 210 + 280 + 225 + 245 = 1260.', 1, 'di1'],
  ['q_di', 'What is the ratio of loans by Bank A in 2024 to loans by Bank E in 2025?', ['48 : 49', '49 : 48', '24 : 25', '8 : 7', '6 : 7'], 0, '240 : 245 = 48 : 49.', 1, 'di1'],
  ['q_di', 'What is the average number of loans (in hundreds) per bank in 2024?', ['220', '210', '225', '230', '252'], 0, '(240 + 180 + 320 + 150 + 210)/5 = 1100/5 = 220.', 1, 'di1'],
  ['q_di', 'Which bank sanctioned fewer loans in 2025 than in 2024?', ['C', 'A', 'B', 'D', 'E'], 0, 'C fell from 320 to 280.', 1, 'di1'],
  ['q_di', 'Loans by Bank B in both years together are what percent of loans by Bank C in both years together?', ['65%', '60%', '70%', '55%', '75%'], 0, '(180 + 210)/(320 + 280) = 390/600 = 65%.', 2, 'di1'],
  ['q_di', 'How much did the company spend on marketing?', ['₹7.5 lakh', '₹6 lakh', '₹5 lakh', '₹15 lakh', '₹8 lakh'], 0, '15% of 50 lakh = 7.5 lakh.', 1, 'di2'],
  ['q_di', 'By how much does salary expenditure exceed rent?', ['₹10 lakh', '₹15 lakh', '₹20 lakh', '₹5 lakh', '₹12 lakh'], 0, '(30 − 10)% of 50 lakh = 10 lakh.', 1, 'di2'],
  ['q_di', 'In a pie chart of this data, what is the central angle for raw material?', ['90°', '72°', '100°', '108°', '80°'], 0, '25% × 360° = 90°.', 1, 'di2'],
  ['q_di', 'Transport expenditure is what percent of salary expenditure?', ['40%', '36%', '45%', '30%', '50%'], 0, '12/30 × 100 = 40%.', 1, 'di2'],
  ['q_di', 'If "Others" expenditure rises by 25% next year and everything else stays the same, what is the new total?', ['₹51 lakh', '₹52 lakh', '₹50.5 lakh', '₹62.5 lakh', '₹54 lakh'], 0, 'Others = ₹4 lakh; 25% more = ₹1 lakh extra ⇒ ₹51 lakh.', 2, 'di2'],
  // ---- Quant data sufficiency ----
  ['q_data_sufficiency', 'What is the value of x?\nI. 3x + 2 = 17\nII. x² = 25', QDS, 0, 'I gives x = 5. II gives x = ±5.', 1],
  ['q_data_sufficiency', 'What is the speed of the train?\nI. It crosses a 200 m platform in 20 s.\nII. It crosses a pole in 12 s.', QDS, 3, 'Together: 200 m extra takes 8 s ⇒ speed = 25 m/s.', 2],
  ['q_data_sufficiency', 'n is an integer. Is n even?\nI. 3n is even.\nII. n + 1 is odd.', QDS, 2, 'Each statement alone forces n to be even.', 2],
  ['q_data_sufficiency', 'What is A\'s age?\nI. A is 5 years older than B.\nII. The sum of their ages is 45.', QDS, 3, 'A + (A − 5) = 45 ⇒ A = 25.', 1],
  // ---- P&C, probability ----
  ['q_pnc_prob', 'In how many ways can the letters of the word LEADER be arranged?', ['360', '720', '120', '180', '240'], 0, '6!/2! (E repeats) = 360.', 2],
  ['q_pnc_prob', 'A bag has 4 red and 6 blue balls. One ball is drawn at random. What is the probability that it is red?', ['2/5', '3/5', '1/4', '2/3', '1/2'], 0, '4/10 = 2/5.', 1],
  ['q_pnc_prob', 'Two dice are thrown. What is the probability that the sum is 7?', ['1/6', '1/9', '5/36', '7/36', '1/12'], 0, 'Favourable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6/36.', 1],
  ['q_pnc_prob', 'In how many ways can a committee of 3 be chosen from 7 people?', ['35', '21', '210', '42', '56'], 0, '7C3 = 35.', 1],
  ['q_pnc_prob', 'A bag has 5 red and 3 green balls. Two balls are drawn at random. What is the probability that both are red?', ['5/14', '5/8', '25/64', '3/14', '10/56'], 0, '5C2/8C2 = 10/28 = 5/14.', 2],
  ['q_pnc_prob', 'In how many ways can 5 people sit around a round table?', ['24', '120', '60', '12', '20'], 0, 'Circular arrangement = (n − 1)! = 4! = 24.', 1],
  ['q_pnc_prob', 'A card is drawn from a pack of 52. What is the probability that it is a king or a heart?', ['4/13', '17/52', '1/4', '1/13', '5/13'], 0, '4 + 13 − 1 (king of hearts) = 16 ⇒ 16/52 = 4/13.', 2],
  // ---- Algebra ----
  ['q_algebra', 'If x + 1/x = 4, find x² + 1/x².', ['14', '16', '18', '12', '15'], 0, '(x + 1/x)² − 2 = 16 − 2 = 14.', 1],
  ['q_algebra', 'If a + b = 10 and ab = 21, find a² + b².', ['58', '79', '100', '42', '62'], 0, '(a + b)² − 2ab = 100 − 42 = 58.', 1],
  ['q_algebra', 'If x + 1/x = 3, find x³ + 1/x³.', ['18', '27', '24', '36', '9'], 0, '(x + 1/x)³ − 3(x + 1/x) = 27 − 9 = 18.', 2],
  ['q_algebra', 'If a − b = 4 and ab = 12, find a³ − b³.', ['208', '64', '144', '172', '196'], 0, '(a − b)³ + 3ab(a − b) = 64 + 144 = 208.', 2],
  ['q_algebra', 'If 2x + 3y = 12 and x − y = 1, find x + y.', ['5', '4', '6', '7', '3'], 0, 'x = y + 1 ⇒ 5y + 2 = 12 ⇒ y = 2, x = 3.', 1],
  ['q_algebra', 'If 2^(x + 1) = 32, find x.', ['4', '5', '3', '6', '16'], 0, '32 = 2⁵ ⇒ x + 1 = 5.', 1],
  ['q_algebra', 'Simplify (a + b)² − (a − b)².', ['4ab', '2ab', '2(a² + b²)', '0', 'a² − b²'], 0, '(a² + 2ab + b²) − (a² − 2ab + b²) = 4ab.', 1],
  // ---- Geometry ----
  ['q_geometry', 'What is the sum of the interior angles of a hexagon?', ['720°', '540°', '900°', '360°', '1080°'], 0, '(n − 2) × 180° = 4 × 180° = 720°.', 1],
  ['q_geometry', 'In triangle ABC, ∠A = 50° and ∠B = 60°. What is the exterior angle at C?', ['110°', '70°', '120°', '100°', '130°'], 0, 'Exterior angle = sum of the two opposite interior angles.', 1],
  ['q_geometry', 'What is each interior angle of a regular octagon?', ['135°', '120°', '140°', '144°', '108°'], 0, '180° − 360°/8 = 135°.', 1],
  ['q_geometry', 'What is the angle in a semicircle?', ['90°', '180°', '60°', '45°', '120°'], 0, 'Angle subtended by a diameter on the circle is a right angle.', 1],
  ['q_geometry', 'The centroid divides each median in the ratio:', ['2 : 1', '1 : 1', '3 : 1', '1 : 2', '3 : 2'], 0, 'From the vertex, 2 : 1.', 1],
  ['q_geometry', 'A point is 13 cm from the centre of a circle of radius 5 cm. What is the length of the tangent from the point?', ['12 cm', '8 cm', '18 cm', '10 cm', '√194 cm'], 0, '√(13² − 5²) = √144 = 12.', 1],
  ['q_geometry', 'The diagonals of a rhombus are 16 cm and 12 cm. What is its side?', ['10 cm', '14 cm', '8 cm', '12 cm', '20 cm'], 0, 'Diagonals bisect at right angles: √(8² + 6²) = 10.', 1],
  // ---- Trigonometry ----
  ['q_trigonometry', 'Find sin²30° + cos²30°.', ['1', '1/2', '3/4', '√3/2', '2'], 0, 'sin²θ + cos²θ = 1 for every θ.', 1],
  ['q_trigonometry', 'Find sin 30° + cos 60°.', ['1', '1/2', '√3', '√3/2', '0'], 0, '1/2 + 1/2 = 1.', 1],
  ['q_trigonometry', 'If sin θ = 3/5 and θ is acute, find tan θ.', ['3/4', '4/3', '4/5', '5/4', '3/5'], 0, 'cos θ = 4/5 ⇒ tan θ = 3/4.', 1],
  ['q_trigonometry', 'Find sec²θ − tan²θ.', ['1', '0', '−1', 'sin²θ', '2'], 0, 'Standard identity.', 1],
  ['q_trigonometry', 'A 10 m ladder leans against a wall making 60° with the ground. How high up the wall does it reach?', ['5√3 m', '5 m', '10√3 m', '10 m', '5√2 m'], 0, 'Height = 10 × sin 60° = 10 × √3/2.', 2],
  ['q_trigonometry', 'From a point 30 m from the foot of a tower, the angle of elevation of its top is 45°. Find the height of the tower.', ['30 m', '30√3 m', '15 m', '10√3 m', '60 m'], 0, 'tan 45° = 1 = h/30.', 1],
  ['q_trigonometry', 'Find sin 60° cos 30° + cos 60° sin 30°.', ['1', '0', '1/2', '√3/2', '√3'], 0, 'sin(A + B) = sin 90° = 1. (3/4 + 1/4 = 1)', 2],
  // ---- Statistics ----
  ['q_statistics', 'Find the mean of 4, 8, 12, 16, 20.', ['12', '10', '14', '60', '16'], 0, '60/5 = 12.', 1],
  ['q_statistics', 'Find the median of 3, 7, 9, 2, 5.', ['5', '7', '3', '9', '5.2'], 0, 'Sorted: 2, 3, 5, 7, 9 → middle = 5.', 1],
  ['q_statistics', 'Find the mode of 2, 3, 3, 5, 7, 3, 5.', ['3', '5', '2', '7', '4'], 0, '3 appears most often (three times).', 1],
  ['q_statistics', 'The empirical relation between mean, median and mode is:', ['Mode = 3 Median − 2 Mean', 'Mode = 2 Median − 3 Mean', 'Mean = 3 Median − 2 Mode', 'Median = 3 Mode − 2 Mean', 'Mode = Mean + Median'], 0, 'Karl Pearson\'s empirical formula.', 2],
  // ---- Mensuration (extra) ----
  ['q_mensuration', 'The perimeter of an equilateral triangle is 18 cm. Find its area.', ['9√3 cm²', '18√3 cm²', '36 cm²', '6√3 cm²', '12√3 cm²'], 0, 'Side 6 ⇒ (√3/4) × 36 = 9√3.', 1],
  ['q_mensuration', 'Find the volume of a sphere of radius 3 cm.', ['36π cm³', '27π cm³', '12π cm³', '108π cm³', '9π cm³'], 0, '(4/3)π × 27 = 36π.', 1]
]);
