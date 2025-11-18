import React, { useState, useMemo } from 'react';
import type { Schema } from '../types';
import { CopyIcon, CheckIcon } from './icons';

const highlightSyntax = (sql: string) => {
    return sql
        .replace(/\b(CREATE TABLE|INSERT INTO|VALUES|PRIMARY KEY|FOREIGN KEY|REFERENCES|INT|VARCHAR|TEXT|DATE|BOOLEAN|DECIMAL|NOT NULL|AUTO_INCREMENT|SERIAL)\b/g, '<span class="text-blue-400 font-semibold">$1</span>')
        .replace(/(\w+)\(/g, '<span class="text-yellow-400">$1</span>(')
        .replace(/`([^`]+)`/g, '<span class="text-green-400">`$1`</span>')
        .replace(/('[^']*')/g, '<span class="text-red-400">$1</span>')
        .replace(/(--.*)/g, '<span class="text-gray-500">$1</span>');
};

const generateSqlFromSchema = (schema: Schema): string => {
    let sql = '';

    // CREATE TABLE statements
    schema.tables.forEach(table => {
        sql += `-- Esquema para a tabela: ${table.name}\n`;
        sql += `CREATE TABLE \`${table.name}\` (\n`;
        const columnDefs = table.columns.map(col => {
            let def = `  \`${col.name}\` ${col.dataType}`;
            if (col.isPrimaryKey) {
                def += ' PRIMARY KEY';
            }
            return def;
        });

        const foreignKeys = table.columns
            .filter(col => col.foreignKey)
            .map(col => `  FOREIGN KEY (\`${col.name}\`) REFERENCES \`${col.foreignKey!.referencesTable}\`(\`${col.foreignKey!.referencesColumn}\`)`);
        
        sql += [...columnDefs, ...foreignKeys].join(',\n');
        sql += '\n);\n\n';
    });

    // INSERT INTO statements
    schema.tables.forEach(table => {
        if (table.data.length === 0) return;
        
        sql += `-- Dados para a tabela: ${table.name}\n`;
        table.data.forEach(row => {
            const columns = Object.keys(row).map(c => `\`${c}\``).join(', ');
            const values = Object.values(row).map(v => typeof v === 'string' ? `'${v.replace(/'/g, "''")}'` : v).join(', ');
            sql += `INSERT INTO \`${table.name}\` (${columns}) VALUES (${values});\n`;
        });
        sql += '\n';
    });

    return sql;
};


const SqlCode: React.FC<{ schema: Schema }> = ({ schema }) => {
    const [copied, setCopied] = useState(false);
    const sql = useMemo(() => generateSqlFromSchema(schema), [schema]);

    const handleCopy = () => {
        navigator.clipboard.writeText(sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative bg-brand-surface rounded-lg p-4">
            <button
                onClick={handleCopy}
                className="absolute top-4 right-4 bg-brand-dark p-2 rounded-md text-brand-subtle hover:text-brand-text transition-colors"
                aria-label="Copiar código SQL"
            >
                {copied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <CopyIcon className="w-5 h-5" />}
            </button>
            <pre className="text-sm overflow-x-auto">
                <code dangerouslySetInnerHTML={{ __html: highlightSyntax(sql) }} />
            </pre>
        </div>
    );
};

export default SqlCode;