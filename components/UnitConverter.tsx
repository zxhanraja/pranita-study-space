
import React, { useState, useMemo } from 'react';

const conversionData = {
  Length: {
    meter: 1,
    kilometer: 1000,
    centimeter: 0.01,
    millimeter: 0.001,
    mile: 1609.34,
    yard: 0.9144,
    foot: 0.3048,
    inch: 0.0254,
  },
  Mass: {
    gram: 1,
    kilogram: 1000,
    milligram: 0.001,
    tonne: 1000000,
    pound: 453.592,
    ounce: 28.3495,
  },
  Temperature: {
    Celsius: 'celsius',
    Fahrenheit: 'fahrenheit',
    Kelvin: 'kelvin',
  },
};

const UnitConverter: React.FC = () => {
  const [category, setCategory] = useState<keyof typeof conversionData>('Length');
  const [fromUnit, setFromUnit] = useState('meter');
  const [toUnit, setToUnit] = useState('kilometer');
  const [inputValue, setInputValue] = useState('1');
  
  const units = useMemo(() => Object.keys(conversionData[category]), [category]);

  // Reset units when category changes
  React.useEffect(() => {
    setFromUnit(units[0]);
    setToUnit(units[1] || units[0]);
    setInputValue('1');
  }, [category, units]);
  
  const convertedValue = useMemo(() => {
    const inputNum = parseFloat(inputValue);
    if (isNaN(inputNum)) return '';

    if (category === 'Temperature') {
      // Temperature conversion logic
      let tempInCelsius: number;
      if (fromUnit === 'Fahrenheit') tempInCelsius = (inputNum - 32) * 5/9;
      else if (fromUnit === 'Kelvin') tempInCelsius = inputNum - 273.15;
      else tempInCelsius = inputNum;
      
      if (toUnit === 'Fahrenheit') return ((tempInCelsius * 9/5) + 32).toFixed(4);
      if (toUnit === 'Kelvin') return (tempInCelsius + 273.15).toFixed(4);
      return tempInCelsius.toFixed(4);

    } else {
      // Other conversions
      const fromRate = conversionData[category][fromUnit];
      const toRate = conversionData[category][toUnit];
      const result = inputNum * fromRate / toRate;
      return result.toExponential(4);
    }
  }, [inputValue, fromUnit, toUnit, category]);

  return (
    <div className="max-w-xl mx-auto bg-brand-surface p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-bold mb-4">Unit Converter</h3>
      
      <div className="mb-4">
        <label htmlFor="category" className="block text-sm font-medium text-brand-text-secondary mb-1">Category</label>
        <select
          id="category"
          value={category}
          onChange={e => setCategory(e.target.value as keyof typeof conversionData)}
          className="w-full bg-brand-primary p-2 rounded-md"
        >
          {Object.keys(conversionData).map(cat => <option key={cat} value={cat} className="bg-zinc-800 text-brand-text-primary">{cat}</option>)}
        </select>
      </div>

      <div className="flex items-center gap-4">
        {/* From */}
        <div className="flex-1">
          <label htmlFor="from-unit" className="block text-sm font-medium text-brand-text-secondary mb-1">From</label>
          <select
            id="from-unit"
            value={fromUnit}
            onChange={e => setFromUnit(e.target.value)}
            className="w-full bg-brand-primary p-2 rounded-md mb-2"
          >
            {units.map(unit => <option key={unit} value={unit} className="bg-zinc-800 text-brand-text-primary">{unit}</option>)}
          </select>
          <input
            type="number"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="w-full bg-brand-primary p-2 rounded-md"
          />
        </div>
        
        {/* Arrow */}
        <div className="mt-8 text-2xl text-brand-accent">&rarr;</div>
        
        {/* To */}
        <div className="flex-1">
           <label htmlFor="to-unit" className="block text-sm font-medium text-brand-text-secondary mb-1">To</label>
          <select
            id="to-unit"
            value={toUnit}
            onChange={e => setToUnit(e.target.value)}
            className="w-full bg-brand-primary p-2 rounded-md mb-2"
          >
            {units.map(unit => <option key={unit} value={unit} className="bg-zinc-800 text-brand-text-primary">{unit}</option>)}
          </select>
          <input
            type="text"
            value={convertedValue}
            readOnly
            className="w-full bg-brand-bg p-2 rounded-md text-brand-text-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default UnitConverter;