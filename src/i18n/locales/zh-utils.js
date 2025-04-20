// Chinese Localization Utilities
// 中文本地化工具

// Date and time formatting for Chinese locale
export const dateTimeFormats = {
  // Chinese date formats
  shortDate: {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  },
  longDate: {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  },
  fullDate: {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  },
  time: {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  },
  dateTime: {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }
};

// Number formatting for Chinese locale
export const numberFormats = {
  // Chinese number formats
  currency: {
    style: 'currency',
    currency: 'CNY',
    notation: 'standard'
  },
  decimal: {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  },
  percent: {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  },
  scientific: {
    notation: 'scientific'
  }
};

// Helper function to format dates according to Chinese preferences
export const formatDate = (date, format = 'shortDate') => {
  const formatOptions = dateTimeFormats[format] || dateTimeFormats.shortDate;
  return new Date(date).toLocaleDateString('zh-CN', formatOptions);
};

// Helper function to format numbers according to Chinese preferences
export const formatNumber = (number, format = 'decimal') => {
  const formatOptions = numberFormats[format] || numberFormats.decimal;
  return new Intl.NumberFormat('zh-CN', formatOptions).format(number);
};

// Helper function for Chinese units conversion
export const formatUnit = (value, unit) => {
  const unitMap = {
    meter: '米',
    kilometer: '千米',
    centimeter: '厘米',
    millimeter: '毫米',
    gram: '克',
    kilogram: '千克',
    liter: '升',
    milliliter: '毫升',
    squareMeter: '平方米',
    cubicMeter: '立方米'
  };
  
  return `${formatNumber(value)} ${unitMap[unit] || unit}`;
};

// Special Chinese mathematical term formatting
export const mathTerms = {
  pi: '圆周率π',
  infinity: '无穷大∞',
  squareRoot: '平方根√',
  cubicRoot: '立方根∛',
  sum: '求和∑',
  integral: '积分∫',
  partialDerivative: '偏导数∂',
  factorial: '阶乘!',
  degree: '度°',
  rightAngle: '直角',
  perpendicular: '垂直⊥',
  parallel: '平行∥',
  congruent: '全等≅',
  similar: '相似∼',
  therefore: '所以∴',
  because: '因为∵'
};

export default {
  dateTimeFormats,
  numberFormats,
  formatDate,
  formatNumber,
  formatUnit,
  mathTerms
};