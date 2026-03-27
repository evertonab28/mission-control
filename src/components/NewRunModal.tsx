"use client";

import { useState } from "react";
import { 
  X, 
  Play, 
  Plus, 
  Github, 
  FileArchive, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Code,
  Layout,
  Globe
} from "lucide-react";

interface NewRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function NewRunModal({ isOpen, onClose, onSuccess }: NewRunModalProps) {
  const [loading, setLoading] = useState(false);
  const [workflowType, setWorkflowType] = useState<"novo_sistema" | "sistema_existente">("novo_sistema");
  const [inputType, setInputType] = useState<"brief" | "github" | "zip">("brief");
  
  // Form fields
  const [projectName, setProjectName] = useState("");
  const [objective, setObjective] = useState("");
  const [inputText, setInputText] = useState("");
  const [constraints, setConstraints] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload: any = {
      workflow_type: workflowType,
      project_name: projectName,
      objective: objective,
    };

    if (workflowType === "novo_sistema") {
      payload.input_type = "brief";
      payload.input_text = inputText;
      payload.constraints = constraints;
    } else {
      payload.input_type = inputType;
      if (inputType === "github") {
        payload.source_url = sourceUrl;
      }
    }

    try {
      const res = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to create run");
      }

      onSuccess?.();
      onClose();
      // Reset form
      setProjectName("");
      setObjective("");
      setInputText("");
      setConstraints("");
      setSourceUrl("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        style={{ backgroundColor: "#0f111a", borderColor: "rgba(255,255,255,0.1)" }}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Plus className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">Nova Workflow Run</h2>
              <p className="text-xs text-gray-400">Inicie um novo ciclo de IA para o seu projeto</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
            {/* Type Selection */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setWorkflowType("novo_sistema");
                  setInputType("brief");
                }}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl border transition-all ${
                  workflowType === "novo_sistema" 
                    ? "bg-blue-500/10 border-blue-500 text-blue-400" 
                    : "bg-gray-800/50 border-gray-800 text-gray-500 hover:bg-gray-800"
                }`}
              >
                <Plus className="w-6 h-6" />
                <span className="font-bold text-sm">Novo Sistema</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkflowType("sistema_existente");
                  setInputType("github");
                }}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl border transition-all ${
                  workflowType === "sistema_existente" 
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" 
                    : "bg-gray-800/50 border-gray-800 text-gray-500 hover:bg-gray-800"
                }`}
              >
                <Code className="w-6 h-6" />
                <span className="font-bold text-sm">Sistema Existente</span>
              </button>
            </div>

            {/* Common Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nome do Projeto</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Ex: Minha Nova SaaS"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Objetivo Principal</label>
                <input
                  type="text"
                  required
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Ex: Criar um MVP de gestão financeira"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>
            </div>

            {/* Novo Sistema Specific Fields */}
            {workflowType === "novo_sistema" && (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Briefing do Projeto</label>
                  <textarea
                    required
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Descreva as funcionalidades, público-alvo e regras..."
                    rows={4}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Restrições Técnicas</label>
                  <input
                    type="text"
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                    placeholder="Ex: Next.js, PostgreSQL, Tailwind"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Sistema Existente Specific Fields */}
            {workflowType === "sistema_existente" && (
              <div className="space-y-6 animate-in slide-in-from-top-2 duration-200">
                <div className="flex gap-4 p-1 bg-gray-800/50 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setInputType("github")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                      inputType === "github" ? "bg-gray-700 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </button>
                  <button
                    type="button"
                    disabled
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold text-gray-600 cursor-not-allowed"
                  >
                    <FileArchive className="w-4 h-4" />
                    ZIP <span className="text-[10px] bg-gray-700 px-1 rounded ml-1 opacity-50 uppercase tracking-tighter">em breve</span>
                  </button>
                </div>

                {inputType === "github" && (
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">URL do Repositório</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="url"
                        required
                        value={sourceUrl}
                        onChange={(e) => setSourceUrl(e.target.value)}
                        placeholder="https://github.com/usuario/projeto"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 animate-in shake-in duration-200">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-xs text-red-400 font-medium">{error}</span>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-800 flex gap-3 bg-white/5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-3 rounded-xl border border-gray-700 font-bold text-sm text-gray-400 hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white transition-all shadow-xl disabled:opacity-50 ${
                workflowType === "novo_sistema" ? "bg-blue-600 hover:bg-blue-500" : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Iniciar Run
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
