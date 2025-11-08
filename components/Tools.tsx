import React, { useState, useRef, useEffect } from 'react';
import functionPlot from 'function-plot';
import Calculator from './Calculator';
import PeriodicTable from './PeriodicTable';
import UnitConverter from './UnitConverter';

const GraphPlotter: React.FC = () => {
  const plotRef = useRef<HTMLDivElement>(null);
  const [fn, setFn] = useState('sin(x)');
  const [inputFn, setInputFn] = useState('sin(x)');
  const [error, setError] = useState('');

  useEffect(() => {
    if (plotRef.current) {
      try {
        functionPlot({
          target: plotRef.current,
          width: plotRef.current.clientWidth,
          height: 400,
          grid: true,
           xAxis: {
            label: 'x-axis',
            domain: [-10, 10]
          },
          yAxis: {
            label: 'y-axis'
          },
          data: [{
            fn: fn,
            graphType: 'polyline',
            color: '#facc15' // Updated to new yellow accent color
          }]
        });
        setError('');
      } catch (e) {
        console.error(e);
        setError('Invalid function. Please check the syntax.');
      }
    }
  }, [fn, plotRef.current?.clientWidth]); // Re-plot on function change or width change

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
        if (plotRef.current) {
             setFn(f => f + ' '); // Trigger re-render by slightly changing the function string
             setTimeout(() => setFn(f => f.trim()), 0);
        }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePlot = (e: React.FormEvent) => {
    e.preventDefault();
    setFn(inputFn);
  };

  return (
    <div className="bg-brand-surface p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-bold mb-4">Graph Plotter</h3>
      <form onSubmit={handlePlot} className="flex flex-col sm:flex-row gap-4 mb-4">
        <input
          type="text"
          value={inputFn}
          onChange={(e) => setInputFn(e.target.value)}
          className="flex-grow bg-brand-primary border-transparent rounded-md p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none"
          placeholder="e.g., x^2, cos(x), x^3 - x"
        />
        <button
          type="submit"
          className="bg-brand-accent text-brand-bg font-bold py-2 px-6 rounded-lg hover:bg-opacity-80 transition-colors"
        >
          Plot
        </button>
      </form>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      <div ref={plotRef} className="w-full h-[400px] text-brand-text-primary bg-white rounded-lg"></div>
    </div>
  );
};

type Tool = 'Graph Plotter' | 'Calculator' | 'Periodic Table' | 'Unit Converter';

const Tools: React.FC = () => {
    const [activeTool, setActiveTool] = useState<Tool>('Graph Plotter');

    const renderTool = () => {
        switch (activeTool) {
            case 'Graph Plotter': return <GraphPlotter />;
            case 'Calculator': return <Calculator />;
            case 'Periodic Table': return <PeriodicTable />;
            case 'Unit Converter': return <UnitConverter />;
            default: return null;
        }
    };

    const tools: Tool[] = ['Graph Plotter', 'Calculator', 'Periodic Table', 'Unit Converter'];

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <div className="flex space-x-1 bg-brand-surface p-1.5 rounded-xl">
                        {tools.map(tool => (
                            <button
                                key={tool}
                                onClick={() => setActiveTool(tool)}
                                className={`w-full text-center px-4 py-2.5 rounded-lg font-semibold transition-colors duration-300 ${
                                    activeTool === tool
                                        ? 'bg-brand-accent text-brand-bg font-bold'
                                        : 'text-brand-text-secondary hover:bg-brand-primary'
                                }`}
                            >
                                {tool}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="animate-modal-in">
                    {renderTool()}
                </div>
            </div>
        </div>
    );
};

export default Tools;
