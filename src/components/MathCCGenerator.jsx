import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import './MathCCGenerator.css';

const MathCCGenerator = ({keyword = 'pi', words = ['3.14', '3.1415', '3.14159265', '3.1415926535', ' 3.14159265358979323846']}) => {
  const TYPING_SPEED = 150;
  const ERASING_SPEED = 100;
  const PAUSE_DURATION = 2000;

  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let timeout;
    const fullWord = words[currentIndex];

    if (isTyping) {
      if (currentText.length < fullWord.length) {
        timeout = setTimeout(() => {
          setCurrentText(fullWord.slice(0, currentText.length + 1));
        }, TYPING_SPEED);
      } else {
        timeout = setTimeout(() => setIsTyping(false), PAUSE_DURATION);
      }
    } else {
      if (currentText.length > 0) {
        timeout = setTimeout(() => {
          setCurrentText(currentText.slice(0, -1));
        }, ERASING_SPEED);
      } else {
        setIsTyping(true);
        setCurrentIndex((prev) => (prev + 1) % words.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [currentText, isTyping, currentIndex, words]);

  return (
    <div className="latex-container">
      <div className="latex-code">
        <span className="keyword">{keyword}</span>
        <span className="braces">{'={'}</span>
        <span className="dynamic-text">
          {currentText}
          <span className={`cursor ${isTyping ? 'typing' : ''}`}>|</span>
        </span>
        <span className="braces">{'}'}</span>
      </div>
    </div>
  );
};

MathCCGenerator.propTypes = {
  words: PropTypes.arrayOf(PropTypes.string)
};

export default MathCCGenerator;
