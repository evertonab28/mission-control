"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJarvis } from "@/lib/api-client";
import {
  History,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  AlertCircle,
  ExternalLink,
  Calendar,
} from "lucide-react";

interface Run {
  Id: number;
  Name: string;
  Status: string;
  CurrentStep: string;
  StartedAt: string;
  FinishedAt: string;
  ErrorMessage: string;
}

interface FileInfo {
  run: string;
  name: string;
  path: string;
}

export default function RunsPage() {
  const router = useRouter();
  const [runs, setRuns] = useState<Run[]>([]);
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRuns, setExpandedRuns] = useState<Set<number>>(new Set());

  const fetchData = async () => {
    try {
      const [runsRes, filesRes] = await Promise.all([
        fetchJarvis("runs"),
        fetchJarvis("files"),
      ]);

      if (runsRes.success) {
        const rawRuns = runsRes.data.list || runsRes.data.records || [];
        setRuns(rawRuns.map((r: any) => ({
          Id: r.id,
          Name: r.fields.Title || r.fields.project_name || `Run #${r.id}`,
          Status: r.fields.status || 'queued',
          CurrentStep: r.fields.current_step || '',
          StartedAt: r.fields.started_at || '',
          FinishedAt: r.fields.finished_at || '',
          ErrorMessage: r.fields.error_message || ''
        })));
      }
      
      if (filesRes.success) {
        setFiles(filesRes.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch runs data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Auto-polling for active runs
  useEffect(() => {
    const hasActive = runs.some(r => r.Status === 'running' || r.Status === 'queued' || r.Status === 'Initializing workflow via Dashboard...');
    if (!hasActive) return;

    const interval = setInterval(() => {
      fetchData();
    }, 5000); // Poll every 5s if active tasks exist

    return () => clearInterval(interval);
  }, [runs]);

  const toggleExpand = (id: number) => {
    const next = new Set(expandedRuns);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setExpandedRuns(next);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-muted text-sm font-medium">Carregando execuções...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">Workflow Runs</h1>
            {runs.some(r => r.Status === 'running') && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Live</span>
              </div>
            )}
          </div>
          <p className="text-muted text-sm mt-1">Histórico de execuções dos agentes Jarvis.</p>
        </div>
        <button 
          onClick={() => fetchData()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-card-elevated hover:bg-white/10 border border-white/5 rounded-lg transition-all text-sm font-medium"
        >
          <History className="w-4 h-4" />
          Atualizar Lista
        </button>
      </div>

      <div className="space-y-4">
        {runs.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center">
            <div className="w-16 h-16 bg-card-elevated rounded-full flex items-center justify-center mx-auto mb-4">
              <History className="w-8 h-8 text-white/20" />
            </div>
            <h3 className="text-lg font-semibold">Nenhuma execução encontrada</h3>
            <p className="text-muted text-sm mt-1">Inicie um novo workflow para ver o progresso aqui.</p>
          </div>
        ) : (
          runs.map((run) => (
            <div 
              key={run.Id}
              className={`bg-card overflow-hidden transition-all duration-300 ${
                expandedRuns.has(run.Id) ? 'ring-1 ring-accent/30 shadow-xl shadow-accent/5' : 'border border-white/5'
              } rounded-xl`}
            >
              {/* Header */}
              <div 
                onClick={() => toggleExpand(run.Id)}
                className="p-4 sm:p-5 flex items-center gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex-shrink-0">
                  {run.Status === 'completed' && <CheckCircle className="w-6 h-6 text-green-500" />}
                  {run.Status === 'failed' && <XCircle className="w-6 h-6 text-red-500" />}
                  {(run.Status === 'running' || run.Status === 'queued' || run.Status === 'Initializing workflow via Dashboard...') && (
                    <div className="relative">
                      <Clock className="w-6 h-6 text-blue-400 animate-pulse" />
                      <div className="absolute inset-0 bg-blue-400/20 blur-md rounded-full animate-pulse" />
                    </div>
                  )}
                </div>

                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-muted">#{run.Id}</span>
                    <h3 className="text-sm font-bold truncate">{run.Name}</h3>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted font-medium">
                    <div className="flex items-center gap-1 uppercase tracking-wider">
                      <div className={`w-1 h-1 rounded-full ${
                        run.Status === 'completed' ? 'bg-green-500' : 
                        run.Status === 'failed' ? 'bg-red-500' : 'bg-blue-400'
                      }`} />
                      {run.Status}
                    </div>
                    {run.CurrentStep && (
                      <>
                        <span className="w-px h-2 bg-white/10" />
                        <span className="text-accent-blue font-bold uppercase tracking-wider">{run.CurrentStep}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="hidden md:flex flex-col items-end gap-1 text-[10px] text-muted text-right">
                  <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded">
                    <Calendar className="w-3 h-3 opacity-50" />
                    {run.StartedAt ? new Date(run.StartedAt).toLocaleString() : 'Pendente'}
                  </div>
                </div>

                <div className="flex-shrink-0 ml-2">
                  {expandedRuns.has(run.Id) ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </div>
              </div>

              {/* Details Pane */}
              {expandedRuns.has(run.Id) && (
                <div className="px-5 pb-5 pt-0 border-t border-white/5 bg-black/20">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
                    {/* LEFT: Execution Details */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted">
                        <History className="w-3 h-3" />
                        Execution Details
                      </div>
                      <div className="space-y-3">
                         {run.StartedAt && (
                           <div className="flex justify-between items-center text-xs p-3 rounded-lg bg-white/5 border border-white/5">
                             <span className="text-muted font-medium">Started At</span>
                             <span className="font-mono">{new Date(run.StartedAt).toLocaleString()}</span>
                           </div>
                         )}
                         {run.FinishedAt && (
                           <div className="flex justify-between items-center text-xs p-3 rounded-lg bg-white/5 border border-white/5">
                             <span className="text-muted font-medium">Finished At</span>
                             <span className="font-mono">{new Date(run.FinishedAt).toLocaleString()}</span>
                           </div>
                         )}
                         {run.ErrorMessage && (
                           <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 space-y-2">
                             <div className="flex items-center gap-2 text-red-400 text-[10px] font-bold uppercase tracking-widest">
                               <AlertCircle className="w-3 h-3" />
                               Error Log
                             </div>
                             <p className="text-[11px] font-mono leading-relaxed text-red-200/80">
                               {run.ErrorMessage}
                             </p>
                           </div>
                         )}
                      </div>
                    </div>

                    {/* RIGHT: Generated Files */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted">
                        <FileText className="w-3 h-3" />
                        Generated Files ({files.filter(f => f.run === `run-${run.Id}`).length})
                      </div>
                      <div className="space-y-2">
                        {files.filter(f => f.run === `run-${run.Id}`).length === 0 ? (
                           <div className="p-6 text-center rounded-xl border border-dashed border-white/10 bg-white/[0.02]">
                             <p className="text-xs text-muted">Nenhum arquivo gerado ainda.</p>
                           </div>
                        ) : (
                          files.filter(f => f.run === `run-${run.Id}`).map((file, i) => (
                            <div 
                              key={i}
                              className="p-3 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/10 transition-all group"
                            >
                              <div className="flex items-center gap-2 overflow-hidden">
                                <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
                                <span className="text-xs font-medium truncate">
                                  {file.name}
                                </span>
                              </div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/artifacts?run=${file.run}&file=${encodeURIComponent(file.name)}`);
                                }}
                                className="p-1.5 rounded-md hover:bg-accent hover:text-white transition-all text-muted"
                                title="Abrir arquivo"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
