
import React, { useMemo } from 'react';
import type { Schema, Table } from '../types';

interface TablePosition {
  x: number;
  y: number;
  width: number;
  height: number;
  columns: { name: string; y: number }[];
}

const PADDING = 20;
const TABLE_WIDTH = 220;
const HEADER_HEIGHT = 40;
const ROW_HEIGHT = 24;
const TABLE_GAP_Y = 50;

const SchemaDiagram: React.FC<{ schema: Schema }> = ({ schema }) => {
  const { positions, width, height, relations } = useMemo(() => {
    const tablePositions = new Map<string, TablePosition>();
    let currentY = PADDING;

    schema.tables.forEach((table) => {
      const tableHeight = HEADER_HEIGHT + table.columns.length * ROW_HEIGHT + PADDING / 2;
      const columnPositions = table.columns.map((col, i) => ({
        name: col.name,
        y: currentY + HEADER_HEIGHT + i * ROW_HEIGHT + ROW_HEIGHT / 2,
      }));
      tablePositions.set(table.name, {
        x: PADDING,
        y: currentY,
        width: TABLE_WIDTH,
        height: tableHeight,
        columns: columnPositions,
      });
      currentY += tableHeight + TABLE_GAP_Y;
    });

    const diagramWidth = TABLE_WIDTH + 2 * PADDING;
    const diagramHeight = currentY;

    const drawnRelations = new Set<string>();
    const calculatedRelations = schema.tables.flatMap((table) =>
      table.columns
        .filter((col) => col.foreignKey)
        .map((col) => {
          const fromTablePos = tablePositions.get(table.name)!;
          const toTablePos = tablePositions.get(col.foreignKey!.referencesTable)!;
          
          const relationKey = `${table.name}.${col.name}-${col.foreignKey!.referencesTable}.${col.foreignKey!.referencesColumn}`;
          if (drawnRelations.has(relationKey)) return null;
          drawnRelations.add(relationKey);

          const fromColumn = fromTablePos.columns.find(c => c.name === col.name)!;
          const toColumn = toTablePos.columns.find(c => c.name === col.foreignKey!.referencesColumn)!;

          const startX = fromTablePos.x + fromTablePos.width;
          const startY = fromColumn.y;
          
          const endX = toTablePos.x + toTablePos.width;
          const endY = toColumn.y;

          const midX1 = startX + 60;
          const midX2 = endX + 60;
          
          const path = `M ${startX} ${startY} C ${midX1} ${startY}, ${midX2} ${endY}, ${endX} ${endY}`;

          return {
            key: relationKey,
            path: path,
          };
        })
        .filter(Boolean)
    );

    return {
      positions: tablePositions,
      width: diagramWidth + 120, // Add space for relation lines
      height: diagramHeight,
      relations: calculatedRelations,
    };
  }, [schema]);

  return (
    <div className="p-4 bg-brand-background rounded-lg overflow-auto">
      <svg width={width} height={height} className="font-sans">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#60a5fa" />
          </marker>
        </defs>
        
        {/* Render relations */}
        {relations.map(relation => relation && (
          <path
            key={relation.key}
            d={relation.path}
            stroke="#60a5fa"
            strokeWidth="2"
            fill="none"
            markerEnd="url(#arrowhead)"
          />
        ))}

        {/* Render tables */}
        {schema.tables.map((table) => {
          const pos = positions.get(table.name)!;
          return (
            <g key={table.name} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                width={pos.width}
                height={pos.height}
                rx="8"
                fill="#1e293b"
                stroke="#3b82f6"
                strokeWidth="1"
              />
              <text
                x={pos.width / 2}
                y={HEADER_HEIGHT / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-bold text-lg fill-white"
              >
                {table.name}
              </text>
              <line
                x1="0"
                y1={HEADER_HEIGHT}
                x2={pos.width}
                y2={HEADER_HEIGHT}
                stroke="#3b82f6"
              />
              {table.columns.map((col, i) => (
                <g key={col.name} transform={`translate(0, ${HEADER_HEIGHT + i * ROW_HEIGHT})`}>
                  <text
                    x={PADDING}
                    y={ROW_HEIGHT / 2}
                    dominantBaseline="middle"
                    className="fill-brand-text text-sm"
                  >
                    {col.isPrimaryKey && '🔑 '}
                    {col.foreignKey && '🔗 '}
                    {col.name}
                  </text>
                  <text
                    x={pos.width - PADDING}
                    y={ROW_HEIGHT / 2}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-brand-subtle text-xs"
                  >
                    {col.dataType}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default SchemaDiagram;
