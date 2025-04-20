// Knowledge Points Content Translations - Chinese
// 知识点内容翻译 - 中文
// Content keys are structured as: category_subcategory_id

const knowledgePointsContent = {
  // Algebra - Linear Equations (代数 - 线性方程)
  "algebra_linear_equations_1": {
    "title": "理解线性方程",
    "description": "线性方程的基础知识",
    "detailedDescription": {
      "定义": "线性方程是一种数学方程，其中未知变量的最高幂为1，没有未知数的乘积，未知数也不出现在分母中。",
      "形式": "标准形式为ax + b = 0，其中a ≠ 0，x是未知变量。",
      "解法": "线性方程有且只有一个解，可以通过将所有含未知数的项移到一边，所有常数项移到另一边，然后除以未知数的系数来求解。"
    },
    "examples": [
      {
        "problem": "解方程：2x + 3 = 7",
        "solution": "步骤1：将常数项移到右边\n2x = 7 - 3 = 4\n步骤2：两边同除以2\nx = 4 ÷ 2 = 2\n因此，方程的解为x = 2。"
      },
      {
        "problem": "解方程：-3x + 5 = -1",
        "solution": "步骤1：将常数项移到右边\n-3x = -1 - 5 = -6\n步骤2：两边同除以-3\nx = -6 ÷ (-3) = 2\n因此，方程的解为x = 2。"
      }
    ],
    "relatedConcepts": ["algebra_linear_equations_2", "algebra_polynomials_1"]
  },
  
  "algebra_linear_equations_2": {
    "title": "解线性方程",
    "description": "逐步解线性方程的方法",
    "detailedDescription": {
      "基本步骤": "解线性方程的基本步骤包括：消除分数、合并同类项、重新排列项、求解未知数。",
      "移项规则": "当将一项从方程的一边移到另一边时，符号会改变（+变成-，-变成+）。",
      "验证": "解方程后，通过将解代入原方程来验证解的正确性。"
    },
    "examples": [
      {
        "problem": "解方程：(x + 2)/3 = 5",
        "solution": "步骤1：消除分数，两边同乘以3\nx + 2 = 15\n步骤2：重新排列项\nx = 15 - 2 = 13\n因此，方程的解为x = 13。"
      },
      {
        "problem": "解方程：2x - 3 = x + 4",
        "solution": "步骤1：重新排列项，将含x的项移到左边，常数项移到右边\n2x - x = 4 + 3\n步骤2：合并同类项\nx = 7\n因此，方程的解为x = 7。"
      }
    ],
    "relatedConcepts": ["algebra_linear_equations_1"]
  },
  
  // Geometry - Triangles (几何 - 三角形)
  "geometry_triangles_1": {
    "title": "三角形的基本性质",
    "description": "三角形的基本定义和性质",
    "detailedDescription": {
      "定义": "三角形是由三条线段形成的封闭平面图形。",
      "内角": "任何三角形的内角和为180度。",
      "外角": "三角形的一个外角等于与它不相邻的两个内角之和。",
      "边长关系": "任意两边的长度之和必须大于第三边的长度；任意两边的长度之差必须小于第三边的长度。"
    },
    "examples": [
      {
        "problem": "一个三角形有两个内角分别为30°和45°，求第三个角。",
        "solution": "三角形内角和为180°，所以第三个角 = 180° - 30° - 45° = 105°"
      },
      {
        "problem": "判断长度为3、4和8的三边能否构成三角形。",
        "solution": "检查三角不等式是否成立：\n3 + 4 = 7 < 8（不满足两边之和大于第三边的条件）\n因此，这三条边不能构成三角形。"
      }
    ],
    "relatedConcepts": ["geometry_polygons_1"]
  },
  
  "geometry_circles_1": {
    "title": "圆的基本性质",
    "description": "圆的定义、组成部分和基本性质",
    "detailedDescription": {
      "定义": "圆是平面上与固定点（称为圆心）距离相等的所有点的集合。这个固定距离称为半径。",
      "组成部分": "圆的基本组成部分包括圆心、半径、直径、弦、切线、弧、扇形和周长。",
      "周长公式": "圆的周长 = 2πr，其中r是圆的半径。",
      "面积公式": "圆的面积 = πr²，其中r是圆的半径。"
    },
    "examples": [
      {
        "problem": "计算半径为5厘米的圆的周长和面积。",
        "solution": "周长 = 2πr = 2π × 5 = 10π ≈ 31.4厘米\n面积 = πr² = π × 5² = 25π ≈ 78.5平方厘米"
      },
      {
        "problem": "一个圆的面积为64π平方厘米。求其半径和周长。",
        "solution": "面积 = πr²，所以64π = πr²\n求解r：r² = 64，所以r = 8厘米\n周长 = 2πr = 2π × 8 = 16π ≈ 50.3厘米"
      }
    ],
    "relatedConcepts": ["geometry_triangles_1"]
  },
  
  // Numbers - Fractions (数论 - 分数)
  "numbers_fractions_1": {
    "title": "分数的基本概念",
    "description": "分数的定义、表示和类型",
    "detailedDescription": {
      "定义": "分数表示整体的一部分，写作a/b，其中b ≠ 0，a为分子，b为分母。",
      "分数类型": "真分数（分子小于分母）、假分数（分子大于或等于分母）和带分数（整数加真分数）。",
      "等值分数": "表示相同值的分数，通过同时乘以或除以分子和分母的相同非零数得到。",
      "最简形式": "当分子和分母没有公共因子时，分数处于最简形式。"
    },
    "examples": [
      {
        "problem": "将分数8/12化为最简形式。",
        "solution": "找出分子和分母的最大公约数（GCD）：GCD(8, 12) = 4\n8/12 = (8÷4)/(12÷4) = 2/3"
      },
      {
        "problem": "将带分数2¾转换为假分数。",
        "solution": "2¾ = 2 + ¾ = (2×4 + 3)/4 = 11/4"
      }
    ],
    "relatedConcepts": ["numbers_integers_1"]
  },
  
  // Counting and Probability - Probability Rules (计数与概率 - 概率规则)
  "counting_and_probability_probability_rules_1": {
    "title": "基本概率规则",
    "description": "计算概率的基本概念和规则",
    "detailedDescription": {
      "概率定义": "事件A的概率P(A)是A的有利结果数除以可能结果的总数，假设所有结果都是等可能的。",
      "概率范围": "0 ≤ P(A) ≤ 1，其中P(A) = 0表示事件A不可能发生，P(A) = 1表示事件A肯定会发生。",
      "加法规则": "对于互斥事件A和B，P(A或B) = P(A) + P(B)。",
      "乘法规则": "对于独立事件A和B，P(A且B) = P(A) × P(B)。"
    },
    "examples": [
      {
        "problem": "从标准的52张扑克牌中随机抽一张牌。求抽到红桃的概率。",
        "solution": "标准扑克牌有52张，其中13张是红桃。\n抽到红桃的概率 = 13/52 = 1/4 = 0.25"
      },
      {
        "problem": "掷两个骰子。求得到和为7的概率。",
        "solution": "掷两个骰子有6 × 6 = 36种可能的结果。\n和为7的结果有：(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)，共6种结果。\n得到和为7的概率 = 6/36 = 1/6 ≈ 0.167"
      }
    ],
    "relatedConcepts": ["counting_and_probability_permutations_1", "counting_and_probability_combinations_1"]
  }
};

export default knowledgePointsContent;