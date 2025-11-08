import React, { useState } from 'react';
import Modal from './Modal';

// Data for all elements
const elements = [
  { "number": 1, "symbol": "H", "name": "Hydrogen", "group": "nonmetal", "atomic_mass": 1.008, "electron_configuration": "1s¹" },
  { "number": 2, "symbol": "He", "name": "Helium", "group": "noble-gas", "atomic_mass": 4.0026, "electron_configuration": "1s²" },
  { "number": 3, "symbol": "Li", "name": "Lithium", "group": "alkali-metal", "atomic_mass": 6.94, "electron_configuration": "[He] 2s¹" },
  { "number": 4, "symbol": "Be", "name": "Beryllium", "group": "alkaline-earth-metal", "atomic_mass": 9.0122, "electron_configuration": "[He] 2s²" },
  { "number": 5, "symbol": "B", "name": "Boron", "group": "metalloid", "atomic_mass": 10.81, "electron_configuration": "[He] 2s² 2p¹" },
  { "number": 6, "symbol": "C", "name": "Carbon", "group": "nonmetal", "atomic_mass": 12.011, "electron_configuration": "[He] 2s² 2p²" },
  { "number": 7, "symbol": "N", "name": "Nitrogen", "group": "nonmetal", "atomic_mass": 14.007, "electron_configuration": "[He] 2s² 2p³" },
  { "number": 8, "symbol": "O", "name": "Oxygen", "group": "nonmetal", "atomic_mass": 15.999, "electron_configuration": "[He] 2s² 2p⁴" },
  { "number": 9, "symbol": "F", "name": "Fluorine", "group": "halogen", "atomic_mass": 18.998, "electron_configuration": "[He] 2s² 2p⁵" },
  { "number": 10, "symbol": "Ne", "name": "Neon", "group": "noble-gas", "atomic_mass": 20.180, "electron_configuration": "[He] 2s² 2p⁶" },
  { "number": 11, "symbol": "Na", "name": "Sodium", "group": "alkali-metal", "atomic_mass": 22.990, "electron_configuration": "[Ne] 3s¹" },
  { "number": 12, "symbol": "Mg", "name": "Magnesium", "group": "alkaline-earth-metal", "atomic_mass": 24.305, "electron_configuration": "[Ne] 3s²" },
  { "number": 13, "symbol": "Al", "name": "Aluminum", "group": "post-transition-metal", "atomic_mass": 26.982, "electron_configuration": "[Ne] 3s² 3p¹" },
  { "number": 14, "symbol": "Si", "name": "Silicon", "group": "metalloid", "atomic_mass": 28.085, "electron_configuration": "[Ne] 3s² 3p²" },
  { "number": 15, "symbol": "P", "name": "Phosphorus", "group": "nonmetal", "atomic_mass": 30.974, "electron_configuration": "[Ne] 3s² 3p³" },
  { "number": 16, "symbol": "S", "name": "Sulfur", "group": "nonmetal", "atomic_mass": 32.06, "electron_configuration": "[Ne] 3s² 3p⁴" },
  { "number": 17, "symbol": "Cl", "name": "Chlorine", "group": "halogen", "atomic_mass": 35.45, "electron_configuration": "[Ne] 3s² 3p⁵" },
  { "number": 18, "symbol": "Ar", "name": "Argon", "group": "noble-gas", "atomic_mass": 39.948, "electron_configuration": "[Ne] 3s² 3p⁶" },
  { "number": 19, "symbol": "K", "name": "Potassium", "group": "alkali-metal", "atomic_mass": 39.098, "electron_configuration": "[Ar] 4s¹" },
  { "number": 20, "symbol": "Ca", "name": "Calcium", "group": "alkaline-earth-metal", "atomic_mass": 40.078, "electron_configuration": "[Ar] 4s²" }
];

const groupColors: { [key: string]: string } = {
  "nonmetal": "bg-green-500",
  "noble-gas": "bg-purple-500",
  "alkali-metal": "bg-red-500",
  "alkaline-earth-metal": "bg-orange-500",
  "metalloid": "bg-yellow-500",
  "halogen": "bg-blue-500",
  "post-transition-metal": "bg-indigo-500",
};

const PeriodicTable: React.FC = () => {
    const [selectedElement, setSelectedElement] = useState<(typeof elements)[0] | null>(null);

    const gridLayout = [
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
        [3,4,0,0,0,0,0,0,0,0,0,0,5,6,7,8,9,10],
        [11,12,0,0,0,0,0,0,0,0,0,0,13,14,15,16,17,18],
        [19,20] // Simplified for brevity
    ];
    
    return (
        <div className="bg-brand-surface p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold mb-4 text-center">Interactive Periodic Table</h3>
            <div className="grid grid-cols-18 gap-1">
                {gridLayout.flat().map((num, i) => {
                    const element = elements.find(el => el.number === num);
                    if (!element) return <div key={i} className="aspect-square"></div>;
                    
                    const color = groupColors[element.group] || 'bg-brand-primary';

                    return (
                        <div key={element.number} 
                            className={`p-1 text-white rounded-md flex flex-col items-center justify-center cursor-pointer transition-transform transform hover:scale-110 ${color}`}
                            onClick={() => setSelectedElement(element)}
                        >
                            <div className="text-xs">{element.number}</div>
                            <div className="font-bold text-lg">{element.symbol}</div>
                            <div className="text-xs truncate">{element.name}</div>
                        </div>
                    );
                })}
            </div>
            
            <Modal isOpen={!!selectedElement} onClose={() => setSelectedElement(null)} title={selectedElement?.name || ''}>
                {selectedElement && (
                    <div className="space-y-3">
                        <p><strong>Symbol:</strong> {selectedElement.symbol}</p>
                        <p><strong>Atomic Number:</strong> {selectedElement.number}</p>
                        <p><strong>Atomic Mass:</strong> {selectedElement.atomic_mass}</p>
                        <p><strong>Group:</strong> <span className="capitalize">{selectedElement.group.replace(/-/g, ' ')}</span></p>
                        <p><strong>Electron Configuration:</strong> {selectedElement.electron_configuration}</p>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default PeriodicTable;
