import React from 'react';
import CompetitionInfo from './CompetitionInfo';
import { message } from 'antd';

const CompetitionInfoDemo = () => {
  const demoData = {
    index: 25,
    country: "GB",
    abbreviation: "IMC",
    title: {
      en: "Intermediate Mathematical Challenge",
      cn: "中级数学挑战赛"
    },
    description: {
      en: "# Intermediate Mathematical Challenge (IMC)\n\n## Overview\nThe Intermediate Mathematical Challenge (IMC) is a prestigious mathematics competition organized by the United Kingdom Mathematics Trust (UKMT). It is designed for students in Year 11 or below in England and Wales, or equivalent grades in other countries. The IMC aims to encourage mathematical reasoning, precision of thought, and fluency in using basic mathematical techniques to solve interesting problems.\n\n## Exam Structure\n1. **Number of Questions**: 25 multiple-choice questions.\n2. **Duration**: 60 minutes.\n3. **Annual Timing**: Typically held in late January or early February each year.\n4. **Format**: Single-round competition. The top-scoring participants are invited to participate in follow-on rounds like the Intermediate Mathematical Olympiad (IMOK) or the Kangaroo rounds.\n\n## Scoring and Cutoffs\n- **Scoring**: Each question is worth 1-5 points, depending on difficulty. Incorrect answers deduct points (1 mark for questions 1-15, 2 marks for questions 16-25).\n- **Cutoffs**: The thresholds for awards vary yearly. For example:\n  - Gold Certificate: Top 6-7% of participants (~50-60 points).\n  - Silver Certificate: Next 13-14% (~40-50 points).\n  - Bronze Certificate: Next 21-22% (~30-40 points).\n\n## Key Topics\nThe IMC covers a broad range of topics, including:\n- Number theory (divisibility, primes).\n- Algebra (equations, sequences).\n- Geometry (angles, areas, Pythagoras' theorem).\n- Combinatorics (counting, permutations).\n- Logical reasoning and problem-solving.",
      cn: "# 中级数学挑战赛 (IMC)\n\n## 概述\n中级数学挑战赛（Intermediate Mathematical Challenge，简称IMC）是由英国数学信托基金（UKMT）主办的一项知名数学竞赛。该竞赛面向英格兰和威尔士的11年级及以下学生，或其他国家的同等年级学生。IMC旨在鼓励学生进行数学推理、精确思考，并熟练运用基础数学技巧解决有趣的问题。\n\n## 考试结构\n1. **题目数量**：25道选择题。\n2. **考试时长**：60分钟。\n3. **每年考试时间**：通常在1月下旬或2月上旬举行。\n4. **考试形式**：单轮竞赛。高分参与者将受邀参加后续轮次，如中级数学奥林匹克（IMOK）或袋鼠竞赛（Kangaroo）。\n\n## 分数线与奖项\n- **评分规则**：每题分值1-5分（根据难度）。答错扣分（第1-15题扣1分，第16-25题扣2分）。\n- **分数线**（每年浮动示例）：\n  - 金奖证书：前6-7%的参赛者（约50-60分）。\n  - 银奖证书：接下来的13-14%（约40-50分）。\n  - 铜奖证书：再接下来的21-22%（约30-40分）。\n\n## 主要知识点\nIMC涵盖以下核心内容：\n- 数论（整除性、质数）。\n- 代数（方程、数列）。\n- 几何（角度、面积、勾股定理）。\n- 组合数学（计数、排列）。\n- 逻辑推理与问题解决能力。"
    }
  };

  const handleSave = (updatedData) => {
    message.success('Competition data saved!');
    console.log('Saved data:', updatedData);
  };

  return (
    <div style={{ padding: 24 }}>
      <CompetitionInfo 
        initialData={demoData} 
        onSave={handleSave} 
      />
    </div>
  );
};

export default CompetitionInfoDemo;
