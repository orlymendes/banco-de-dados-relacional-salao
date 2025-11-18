import React from 'react';

const examples = [
  "Uma livraria online",
  "Uma ferramenta de gerenciamento de projetos",
  "Um banco de dados de estudantes universitários",
  "Um site de compartilhamento de receitas",
];

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
  disabled: boolean;
}

const ExamplePrompts: React.FC<ExamplePromptsProps> = ({ onSelect, disabled }) => {
  return (
    <div className="flex flex-wrap gap-2">
      <p className="w-full text-sm text-brand-subtle mb-1">Ou tente um exemplo:</p>
      {examples.map((example) => (
        <button
          key={example}
          onClick={() => onSelect(example)}
          disabled={disabled}
          className="px-3 py-1 bg-brand-surface text-brand-subtle rounded-full text-sm hover:bg-brand-primary hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {example}
        </button>
      ))}
    </div>
  );
};

export default ExamplePrompts;