import React, { useState } from 'react';
import { VideoRecord, UnitId } from '../types/digitalElectronics';
import { ALL_228_VIDEOS } from '../data/deVideosData';
import {
  Search,
  Play,
  ExternalLink,
  CheckCircle2,
  BookOpen,
  Zap,
  HelpCircle,
  Filter,
  X,
  Clock,
  Layers,
  List,
  LayoutGrid,
  Sparkles
} from 'lucide-react';
import { useLearning, CoreUnitId } from '../contexts/LearningContext';

interface YouTubeVideoLibraryProps {
  onOpenNotes?: (notesRef: string) => void;
  onOpenSimulator?: (circuitId: string) => void;
  onOpenQuiz?: (unitId: UnitId) => void;
}

export const YouTubeVideoLibrary: React.FC<YouTubeVideoLibraryProps> = ({
  onOpenNotes,
  onOpenSimulator,
  onOpenQuiz
}) => {
  const { unitProgress, recordVideoCompleted, openAiTutor } = useLearning();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [displayMode, setDisplayMode] = useState<'line-wise' | 'grid'>('line-wise');
  const [activeVideoModal, setActiveVideoModal] = useState<VideoRecord | null>(null);
  const [localWatchedIds, setLocalWatchedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cognita_watched_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const syncedVideoIds = React.useMemo(() => {
    const coreUnits: CoreUnitId[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];
    const set = new Set<string>(localWatchedIds);
    coreUnits.forEach(u => {
      (unitProgress[u]?.videosCompleted || []).forEach(id => set.add(id));
    });
    return Array.from(set);
  }, [localWatchedIds, unitProgress]);

  const toggleWatched = (video: VideoRecord) => {
    const alreadyWatched = syncedVideoIds.includes(video.id);
    if (!alreadyWatched) {
      void recordVideoCompleted(video.unitId, video.id, video.title);
    }
    setLocalWatchedIds(prev => {
      const updated = prev.includes(video.id)
        ? prev.filter(id => id !== video.id)
        : [...prev, video.id];
      try {
        localStorage.setItem('cognita_watched_videos', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const filteredVideos = ALL_228_VIDEOS.filter(v => {
    const matchesUnit =
      selectedUnit === 'All' ||
      v.unit.toLowerCase().includes(selectedUnit.toLowerCase()) ||
      v.unitId === selectedUnit;

    const matchesType =
      selectedType === 'All' ||
      v.content_type === selectedType;

    const matchesSearch =
      searchQuery.trim() === '' ||
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.sequence_no.toString() === searchQuery.trim();

    return matchesUnit && matchesType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#071430] rounded-2xl border border-blue-800/60 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 uppercase tracking-wider mb-2">
            <Play className="w-4 h-4 fill-rose-500 text-rose-500" />
            <span>Curated Video Learning Library</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
            228 YouTube Learning Lectures
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/80 mt-2 max-w-2xl leading-relaxed">
            All 228 exact videos mapped systematically across Units I through V and supplemental university exam topics. Watch concepts, review step-by-step solved problems, and cross-reference with syllabus notes.
          </p>
        </div>

        {/* Video Progress Summary */}
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-4 self-start md:self-auto shrink-0 text-center min-w-[170px]">
          <span className="text-[11px] text-blue-200/75 block font-medium">Lectures Completed</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {syncedVideoIds.length} <span className="text-sm text-blue-300/70 font-normal">/ 228</span>
          </span>
          <div className="w-full bg-[#061129] rounded-full h-1.5 mt-2 overflow-hidden border border-blue-800/60">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.round((syncedVideoIds.length / 228) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-lg">
        {/* Search Input */}
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
          <input
            type="text"
            placeholder="Search by title, topic, video # (e.g. 103, JK flip-flop)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#061129] border border-blue-800/70 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Unit Filter Dropdown/Tabs & Layout Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'All', label: 'All Units' },
              { id: 'unit-1', label: 'Unit I' },
              { id: 'unit-2', label: 'Unit II' },
              { id: 'unit-3', label: 'Unit III' },
              { id: 'unit-4', label: 'Unit IV' },
              { id: 'unit-5', label: 'Unit V' },
              { id: 'supplemental', label: 'Supp/PYQ' }
            ].map(u => (
              <button
                key={u.id}
                onClick={() => setSelectedUnit(u.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                  selectedUnit === u.id
                    ? 'bg-blue-600 text-white border-blue-500 font-semibold shadow-xs'
                    : 'text-blue-200 hover:text-white bg-[#061129] hover:bg-blue-900/50 border-blue-800/60'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>

          {/* Line-wise vs Grid View Switcher */}
          <div className="flex items-center bg-[#061129] p-1 rounded-lg border border-blue-800/70 text-xs font-semibold">
            <button
              onClick={() => setDisplayMode('line-wise')}
              className={`px-3 py-1 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'line-wise'
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
                  : 'text-blue-200/80 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5 text-sky-300" />
              <span>Line-wise List</span>
            </button>
            <button
              onClick={() => setDisplayMode('grid')}
              className={`px-3 py-1 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
                  : 'text-blue-200/80 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-sky-300" />
              <span>Grid View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Videos List Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-300/75 font-mono">
        <span>Showing {filteredVideos.length} of 228 lecture records arranged line-wise in order (1 to 228)</span>
        <span>Mode: {displayMode === 'line-wise' ? 'Line-wise Table' : '3-Column Grid'}</span>
      </div>

      {/* LINE-WISE VIEW (Table rows with exact URLs and actions) */}
      {displayMode === 'line-wise' && (
        <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#071430] text-blue-200 font-mono text-[11px] border-b border-blue-800/70">
                  <th className="py-3 px-4 w-14 text-center">#</th>
                  <th className="py-3 px-4 w-40">Unit & Syllabus</th>
                  <th className="py-3 px-4 min-w-[280px]">Lecture Topic & Description</th>
                  <th className="py-3 px-4 min-w-[240px]">YouTube Direct Link</th>
                  <th className="py-3 px-4 w-48 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/60 font-sans">
                {filteredVideos.map(video => {
                  const isWatched = syncedVideoIds.includes(video.id);

                  return (
                    <tr
                      key={video.id}
                      className={`hover:bg-blue-900/35 transition-colors ${isWatched ? 'bg-[#081736]' : ''}`}
                    >
                      {/* Column 1: Sequence # */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-block font-mono font-bold text-xs bg-[#061129] text-sky-300 px-2 py-0.5 rounded border border-blue-800/70 tabular-nums">
                          {video.sequence_no}
                        </span>
                      </td>

                      {/* Column 2: Unit */}
                      <td className="py-3 px-4">
                        <span className="font-mono text-[11px] font-semibold text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded border border-sky-400/30 block w-fit mb-1">
                          {video.unit.split('–')[0].trim()}
                        </span>
                        <span className="text-[11px] text-blue-200/70 font-medium block truncate max-w-[150px]">
                          {video.topic}
                        </span>
                      </td>

                      {/* Column 3: Title and Description */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-white text-xs sm:text-sm leading-snug">
                          {video.title}
                        </div>
                        <p className="text-[11px] text-blue-200/70 line-clamp-1 mt-0.5">
                          {video.description}
                        </p>
                      </td>

                      {/* Column 4: YouTube Link (Line-wise Exact URL) */}
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#061129] hover:bg-blue-950 rounded-lg border border-blue-800/70 font-mono text-[11px] text-blue-100 max-w-full">
                          <Play className="w-3 h-3 text-rose-400 fill-rose-500 shrink-0" />
                          <span className="truncate max-w-[200px]">{video.youtube_url}</span>
                          <a
                            href={video.youtube_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-400 hover:text-sky-300 shrink-0 ml-1"
                            title="Open exact YouTube link in new tab"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Column 5: Action Buttons */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            onClick={() => {
                              setActiveVideoModal(video);
                              if (!isWatched) toggleWatched(video);
                            }}
                            className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Watch</span>
                          </button>

                          {video.notes_reference && onOpenNotes && (
                            <button
                              onClick={() => onOpenNotes(video.notes_reference!)}
                              className="p-1.5 bg-[#061129] hover:bg-blue-900/60 text-blue-200 hover:text-white rounded-lg border border-blue-800/60 transition-colors cursor-pointer"
                              title="Read Topic PDF Notes"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {video.simulator_circuit_id && onOpenSimulator && (
                            <button
                              onClick={() => onOpenSimulator(video.simulator_circuit_id!)}
                              className="p-1.5 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 rounded-lg border border-sky-400/30 transition-colors cursor-pointer"
                              title="Test Circuit Simulator"
                            >
                              <Zap className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => toggleWatched(video)}
                            className="p-1.5 text-blue-300/60 hover:text-emerald-400 transition-colors cursor-pointer"
                            title={isWatched ? 'Mark as unwatched' : 'Mark as completed'}
                          >
                            <CheckCircle2 className={`w-4 h-4 ${isWatched ? 'text-emerald-400 fill-emerald-950' : ''}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GRID VIEW (Card Mode) */}
      {displayMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVideos.map(video => {
          const isWatched = syncedVideoIds.includes(video.id);

          return (
            <div
              key={video.id}
              className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 flex flex-col justify-between hover:border-sky-400/50 hover:shadow-lg transition-all group"
            >
              <div>
                {/* Top Row: Sequence #, Unit, Watched Checkbox */}
                <div className="flex items-center justify-between gap-2 mb-2 text-[11px] text-blue-300/75 font-mono">
                  <span className="font-bold text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded border border-sky-400/30 tabular-nums">
                    #{video.sequence_no}
                  </span>
                  <span className="truncate">{video.unit.split('–')[0]}</span>
                  <button
                    onClick={() => toggleWatched(video)}
                    className="p-1 text-blue-300/60 hover:text-emerald-400 transition-colors cursor-pointer"
                    title={isWatched ? 'Mark as unwatched' : 'Mark as watched'}
                  >
                    <CheckCircle2 className={`w-4 h-4 ${isWatched ? 'text-emerald-400 fill-emerald-950' : ''}`} />
                  </button>
                </div>

                {/* Video Title */}
                <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors line-clamp-2 leading-snug">
                  {video.title}
                </h3>

                {/* Topic and Description */}
                <div className="mt-1 text-[11px] text-sky-300/80 font-medium">{video.topic}</div>
                <p className="mt-2 text-xs text-blue-100/75 line-clamp-2 leading-relaxed">
                  {video.description}
                </p>

                {/* Visible Exact URL (as mandated by document requirement) */}
                <div className="mt-3 p-2 bg-[#061129] rounded-lg border border-blue-800/60 flex items-center justify-between text-[10px] font-mono text-blue-200/75 overflow-hidden">
                  <span className="truncate mr-2">{video.youtube_url}</span>
                  <a
                    href={video.youtube_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-400 hover:text-sky-300 shrink-0"
                    title="Open exact YouTube link in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-4 pt-3 border-t border-blue-800/50 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setActiveVideoModal(video);
                    if (!isWatched) toggleWatched(video);
                  }}
                  className="flex-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Video</span>
                </button>

                {video.notes_reference && onOpenNotes && (
                  <button
                    onClick={() => onOpenNotes(video.notes_reference!)}
                    className="p-1.5 bg-[#061129] hover:bg-blue-900/60 text-blue-200 rounded-lg border border-blue-800/60 text-xs font-medium transition-colors cursor-pointer"
                    title="View related PDF notes"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                )}

                {video.simulator_circuit_id && onOpenSimulator && (
                  <button
                    onClick={() => onOpenSimulator(video.simulator_circuit_id!)}
                    className="p-1.5 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 rounded-lg border border-sky-400/30 text-xs font-medium transition-colors cursor-pointer"
                    title="Launch circuit simulator"
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* In-App Video Modal Player */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-[#040B1B]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1B3B] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-blue-800/80 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 bg-[#071430] border-b border-blue-800/60 text-white flex items-center justify-between">
              <div className="truncate mr-4">
                <span className="text-[11px] font-mono text-rose-400 block">
                  Video #{activeVideoModal.sequence_no} · {activeVideoModal.unit}
                </span>
                <h3 className="text-sm font-bold text-white truncate">{activeVideoModal.title}</h3>
              </div>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="p-1.5 rounded-lg text-blue-300 hover:text-white hover:bg-blue-900/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Embedded Player or Fallback Container */}
            <div className="relative aspect-video w-full bg-black flex items-center justify-center">
              {activeVideoModal.youtube_id && activeVideoModal.youtube_id.length > 5 ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideoModal.youtube_id}?autoplay=1&rel=0`}
                  title={activeVideoModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="p-8 text-center text-white space-y-3">
                  <Play className="w-12 h-12 text-rose-500 mx-auto" />
                  <p className="text-sm font-semibold">{activeVideoModal.title}</p>
                  <a
                    href={activeVideoModal.youtube_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Modal Footer Info */}
            <div className="p-4 bg-[#071430] border-t border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="text-blue-200/80 line-clamp-1">{activeVideoModal.description}</span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const vid = activeVideoModal;
                    setActiveVideoModal(null);
                    openAiTutor({
                      activeView: 'Video Lectures',
                      unitTitle: vid.unit,
                      topic: vid.topic,
                      prefillQuestion: `Summarize and explain the concepts from Lecture #${vid.sequence_no}: "${vid.title}" (${vid.topic}) with worked examples.`
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI About Lecture</span>
                </button>
                <a
                  href={activeVideoModal.youtube_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-300 hover:text-sky-200 font-semibold flex items-center gap-1"
                >
                  <span>Direct URL</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
