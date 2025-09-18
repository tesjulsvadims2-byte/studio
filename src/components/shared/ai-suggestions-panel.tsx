
import React from 'react';
import { AISuggestion } from '@/lib/types';

interface AISuggestionsPanelProps {
  suggestions: AISuggestion[];
  onApplySuggestion: (suggestion: AISuggestion) => void;
  isLoading: boolean;
}

const AISuggestionsPanel: React.FC<AISuggestionsPanelProps> = ({
  suggestions,
  onApplySuggestion,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">AI Suggestions</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Analyzing your design...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">AI Suggestions</h3>
       {suggestions.length === 0 ? (
         <div className="text-center py-8 text-gray-500">
           <p>No suggestions available.</p>
           <p className="text-sm">Modify your design to get new recommendations.</p>
         </div>
       ) : (
        <div className="space-y-4">
          {suggestions.map(suggestion => (
            <div key={suggestion.id} className="border rounded-lg p-4 transition-shadow hover:shadow-md">
              <h4 className="font-medium mb-2 text-gray-700">{suggestion.title}</h4>
              <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
              
              <div className="flex justify-between items-center mb-3">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  suggestion.complexity === 'low' ? 'bg-green-100 text-green-800' :
                  suggestion.complexity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {suggestion.complexity} complexity
                </span>
                
                {suggestion.estimatedSavings && (
                  <span className="text-sm font-semibold text-green-600">
                    Save ~€{suggestion.estimatedSavings.toFixed(2)}
                  </span>
                )}
                
                {suggestion.estimatedEfficiencyImprovement && (
                  <span className="text-sm font-semibold text-blue-600">
                    +{suggestion.estimatedEfficiencyImprovement}% efficiency
                  </span>
                )}
              </div>
              
              <button
                onClick={() => onApplySuggestion(suggestion)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-semibold"
              >
                Apply Suggestion
              </button>
            </div>
          ))}
        </div>
       )}
    </div>
  );
};

export default AISuggestionsPanel;
