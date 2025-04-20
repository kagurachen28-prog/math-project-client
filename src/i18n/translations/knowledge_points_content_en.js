// Knowledge Points Content Translations - English
// This file contains detailed content translations for knowledge points
// Content keys are structured as: category_subcategory_id

const knowledgePointsContent = {
  // Algebra - Linear Equations
  "algebra_linear_equations_1": {
    "title": "Understanding Linear Equations",
    "description": "The basics of linear equations",
    "detailedDescription": {
      "Definition": "A linear equation is a mathematical equation where the unknown variable has the highest power of 1, no products of unknowns, and the unknown does not appear in denominators.",
      "Form": "The standard form is ax + b = 0, where a ≠ 0 and x is the unknown variable.",
      "Solution": "A linear equation has exactly one solution, which can be found by moving all terms with the unknown to one side, all constant terms to the other side, and dividing by the coefficient of the unknown."
    },
    "examples": [
      {
        "problem": "Solve the equation: 2x + 3 = 7",
        "solution": "Step 1: Move constant terms to the right side\n2x = 7 - 3 = 4\nStep 2: Divide both sides by 2\nx = 4 ÷ 2 = 2\nTherefore, x = 2 is the solution to the equation."
      },
      {
        "problem": "Solve the equation: -3x + 5 = -1",
        "solution": "Step 1: Move constant terms to the right side\n-3x = -1 - 5 = -6\nStep 2: Divide both sides by -3\nx = -6 ÷ (-3) = 2\nTherefore, x = 2 is the solution to the equation."
      }
    ],
    "relatedConcepts": ["algebra_linear_equations_2", "algebra_polynomials_1"]
  },
  
  "algebra_linear_equations_2": {
    "title": "Solving Linear Equations",
    "description": "Methods for solving linear equations step by step",
    "detailedDescription": {
      "Basic Steps": "The basic steps for solving linear equations include: removing fractions, combining like terms, rearranging terms, and solving for the unknown.",
      "Rearrangement Rules": "When moving a term from one side of the equation to the other, the sign changes (+ to -, - to +).",
      "Verification": "After solving an equation, verify the solution by substituting it back into the original equation."
    },
    "examples": [
      {
        "problem": "Solve the equation: (x + 2)/3 = 5",
        "solution": "Step 1: Remove fractions by multiplying both sides by 3\nx + 2 = 15\nStep 2: Rearrange terms\nx = 15 - 2 = 13\nTherefore, x = 13 is the solution to the equation."
      },
      {
        "problem": "Solve the equation: 2x - 3 = x + 4",
        "solution": "Step 1: Rearrange terms, moving terms with x to the left side and constants to the right\n2x - x = 4 + 3\nStep 2: Combine like terms\nx = 7\nTherefore, x = 7 is the solution to the equation."
      }
    ]
  },
  
  // Geometry - Triangles
  "geometry_triangles_1": {
    "title": "Basic Triangle Properties",
    "description": "The basic definitions and properties of triangles",
    "detailedDescription": {
      "Definition": "A triangle is a closed plane figure formed by three line segments.",
      "Interior Angles": "The sum of the interior angles of any triangle is 180 degrees.",
      "Exterior Angles": "An exterior angle of a triangle is equal to the sum of the two non-adjacent interior angles.",
      "Side Relationships": "The sum of the lengths of any two sides must be greater than the length of the third side; the difference of the lengths of any two sides must be less than the length of the third side."
    },
    "examples": [
      {
        "problem": "A triangle has two interior angles of 30° and 45°. Find the third angle.",
        "solution": "The sum of interior angles in a triangle is 180°, so the third angle = 180° - 30° - 45° = 105°"
      },
      {
        "problem": "Determine if sides with lengths 3, 4, and 8 can form a triangle.",
        "solution": "Check if the triangle inequality holds:\n3 + 4 = 7 < 8 (fails the condition that the sum of two sides must be greater than the third side)\nTherefore, these three sides cannot form a triangle."
      }
    ]
  },
  
  "geometry_circles_1": {
    "title": "Basic Circle Properties",
    "description": "The definition, components, and basic properties of circles",
    "detailedDescription": {
      "Definition": "A circle is the set of all points in a plane that are equidistant from a fixed point called the center. This fixed distance is called the radius.",
      "Components": "Basic components of a circle include the center, radius, diameter, chord, tangent, arc, sector, and circumference.",
      "Circumference Formula": "The circumference of a circle = 2πr, where r is the radius of the circle.",
      "Area Formula": "The area of a circle = πr², where r is the radius of the circle."
    },
    "examples": [
      {
        "problem": "Calculate the circumference and area of a circle with radius 5 cm.",
        "solution": "Circumference = 2πr = 2π × 5 = 10π ≈ 31.4 cm\nArea = πr² = π × 5² = 25π ≈ 78.5 cm²"
      },
      {
        "problem": "A circle has an area of 64π cm². Find its radius and circumference.",
        "solution": "Area = πr², so 64π = πr²\nSolving for r: r² = 64, so r = 8 cm\nCircumference = 2πr = 2π × 8 = 16π ≈ 50.3 cm"
      }
    ]
  },
  
  // Numbers - Fractions
  "numbers_fractions_1": {
    "title": "Basic Fraction Concepts",
    "description": "The definition, representation, and types of fractions",
    "detailedDescription": {
      "Definition": "A fraction represents a part of a whole, written as a/b where b ≠ 0, with a as the numerator and b as the denominator.",
      "Types of Fractions": "Proper fractions (numerator less than denominator), improper fractions (numerator greater than or equal to denominator), and mixed numbers (whole number plus proper fraction).",
      "Equivalent Fractions": "Fractions that represent the same value, obtained by multiplying or dividing both numerator and denominator by the same non-zero number.",
      "Simplest Form": "A fraction is in its simplest form when the numerator and denominator have no common factors."
    },
    "examples": [
      {
        "problem": "Convert the fraction 8/12 to its simplest form.",
        "solution": "Find the greatest common divisor (GCD) of the numerator and denominator: GCD(8, 12) = 4\n8/12 = (8÷4)/(12÷4) = 2/3"
      },
      {
        "problem": "Convert the mixed number 2¾ to an improper fraction.",
        "solution": "2¾ = 2 + ¾ = (2×4 + 3)/4 = 11/4"
      }
    ]
  },
  
  // Counting and Probability - Probability Rules
  "counting_and_probability_probability_rules_1": {
    "title": "Basic Probability Rules",
    "description": "The basic concepts and rules for calculating probabilities",
    "detailedDescription": {
      "Probability Definition": "The probability of an event A, P(A), is the number of favorable outcomes for A divided by the total number of possible outcomes, assuming all outcomes are equally likely.",
      "Probability Range": "0 ≤ P(A) ≤ 1, where P(A) = 0 means event A is impossible, and P(A) = 1 means event A is certain to occur.",
      "Addition Rule": "For mutually exclusive events A and B, P(A or B) = P(A) + P(B).",
      "Multiplication Rule": "For independent events A and B, P(A and B) = P(A) × P(B)."
    },
    "examples": [
      {
        "problem": "A card is drawn at random from a standard deck of 52 playing cards. Find the probability of drawing a heart.",
        "solution": "There are 52 cards in a standard deck, of which 13 are hearts.\nProbability of drawing a heart = 13/52 = 1/4 = 0.25"
      },
      {
        "problem": "Two dice are rolled. Find the probability of getting a sum of 7.",
        "solution": "There are 6 × 6 = 36 possible outcomes when rolling two dice.\nThe outcomes that sum to 7 are: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), which is 6 outcomes.\nProbability of getting a sum of 7 = 6/36 = 1/6 ≈ 0.167"
      }
    ]
  }
};

export default knowledgePointsContent;