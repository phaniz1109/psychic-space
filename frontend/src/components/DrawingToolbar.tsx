/**
 * DrawingToolbar Component
 *
 * Toolbar for chart drawing tools with icon buttons
 */

import React, { useState } from "react";
import { DrawingType } from "../utils/DrawingManager";

interface DrawingToolbarProps {
  activeDrawing: DrawingType | null;
  onSelectTool: (tool: DrawingType | null) => void;
  onClearAll: () => void;
  onExport: () => void;
  onImport: () => void;
  drawingsCount: number;
  theme?: "light" | "dark";
}

interface Tool {
  type: DrawingType;
  icon: string;
  label: string;
  shortcut?: string;
}

const DRAWING_TOOLS: Tool[] = [
  {
    type: "horizontal-line",
    icon: "━",
    label: "Horizontal Line",
    shortcut: "H",
  },
  { type: "vertical-line", icon: "┃", label: "Vertical Line", shortcut: "V" },
  { type: "trendline", icon: "╱", label: "Trendline", shortcut: "T" },
  { type: "fibonacci", icon: "φ", label: "Fibonacci", shortcut: "F" },
  { type: "rectangle", icon: "▭", label: "Rectangle", shortcut: "R" },
  { type: "arrow-up", icon: "↑", label: "Arrow Up" },
  { type: "arrow-down", icon: "↓", label: "Arrow Down" },
  { type: "text", icon: "T", label: "Text", shortcut: "A" },
  { type: "measure", icon: "📏", label: "Measure", shortcut: "M" },
];

// Cursor tool is handled separately since it's not a drawing type
const CURSOR_TOOL = { icon: "✋", label: "Cursor (Pan)", shortcut: "Esc" };

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  activeDrawing,
  onSelectTool,
  onClearAll,
  onExport,
  onImport,
  drawingsCount,
  theme = "dark",
}) => {
  const [showMore, setShowMore] = useState(false);

  const handleToolClick = (tool: DrawingType) => {
    if (activeDrawing === tool) {
      onSelectTool(null); // Deselect
    } else {
      onSelectTool(tool);
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        onImport();
        // Parent component will handle actual import logic
        console.log("Import file content:", content);
      } catch (error) {
        console.error("Failed to read import file:", error);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-2 p-3 bg-dark-bg-secondary border-b border-dark-border-primary">
      {/* Main toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xl font-bold text-dark-text-secondary mr-2">
          Drawing Tools:
        </span>

        {/* Cursor tool (first button) */}
        <button
          onClick={() => onSelectTool(null)}
          title={`${CURSOR_TOOL.label} (${CURSOR_TOOL.shortcut})`}
          className={`px-3 py-2 rounded text-base font-bold transition-all ${
            activeDrawing === null
              ? "bg-dark-accent-blue text-white"
              : "bg-dark-bg-tertiary text-dark-text-secondary hover:bg-dark-bg-hover"
          }`}
        >
          {CURSOR_TOOL.icon}
        </button>

        {/* Drawing tool buttons */}
        {DRAWING_TOOLS.slice(0, showMore ? undefined : 6).map((tool) => (
          <button
            key={tool.type}
            onClick={() => handleToolClick(tool.type)}
            title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ""}`}
            className={`px-3 py-2 rounded text-base font-bold transition-all min-w-[40px] flex items-center justify-center ${
              activeDrawing === tool.type
                ? "bg-dark-accent-blue text-white"
                : "bg-dark-bg-tertiary text-dark-text-secondary hover:bg-dark-bg-hover"
            }`}
          >
            {tool.icon}
          </button>
        ))}

        {/* Show more/less toggle */}
        {!showMore && DRAWING_TOOLS.length > 6 && (
          <button
            onClick={() => setShowMore(true)}
            className="px-3 py-2 bg-dark-bg-tertiary border-none rounded text-xs font-bold text-dark-text-secondary cursor-pointer hover:bg-dark-bg-hover transition-colors"
          >
            +{DRAWING_TOOLS.length - 6} More
          </button>
        )}

        {showMore && (
          <button
            onClick={() => setShowMore(false)}
            className="px-3 py-2 bg-dark-bg-tertiary border-none rounded text-xs font-bold text-dark-text-secondary cursor-pointer hover:bg-dark-bg-hover transition-colors"
          >
            Show Less
          </button>
        )}

        {/* Divider */}
        <div className="w-px h-[30px] bg-dark-border-primary mx-2" />

        {/* Action buttons */}
        <button
          onClick={onClearAll}
          disabled={drawingsCount === 0}
          className={`px-4 py-2 rounded text-xs font-bold transition-colors ${
            drawingsCount > 0
              ? "bg-red-500 text-white hover:bg-red-600 cursor-pointer"
              : "bg-dark-bg-tertiary text-dark-text-secondary opacity-50 cursor-not-allowed"
          }`}
        >
          🗑️ Clear All ({drawingsCount})
        </button>

        <button
          onClick={onExport}
          disabled={drawingsCount === 0}
          className={`px-4 py-2 rounded text-xs font-bold transition-colors ${
            drawingsCount > 0
              ? "bg-green-500 text-white hover:bg-green-600 cursor-pointer"
              : "bg-dark-bg-tertiary text-dark-text-secondary opacity-50 cursor-not-allowed"
          }`}
        >
          💾 Export
        </button>

        <label className="px-4 py-2 bg-blue-500 border-none rounded text-xs font-bold text-white cursor-pointer hover:bg-blue-600 transition-colors">
          📂 Import
          <input
            type="file"
            accept=".json"
            onChange={handleFileImport}
            className="hidden"
          />
        </label>
      </div>

      {/* Active drawing indicator */}
      {activeDrawing && (
        <div className="px-3 py-2 bg-dark-accent-blue rounded text-white text-sm font-bold flex items-center justify-between">
          <span>
            Drawing Mode:{" "}
            {DRAWING_TOOLS.find((t) => t.type === activeDrawing)?.label}
          </span>
          <button
            onClick={() => onSelectTool(null)}
            className="px-2 py-1 bg-white/20 border-none rounded text-white text-[11px] font-bold cursor-pointer hover:bg-white/30 transition-colors"
          >
            ESC to Cancel
          </button>
        </div>
      )}

      {/* Keyboard shortcuts hint */}
      <div className="text-[11px] text-dark-text-tertiary italic">
        💡 Tip: Use keyboard shortcuts (H, V, T, F, etc.) to quickly select
        tools
      </div>
    </div>
  );
};
