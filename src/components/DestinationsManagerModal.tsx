import { useRef, useState } from 'react';
import { Download, FolderOpen, RotateCcw, Upload, X } from 'lucide-react';
import type { Destination } from '../types';
import {
  exportDestinationsJson,
  parseDestinationsJson,
} from '../utils/storageAndShare';

interface DestinationsManagerModalProps {
  destinations: Destination[];
  onReplaceDestinations: (destinations: Destination[]) => void;
  onMergeDestinations: (destinations: Destination[]) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

export function DestinationsManagerModal({
  destinations,
  onReplaceDestinations,
  onMergeDestinations,
  onResetDefaults,
  onClose,
}: DestinationsManagerModalProps) {
  const [listName, setListName] = useState('Costa Rica Destinations');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    exportDestinationsJson(destinations, listName.trim() || 'Costa Rica Destinations');
    setStatusMessage({
      type: 'success',
      text: `Saved ${destinations.length} destinations to JSON file.`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const loaded = parseDestinationsJson(text);
      if (importMode === 'replace') {
        onReplaceDestinations(loaded);
        setStatusMessage({
          type: 'success',
          text: `Replaced list with ${loaded.length} destinations from ${file.name}.`,
        });
      } else {
        onMergeDestinations(loaded);
        setStatusMessage({
          type: 'success',
          text: `Merged ${loaded.length} destinations from ${file.name}.`,
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to parse JSON file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <FolderOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Save & Load Destinations
              </h2>
              <p className="text-xs text-stone-500">
                Export or import your list of possible Costa Rica destinations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Save / Export */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
            <h3 className="text-xs font-bold text-stone-800">
              Save Current List ({destinations.length} destinations)
            </h3>
            <p className="mt-0.5 text-[11px] text-stone-500">
              Download as a portable JSON file you can reload anytime or share.
            </p>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                placeholder="List name..."
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" />
                Save JSON
              </button>
            </div>
          </div>

          {/* Load / Import */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5">
            <h3 className="text-xs font-bold text-stone-800">
              Load Destinations from File
            </h3>
            <p className="mt-0.5 text-[11px] text-stone-500">
              Choose whether to merge with your existing destinations or replace them.
            </p>
            <div className="mt-2.5 flex items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="text-emerald-700"
                />
                Merge
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="text-emerald-700"
                />
                Replace list
              </label>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              <Upload className="h-3.5 w-3.5" />
              Choose Destinations JSON File
            </button>
          </div>

          {/* Reset defaults */}
          <div className="flex items-center justify-between border-t border-stone-100 pt-3">
            <span className="text-[11px] text-stone-500">
              Restore built-in Costa Rica catalog
            </span>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setStatusMessage({
                  type: 'success',
                  text: 'Restored default Costa Rica destinations.',
                });
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          </div>

          {statusMessage && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-medium ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
