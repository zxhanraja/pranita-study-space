import React, { useState } from 'react';

const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');

  const handleInput = (value: string) => {
    if (display === 'Error') {
      setDisplay(value);
      setExpression(value);
      return;
    }

    if (display === '0' && value !== '.') {
      setDisplay(value);
      setExpression(value);
    } else {
      setDisplay(display + value);
      setExpression(expression + value);
    }
  };

  const handleOperator = (op: string) => {
    if (display === 'Error') return;
    setExpression(expression + op);
    setDisplay(display + op);
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleBackspace = () => {
    if (display === 'Error' || display.length === 1) {
        handleClear();
    } else {
        setDisplay(display.slice(0, -1));
        setExpression(expression.slice(0, -1));
    }
  };

  const handleEquals = () => {
    try {
      // Replace ^ with ** for exponentiation
      const evalExpression = expression.replace(/\^/g, '**');
      // eslint-disable-next-line no-eval
      const result = eval(evalExpression);
      setDisplay(String(result));
      setExpression(String(result));
    } catch (error) {
      setDisplay('Error');
      setExpression('');
    }
  };
  
  const buttons = [
    'sin', 'cos', 'tan', '!',
    'ln', 'log', 'sqrt', '^',
    '(', ')', '%', '/',
    '7', '8', '9', '*',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '=',
  ];
  
  const handleFunction = (func: string) => {
      const funcMap: {[key: string]: string} = {
          'sin': 'Math.sin', 'cos': 'Math.cos', 'tan': 'Math.tan',
          'log': 'Math.log10', 'ln': 'Math.log', 'sqrt': 'Math.sqrt'
      }
      if (func in funcMap) {
          handleInput(funcMap[func] + '(');
      } else if (func === '!') {
          // Factorial logic (simple implementation)
          try {
              const num = parseInt(display);
              if (num < 0) throw new Error("Factorial of negative");
              let result = 1;
              for (let i = 2; i <= num; i++) result *= i;
              setDisplay(String(result));
              setExpression(String(result));
          } catch {
              setDisplay('Error');
              setExpression('');
          }
      }
  }


  const renderButton = (btn: string) => {
    const isOperator = ['/', '*', '-', '+', '^', '%'].includes(btn);
    const isEquals = btn === '=';
    const isFunction = ['sin', 'cos', 'tan', '!', 'ln', 'log', 'sqrt'].includes(btn);

    let className = 'bg-brand-primary hover:bg-opacity-80 rounded-lg text-xl font-semibold transition-colors';
    if (isOperator) className = 'bg-brand-secondary text-white hover:bg-opacity-80 rounded-lg text-xl font-semibold';
    if (isEquals) className = 'bg-brand-accent text-white col-span-2 hover:bg-opacity-80 rounded-lg text-xl font-semibold';

    const handleClick = () => {
      if (!isNaN(Number(btn)) || btn === '.') handleInput(btn);
      else if (isOperator || btn === '(' || btn === ')') handleOperator(btn);
      else if (isEquals) handleEquals();
      else if (isFunction) handleFunction(btn);
    };

    return <button key={btn} onClick={handleClick} className={className}>{btn}</button>;
  };

  return (
    <div className="max-w-sm mx-auto bg-brand-surface p-6 rounded-xl shadow-lg">
      <div className="bg-brand-bg text-right p-4 rounded-lg mb-4">
        <div className="text-4xl font-bold break-all">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-3 text-center">
        <button onClick={handleClear} className="bg-red-500 text-white col-span-2 hover:bg-opacity-80 rounded-lg text-xl font-semibold">C</button>
        <button onClick={handleBackspace} className="bg-brand-primary hover:bg-opacity-80 rounded-lg text-xl font-semibold">DEL</button>
        {buttons.map(btn => renderButton(btn))}
      </div>
    </div>
  );
};

export default Calculator;
