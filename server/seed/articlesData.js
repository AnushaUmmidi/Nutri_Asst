const articlesData = [
  {
    title: 'Understanding Balanced Diets: The Botanical Plate Principle',
    slug: 'understanding-balanced-diets',
    topic: 'Balanced Diets',
    readTimeMinutes: 4,
    summary:
      'Learn how combining colorful vegetables, quality proteins, whole grains, and healthy fats creates steady daily nourishment without rigid rules.',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'What Makes a Meal Balanced?',
        body: 'A balanced plate brings together all key food groups in thoughtful proportions. Filling roughly half your plate with non-starchy vegetables, a quarter with lean or plant-based proteins, and a quarter with fiber-rich whole grains or starchy foods helps provide sustained energy and satiety.',
      },
      {
        heading: 'Diversity Over Perfection',
        body: 'Nutritional adequacy is built across days and weeks rather than a single meal. Rotating grains (like chapati, brown rice, millets, and oats), varied pulses, and seasonal produce broadens your micronutrient spectrum naturally.',
      },
    ],
    keyTakeaways: [
      'Aim for colorful produce at every major meal.',
      'Pair carbohydrates with protein or healthy fat to steady energy.',
      'Consistency across the week matters more than any single meal.',
    ],
  },
  {
    title: 'Macronutrients Explained: Calories, Protein, Carbs & Fats',
    slug: 'macronutrients-explained',
    topic: 'Macronutrients',
    readTimeMinutes: 5,
    summary:
      'A clear breakdown of how protein, carbohydrates, and dietary fats contribute calories and distinct roles in daily energy and recovery.',
    imageUrl:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Energy Density of Macronutrients',
        body: 'Carbohydrates and protein each provide roughly 4 kcal per gram, while dietary fat provides about 9 kcal per gram. Understanding this helps explain why calorie-dense foods like nuts and oils fit best in mindful portions.',
      },
      {
        heading: 'Working Together',
        body: 'Each macronutrient serves complementary roles: carbohydrates fuel daily movement and brain function, protein supplies amino acids for tissue repair, and fats aid fat-soluble vitamin absorption and cell structure.',
      },
    ],
    keyTakeaways: [
      'Protein & Carbs = ~4 kcal/g; Fat = ~9 kcal/g.',
      'No single macronutrient is inherently good or bad.',
      'Goal-based ratios shift gently depending on weight or fitness focus.',
    ],
  },
  {
    title: 'Micronutrients: Vitamins & Minerals That Power Everyday Health',
    slug: 'micronutrients-vitamins-minerals',
    topic: 'Micronutrients',
    readTimeMinutes: 4,
    summary:
      'Explore why iron, calcium, vitamin C, and potassium matter even in milligram quantities, and which everyday whole foods supply them.',
    imageUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Small Quantities, Big Impact',
        body: 'Unlike macronutrients needed in tens or hundreds of grams, vitamins and minerals are measured in milligrams or micrograms. Yet they enable enzyme activity, oxygen transport, and bone maintenance.',
      },
      {
        heading: 'Smart Food Pairings',
        body: 'Pairing plant iron sources like spinach or lentils with vitamin C-rich foods such as lemon juice, tomatoes, or oranges naturally enhances iron absorption.',
      },
    ],
    keyTakeaways: [
      'Whole foods deliver micronutrients alongside helpful phytonutrients.',
      'Vitamin C improves non-heme iron absorption from lentils and greens.',
      'Dairy, fortified alternatives, and sesame/leafy greens contribute calcium.',
    ],
  },
  {
    title: 'Protein Fundamentals Across Vegetarian & Mixed Diets',
    slug: 'protein-fundamentals',
    topic: 'Protein',
    readTimeMinutes: 5,
    summary:
      'How to meet daily protein estimates through dal, paneer, curd, soy, eggs, fish, or poultry, distributed evenly across meals.',
    imageUrl:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Distributing Protein Through the Day',
        body: 'Rather than concentrating most protein at dinner, spreading 15-30g of protein across breakfast, lunch, and dinner supports steady fullness and muscle protein synthesis.',
      },
      {
        heading: 'Plant & Traditional Combinations',
        body: 'Combining grains and legumes—such as rice with dal, idli with sambar, or chapati with chickpeas—creates a complementary amino acid profile in traditional cuisines.',
      },
    ],
    keyTakeaways: [
      'Include a clear protein anchor at breakfast, not just dinner.',
      'Legumes, dairy/tofu, eggs, and lean meats each offer versatile options.',
      'Sprouts and roasted chana make practical high-protein snacks.',
    ],
  },
  {
    title: 'Carbohydrates: Choosing Complex Whole Grains Over Refined Sugars',
    slug: 'carbohydrates-complex-whole-grains',
    topic: 'Carbohydrates',
    readTimeMinutes: 4,
    summary:
      'Distinguish slow-digesting complex carbohydrates from added sugars to keep afternoon energy steady and avoid mid-day crashes.',
    imageUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Whole Grains & Glycemic Steadiness',
        body: 'Intact grains like rolled oats, brown rice, quinoa, and whole wheat retain their bran and germ. This slows digestion and delivers B vitamins, minerals, and fiber.',
      },
      {
        heading: 'Practical Everyday Swaps',
        body: 'Blending brown rice with white rice or pairing polished rice with generous dal and fibrous vegetables moderates the overall meal response without feeling restrictive.',
      },
    ],
    keyTakeaways: [
      'Prioritize whole grains, legumes, fruits, and root vegetables.',
      'Watch hidden liquid sugars in sweetened teas, sodas, and juices.',
      'Fiber slows carbohydrate absorption for steadier alertness.',
    ],
  },
  {
    title: 'Healthy Fats: Nuts, Seeds & Heart-Smart Cooking Oils',
    slug: 'healthy-fats-guide',
    topic: 'Healthy Fats',
    readTimeMinutes: 4,
    summary:
      'Why unsaturated fats from almonds, walnuts, chia seeds, and avocados belong in a balanced wellness plan—and how to portion them.',
    imageUrl:
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Quality Matters Most',
        body: 'Monounsaturated and polyunsaturated fats—including omega-3 fatty acids found in walnuts, chia seeds, flaxseeds, and fatty fish—support cell membranes and nutrient absorption.',
      },
      {
        heading: 'Mindful Measurement',
        body: 'Because fats contain 9 kcal per gram, measuring cooking oils with a teaspoon rather than pouring freely helps keep calorie intake aligned with your targets.',
      },
    ],
    keyTakeaways: [
      'Favor nuts, seeds, olive/mustard oil, and fatty fish over deep-fried snacks.',
      'A small handful (20-30g) of nuts makes a satisfying nutrient-dense snack.',
      'Measure cooking oils to keep daily calories predictable.',
    ],
  },
  {
    title: 'Dietary Fiber: Supporting Digestion & Satiety Naturally',
    slug: 'dietary-fiber-wellness',
    topic: 'Fiber',
    readTimeMinutes: 4,
    summary:
      'Understand soluble and insoluble fiber, why 25-38g daily is a common reference range, and how to increase fiber comfortably.',
    imageUrl:
      'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Soluble vs. Insoluble Fiber',
        body: 'Soluble fiber (oats, apples, lentils, chia) forms a gentle gel that slows digestion, while insoluble fiber (whole wheat, leafy greens, vegetable skins) promotes regular movement.',
      },
      {
        heading: 'Increase Gradually With Water',
        body: 'Boosting fiber abruptly without adequate fluids can cause temporary bloating. Step up intake over 1-2 weeks alongside consistent water consumption.',
      },
    ],
    keyTakeaways: [
      'Eat whole fruits instead of strained fruit juices.',
      'Legumes and sprouts are powerhouse sources of fiber.',
      'Pair increased fiber intake with steady daily hydration.',
    ],
  },
  {
    title: 'Hydration Habits: Why Daily Water Intake Shapes Energy & Focus',
    slug: 'hydration-habits',
    topic: 'Hydration',
    readTimeMinutes: 3,
    summary:
      'Practical cues to meet your daily fluid estimate without overthinking, plus how climate, exercise, and food moisture contribute.',
    imageUrl:
      'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Even Mild Dehydration Affects Alertness',
        body: 'Water regulates body temperature, transports nutrients, and supports cognitive clarity. Mild fluid deficits often feel like fatigue or mistaken hunger cues.',
      },
      {
        heading: 'Habit Stacking for Hydration',
        body: 'Linking a 250 ml glass of water to existing routines—upon waking, before each main meal, and after activity—makes daily targets effortless.',
      },
    ],
    keyTakeaways: [
      'Keep a measured bottle nearby so tracking in millilitres is simple.',
      'Adjust fluid intake upward in warm weather or during workouts.',
      'Unsweetened buttermilk, herbal tea, and watery fruits also contribute fluids.',
    ],
  },
  {
    title: 'Portion Control Without Counting Every Crumb',
    slug: 'portion-control-guide',
    topic: 'Portion Control',
    readTimeMinutes: 4,
    summary:
      'Use visual hand-portion guides, smaller plates, and gram awareness for staples so healthy eating remains practical long term.',
    imageUrl:
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Building Intuitive Visual Calibration',
        body: 'Weighing or measuring staple foods like cooked rice, oats, paneer, and nuts for a couple of weeks trains your eye so estimating portions later becomes natural.',
      },
      {
        heading: 'Slow Down to Notice Fullness Signals',
        body: 'Eating without screens and pausing halfway through a meal gives satiety signals 15-20 minutes to register.',
      },
    ],
    keyTakeaways: [
      'Serve calorie-dense toppings (nuts, cheese, oils) in measured portions.',
      'Start meals with water or a vegetable salad to moderate pace.',
      'Track servings accurately to learn true baseline habits.',
    ],
  },
  {
    title: 'Building Healthy Eating Habits That Actually Last',
    slug: 'healthy-eating-habits',
    topic: 'Healthy Habits',
    readTimeMinutes: 5,
    summary:
      'Shift away from all-or-nothing dieting toward environment design, weekly meal planning, and compassionate consistency.',
    imageUrl:
      'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Design Your Environment',
        body: 'Keeping washed fruit, roasted sprouts, or portioned nuts visible—and planning a simple weekly grocery list—reduces impulsive takeout decisions on busy evenings.',
      },
      {
        heading: 'The 80/20 Flexibility Mindset',
        body: 'Sustainable nutrition leaves room for social celebrations and favorite foods without guilt, returning calmly to balanced routines at the very next meal.',
      },
    ],
    keyTakeaways: [
      'Plan 3-5 reliable go-to meals for hectic weekdays.',
      'Shop from a structured grocery list to cut food waste and impulse buys.',
      'Focus on progress trends over weeks rather than single-day perfection.',
    ],
  },
  {
    title: 'Nutrition for Fitness: Fueling Workouts & Recovery',
    slug: 'nutrition-for-fitness',
    topic: 'Nutrition for Fitness',
    readTimeMinutes: 5,
    summary:
      'Time pre-workout energy and post-workout protein + carbohydrates sensibly to support strength, endurance, and recovery.',
    imageUrl:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
    content: [
      {
        heading: 'Pre-Session Fuel',
        body: 'An easily digestible carbohydrate snack 45-90 minutes before exercise—such as a banana, oats, or toast—helps maintain training intensity without stomach heaviness.',
      },
      {
        heading: 'Post-Session Recovery',
        body: 'Within a couple of hours after training, a balanced meal with 20-35g of protein and whole-food carbohydrates replenishes glycogen and supports muscle repair.',
      },
    ],
    keyTakeaways: [
      'Total daily protein and calorie consistency outweigh narrow timing windows.',
      'Combine carbohydrates and protein in post-exercise meals.',
      'Hydrate before, during, and after longer training sessions.',
    ],
  },
];

module.exports = articlesData;
