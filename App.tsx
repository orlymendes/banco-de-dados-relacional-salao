import React, { useState, useCallback } from 'react';
import type { Schema } from './types';
import { ActiveTab } from './types';
import { generateDatabaseSchema } from './services/geminiService';
import SchemaDiagram from './components/SchemaDiagram';
import SqlCode from './components/SqlCode';
import Loader from './components/Loader';
import ExamplePrompts from './components/ExamplePrompts';
import { DatabaseIcon, CodeIcon, SchemaIcon } from './components/icons';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [schema, setSchema] = useState<Schema | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.Diagram);
  const [sampleRows, setSampleRows] = useState<number>(5);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Por favor, insira uma descrição para o seu banco de dados.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSchema(null);
    try {
      const result = await generateDatabaseSchema(prompt, sampleRows);
      setSchema(result);
      setActiveTab(ActiveTab.Diagram);
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, sampleRows]);

  const handleExampleSelect = (examplePrompt: string) => {
    setPrompt(examplePrompt);
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="mt-16"><Loader /></div>;
    }
    if (error) {
      return <div className="mt-8 text-center text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>;
    }
    if (schema) {
      return (
        <div className="w-full mt-8 bg-brand-surface/50 p-2 sm:p-4 rounded-lg">
          <div className="flex border-b border-brand-primary">
            <TabButton
              icon={<SchemaIcon className="w-5 h-5 mr-2" />}
              label="Diagrama"
              isActive={activeTab === ActiveTab.Diagram}
              onClick={() => setActiveTab(ActiveTab.Diagram)}
            />
            <TabButton
              icon={<CodeIcon className="w-5 h-5 mr-2" />}
              label="SQL"
              isActive={activeTab === ActiveTab.SQL}
              onClick={() => setActiveTab(ActiveTab.SQL)}
            />
          </div>
          <div className="pt-4">
            {activeTab === ActiveTab.Diagram ? <SchemaDiagram schema={schema} /> : <SqlCode schema={schema} />}
          </div>
        </div>
      );
    }
    return (
        <div className="text-center mt-16 text-brand-subtle">
            <DatabaseIcon className="w-24 h-24 mx-auto text-brand-dark" />
            <h2 className="text-2xl mt-4 font-semibold text-brand-text">Descreva seu banco de dados para começar</h2>
            <p className="mt-2 max-w-lg mx-auto">Diga à IA o que você quer construir, por exemplo, "um aplicativo de mídia social para animais de estimação" ou "um sistema simples de gerenciamento de estoque".</p>
        </div>
    );
  };
  
  return (
    <div className="min-h-screen bg-brand-background flex flex-col items-center p-4 sm:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">
          Gerador de Banco de Dados Relacional
        </h1>
        <p className="text-brand-subtle mt-2">
          Gere um esquema de banco de dados completo com dados usando o poder da IA.
        </p>
      </header>

      <main className="w-full max-w-4xl flex flex-col items-center">
        <div className="w-full p-6 bg-brand-surface rounded-xl shadow-lg">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="ex: Um banco de dados para uma plataforma de cursos online com alunos, cursos e matrículas..."
            className="w-full p-3 bg-brand-dark text-brand-text rounded-md border-2 border-brand-dark focus:border-brand-secondary focus:ring-0 transition-colors"
            rows={3}
            disabled={isLoading}
          />
          <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="w-full sm:w-auto flex flex-col md:flex-row items-start md:items-center gap-4">
               <ExamplePrompts onSelect={handleExampleSelect} disabled={isLoading} />
               <div className="flex items-center gap-2">
                    <label htmlFor="sample-rows" className="text-sm text-brand-subtle whitespace-nowrap">Linhas de Amostra:</label>
                    <input
                        id="sample-rows"
                        type="number"
                        value={sampleRows}
                        onChange={(e) => setSampleRows(Math.max(1, Math.min(50, Number(e.target.value))))}
                        min="1"
                        max="50"
                        disabled={isLoading}
                        className="w-20 p-2 bg-brand-dark text-brand-text rounded-md border-2 border-brand-dark focus:border-brand-secondary focus:ring-0 transition-colors"
                        aria-label="Número de linhas de amostra a serem geradas"
                    />
                </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3 bg-brand-secondary text-white font-bold rounded-md hover:bg-blue-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <DatabaseIcon className="w-5 h-5 mr-2" />
              {isLoading ? 'Gerando...' : 'Gerar Esquema'}
            </button>
          </div>
        </div>
        
        {renderContent()}
      </main>
    </div>
  );
};

interface TabButtonProps {
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ icon, label, isActive, onClick }) => {
    const activeClasses = 'border-brand-secondary text-brand-secondary';
    const inactiveClasses = 'border-transparent text-brand-subtle hover:text-brand-text';
    return (
        <button
            onClick={onClick}
            className={`flex items-center px-4 py-2 text-sm font-medium border-b-2 transition-colors ${isActive ? activeClasses : inactiveClasses}`}
        >
            {icon}
            {label}
        </button>
    );
}

export default App;