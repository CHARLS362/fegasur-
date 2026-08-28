import React from 'react';
import { AguayoTrim } from '../common/AguayoTrim';
import { ShieldCheck, Cpu, Building2, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-white border-t border-stone-200 text-slate-600 text-xs shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Col 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-bold font-display text-sm">
              <Building2 size={16} className="text-amber-600" />
              <span>FEGASUR 2026 — LVII EDICIÓN OFICIAL</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Feria Nacional Ganadera, Artesanal y Agroindustrial del Sur del Perú. Organizado bajo los estándares de la Dirección Regional Agraria y Gobierno Regional Puno.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-bold font-display text-sm">
              <MapPin size={16} className="text-emerald-700" />
              <span>Sede Oficial y Recinto</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
              Campo Ferial Juliaca — Anillo Agroindustrial<br />
              Provincia de San Román, Departamento de Puno, Perú.
            </p>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-bold font-display text-sm">
              <ShieldCheck size={16} className="text-blue-700" />
              <span>Seguridad Criptográfica & Normativa</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
              Estándar IEEE 830 / RUP v3.0<br />
              Firma HMAC-SHA256 • Serialización 1D/2D
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
          <div>
            © 2026 Comité Organizador FEGASUR — Todos los derechos reservados.
          </div>
          <div className="flex items-center gap-1 font-mono text-slate-500">
            <Cpu size={12} className="text-emerald-700" />
            <span>Frontend React Modular v1.0.0 • Latencia: &lt; 2ms</span>
          </div>
        </div>

      </div>

      {/* Bottom Aguayo Trim */}
      <AguayoTrim height="h-1" variant="subtle" />
    </footer>
  );
};
