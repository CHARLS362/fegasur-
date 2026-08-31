import React, { useState } from 'react';
import { useFegasur } from '../../../context/FegasurContext';
import { Ticket } from '../../../types';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Award, 
  UserPlus, 
  Search, 
  Printer, 
  CheckCircle2, 
  Building2, 
  User, 
  FileText, 
  Clock,
  Shield,
  CreditCard
} from 'lucide-react';
import { TicketPrintModal } from '../../ticket/TicketPrintModal';

export const InvitationsModule: React.FC = () => {
  const { tickets, issueAuthorityInvitation } = useFegasur();

  // Form State
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [dni, setDni] = useState('');
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal Print State
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedTicketForPrint, setSelectedTicketForPrint] = useState<Ticket | null>(null);
  const [lastIssuedTicket, setLastIssuedTicket] = useState<Ticket | null>(null);

  // Filter only invitation tickets
  const invitationTickets = tickets.filter(t => t.categoryCode === 'AUTORIDAD_INVITACION');
  
  const filteredInvitations = invitationTickets.filter(t => 
    (t.recipientName && t.recipientName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.recipientInstitution && t.recipientInstitution.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.recipientDni && t.recipientDni.includes(searchTerm))
  );

  const handleIssueInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !institution.trim()) return;

    const newTicket = issueAuthorityInvitation({
      name: name.trim(),
      institution: institution.trim(),
      dni: dni.trim() || 'NO-REGISTRADO',
      notes: notes.trim()
    });

    setLastIssuedTicket(newTicket);
    setName('');
    setInstitution('');
    setDni('');
    setNotes('');
  };

  const handlePrint = (ticket: Ticket) => {
    setSelectedTicketForPrint(ticket);
    setPrintModalOpen(true);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      {/* Banner del Módulo */}
      <div className="sis-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
            <Award size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Pases de Invitación Oficial — Autoridades (Sin Costo)
              </h1>
              <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-bold">
                Tarifa: S/. 0.00
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro nominativo y emisión de credenciales de acceso protocolar para alcaldías, ministerios, jueces ganaderos y prensa.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-[10px] text-slate-500 block">Total Emitidos</span>
            <span className="text-base font-bold text-amber-700 font-mono">{invitationTickets.length}</span>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-[10px] text-slate-500 block">Ingresaron a Puerta</span>
            <span className="text-base font-bold text-emerald-700 font-mono">
              {invitationTickets.filter(t => t.status === 'INGRESADO').length}
            </span>
          </div>
        </div>
      </div>

      {/* Grid de Formulario y Listado */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Formulario de Emisión (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sis-card p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <UserPlus size={16} className="text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Emitir Nuevo Pase Protocolar
              </h2>
            </div>

            <form onSubmit={handleIssueInvitation} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <User size={13} className="text-slate-400" />
                  Nombre Completo de la Autoridad / Invitado *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Dr. Richard Hancco Soncco"
                  className="w-full sis-input px-3 py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Building2 size={13} className="text-slate-400" />
                  Institución, Cargo u Organización *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Ej: Gobierno Regional de Puno / Alcaldía"
                  className="w-full sis-input px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    DNI / Documento
                  </label>
                  <input
                    type="text"
                    value={dni}
                    onChange={(e) => setDni(e.target.value)}
                    placeholder="8 dígitos"
                    maxLength={12}
                    className="w-full sis-input px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    Costo Oficial
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between">
                    <span>S/. 0.00</span>
                    <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-200 font-mono">
                      GRATUITO
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <FileText size={13} className="text-slate-400" />
                  Observaciones / Protocolo
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej: Ubicación en Palco Oficial de Honor"
                  className="w-full sis-input px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 sis-btn-amber text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
              >
                <Award size={15} />
                <span>Generar Pase Oficial de Honor</span>
              </button>
            </form>
          </div>

          {/* Último Pase Emitido */}
          {lastIssuedTicket && (
            <div className="sis-card p-4 border-emerald-200 bg-emerald-50/50 space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <CheckCircle2 size={15} className="text-emerald-700" />
                  <span>Pase Emitido Exitosamente</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  {lastIssuedTicket.serialNumber}
                </span>
              </div>

              <div className="text-xs text-slate-700 space-y-0.5">
                <div className="font-bold text-slate-900">{lastIssuedTicket.recipientName}</div>
                <div className="text-slate-500 text-[11px]">{lastIssuedTicket.recipientInstitution}</div>
                <div className="text-[10px] text-amber-800 font-semibold">Costo: S/. 0.00 (Pase Protocolar)</div>
              </div>

              <button
                onClick={() => handlePrint(lastIssuedTicket)}
                className="w-full py-1.5 sis-btn-secondary text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer size={13} />
                <span>Imprimir Credencial</span>
              </button>
            </div>
          )}
        </div>

        {/* Listado y Búsqueda de Autoridades Acreditadas (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="sis-card p-5 space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Shield size={16} className="text-slate-600" />
                  Registro de Pases Emitidos ({filteredInvitations.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Control y verificación de ingreso para invitados de honor
                </p>
              </div>

              {/* Buscador */}
              <div className="relative min-w-[220px]">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar autoridad, cargo o serie..."
                  className="w-full sis-input pl-8 pr-3 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* Listado */}
            <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
              {filteredInvitations.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No se encontraron registros de invitaciones con ese criterio.
                </div>
              ) : (
                filteredInvitations.map((inv) => {
                  const isEntered = inv.status === 'INGRESADO';

                  return (
                    <div
                      key={inv.id}
                      className="p-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-1 rounded bg-white border border-slate-200 shrink-0">
                          <QRCodeSVG value={inv.cryptoHash || inv.serialNumber} size={42} level="M" />
                        </div>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.2 rounded border border-amber-200">
                              {inv.serialNumber}
                            </span>
                            
                            <span className={`text-[10px] font-bold px-2 py-0.2 rounded ${
                              isEntered
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {isEntered ? 'INGRESÓ AL RECINTO' : 'ACTIVO / POR INGRESAR'}
                            </span>
                          </div>

                          <h3 className="text-xs font-bold text-slate-900 mt-1">
                            {inv.recipientName || 'Autoridad Invitada'}
                          </h3>
                          
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Building2 size={11} className="text-slate-400" />
                            {inv.recipientInstitution}
                          </p>

                          {inv.enteredAt && (
                            <p className="text-[10px] text-emerald-700 flex items-center gap-1 font-mono">
                              <Clock size={10} /> Ingreso: {new Date(inv.enteredAt).toLocaleTimeString('es-PE')}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase block">Costo</span>
                          <span className="text-xs font-bold text-amber-800 font-mono">S/. 0.00</span>
                        </div>

                        <button
                          onClick={() => handlePrint(inv)}
                          className="px-2.5 py-1 sis-btn-secondary text-xs font-semibold flex items-center gap-1"
                        >
                          <Printer size={12} />
                          <span>Imprimir</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Modal de Impresión */}
      {printModalOpen && selectedTicketForPrint && (
        <TicketPrintModal
          isOpen={printModalOpen}
          onClose={() => setPrintModalOpen(false)}
          tickets={[selectedTicketForPrint]}
        />
      )}
    </div>
  );
};
