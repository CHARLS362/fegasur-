import React from 'react';
import { AguayoTrim } from '../common/AguayoTrim';
import { ShieldCheck, Sparkles, Building2, MapPin, CheckCircle2, Clock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-white/60 backdrop-blur-2xl border-t border-slate-200/80 text-slate-500 text-xs transition-colors">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Fila Principal de Información Estructurada estilo Apple */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start pb-6 border-b border-slate-200/60">
          
          {/* Col 1: Identidad Institucional */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-2xs">
                <Building2 size={13} />
              </div>
              <span className="font-display font-bold text-slate-900 text-xs tracking-tight">
                FEGASUR <span className="text-amber-600">2026</span>
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                LVII Edición
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
              Feria Nacional Ganadera, Artesanal y Agroindustrial del Sur del Perú. Plataforma de boletaje y recaudación oficial.
            </p>
          </div>

          {/* Col 2: Sede & Ubicación */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-[11px]">
              <MapPin size={13} className="text-blue-600" />
              <span>Sede Oficial</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Campo Ferial Juliaca<br />
              <span className="text-slate-400">San Román • Puno, Perú</span>
            </p>
          </div>

          {/* Col 3: Reglas de Horario Ferial */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-[11px]">
              <Clock size={13} className="text-amber-600" />
              <span>Régimen Operativo</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
              Diurno: 08:00 – 17:00 hrs<br />
              <span className="text-slate-400">Conciertos: 17:00 – 23:59 hrs</span>
            </p>
          </div>

          {/* Col 4: Criptografía & Estado del Sistema */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-[11px]">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>Seguridad & Auditoría</span>
            </div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50/80 border border-emerald-200/80 text-emerald-800 text-[10px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Cripto HMAC-SHA256 • Activo</span>
            </div>
          </div>

        </div>

        {/* Fila Inferior Minimalista (Apple Footer Standards) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400 font-normal">
          
          <div className="flex items-center gap-2">
            <span>© 2026 Comité Organizador FEGASUR. Todos los derechos reservados.</span>
          </div>

          {/* Enlaces y Estado de la Plataforma */}
          <div className="flex flex-wrap items-center gap-4 text-slate-500">
            <span className="hover:text-slate-800 transition cursor-pointer">Términos de Boletería</span>
            <span className="text-slate-300">•</span>
            <span className="hover:text-slate-800 transition cursor-pointer">Protocolo de Aforo</span>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1 text-slate-600 font-medium">
              <CheckCircle2 size={12} className="text-emerald-600" />
              <span>Sistema Operativo</span>
            </div>
          </div>

        </div>

      </div>

      {/* Sutil cinta andina tricolor en la base */}
      <AguayoTrim height="h-[2px]" variant="subtle" />
    </footer>
  );
};
