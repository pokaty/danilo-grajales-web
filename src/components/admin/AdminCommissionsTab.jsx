import { useState } from 'react';
import {
  createCommission,
  deleteCommission,
  updateCommission,
} from '../../services/portfolioService';

const COMMISSION_STATUSES = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'terminado', label: 'Terminado' },
];

const EMPTY_COMMISSION = {
  client_name: '',
  client_phone: '',
  artwork_reference: '',
  notes: '',
  status: 'nuevo',
};

/**
 * Pestaña de Encargos (`commissions`).
 *
 * ¿Por qué los encargos se registran aquí manualmente?
 * Según las reglas de negocio, los clientes escriben primero por WhatsApp; cuando se
 * concreta un pedido, Danilo lo anota en este tablero para llevar seguimiento claro
 * (`nuevo` -> `en_proceso` -> `terminado`) sin perder mensajes entre chats.
 */
export default function AdminCommissionsTab({ commissions = [], onChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [form, setForm] = useState(EMPTY_COMMISSION);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_COMMISSION);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      client_name: item.client_name ?? '',
      client_phone: item.client_phone ?? '',
      artwork_reference: item.artwork_reference ?? '',
      notes: item.notes ?? '',
      status: item.status ?? 'nuevo',
    });
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      if (editingId) {
        await updateCommission(editingId, form);
        setFeedback({ type: 'success', text: 'Encargo actualizado correctamente.' });
      } else {
        await createCommission(form);
        setFeedback({ type: 'success', text: 'Encargo registrado en el seguimiento.' });
      }
      resetForm();
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateCommission(id, { status: nextStatus });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `¿Desea eliminar el encargo de "${item.client_name}"?`
    );
    if (!confirmed) return;

    try {
      await deleteCommission(item.id);
      if (editingId === item.id) resetForm();
      setFeedback({ type: 'success', text: 'Encargo eliminado.' });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const filteredCommissions =
    filterStatus === 'all'
      ? commissions
      : commissions.filter((item) => item.status === filterStatus);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-carbon">
          Seguimiento de encargos
        </h2>
        <p className="mt-1 font-sans text-sm text-sepia">
          Registre aquí los pedidos recibidos por WhatsApp y actualice su avance.
        </p>
      </div>

      {feedback.text && (
        <div
          role="status"
          className={`rounded-sm border px-4 py-3 font-sans text-sm ${
            feedback.type === 'error'
              ? 'border-sepia/50 bg-sepia/10 text-carbon'
              : 'border-oro-viejo bg-oro-viejo/15 text-carbon'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Formulario de registro manual */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-sm border border-oro-viejo/35 bg-marfil p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-serif text-2xl font-semibold text-carbon">
            {editingId ? 'Editar encargo' : 'Registrar nuevo encargo'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer font-sans text-xs uppercase tracking-[0.16em] text-sepia hover:text-ocre"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Nombre del cliente *
            </label>
            <input
              type="text"
              required
              value={form.client_name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, client_name: event.target.value }))
              }
              placeholder="Ej. Carlos Ramírez"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              WhatsApp / Teléfono
            </label>
            <input
              type="text"
              value={form.client_phone}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, client_phone: event.target.value }))
              }
              placeholder="Ej. 573001234567"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Estado
            </label>
            <select
              value={form.status}
              onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            >
              {COMMISSION_STATUSES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Obra o referencia solicitada
            </label>
            <input
              type="text"
              value={form.artwork_reference}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, artwork_reference: event.target.value }))
              }
              placeholder="Ej. Caballo criollo al óleo 70 x 90 cm"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Notas (plazo, acuerdo, detalles)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Ej. Entrega estimada fin de mes, marco en madera"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="cursor-pointer rounded-sm bg-ocre px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90 disabled:opacity-60"
          >
            {isSaving ? 'Guardando...' : editingId ? 'Actualizar encargo' : 'Registrar encargo'}
          </button>
        </div>
      </form>

      {/* Filtro rápido por estado */}
      <div className="flex flex-wrap gap-2">
        {[{ value: 'all', label: 'Todos' }, ...COMMISSION_STATUSES].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilterStatus(opt.value)}
            className={`cursor-pointer rounded-sm border px-3.5 py-1.5 font-sans text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
              filterStatus === opt.value
                ? 'border-ocre bg-ocre text-marfil'
                : 'border-oro-viejo/50 bg-marfil text-sepia hover:border-ocre hover:text-carbon'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Lista de encargos */}
      <div className="space-y-3">
        {filteredCommissions.map((item) => {
          const cleanPhone = (item.client_phone || '').replace(/\D/g, '');
          return (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-sm border border-oro-viejo/35 bg-marfil p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="font-serif text-2xl font-semibold text-carbon">
                    {item.client_name}
                  </h4>
                  {cleanPhone && (
                    <a
                      href={`https://wa.me/${cleanPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans text-xs text-ocre underline underline-offset-4 hover:text-carbon"
                    >
                      WhatsApp: {item.client_phone}
                    </a>
                  )}
                </div>

                {item.artwork_reference && (
                  <p className="font-sans text-sm font-medium text-carbon/90">
                    {item.artwork_reference}
                  </p>
                )}

                {item.notes && (
                  <p className="font-sans text-xs leading-relaxed text-sepia">{item.notes}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Estado del encargo de ${item.client_name}`}
                  value={item.status}
                  onChange={(event) => handleStatusChange(item.id, event.target.value)}
                  className="rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-1.5 font-sans text-xs text-carbon focus:border-ocre focus:outline-none"
                >
                  {COMMISSION_STATUSES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="cursor-pointer rounded-sm border border-oro-viejo/60 px-3 py-1.5 font-sans text-xs uppercase tracking-wider text-sepia hover:border-ocre hover:text-ocre"
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="cursor-pointer rounded-sm border border-carbon/20 px-3 py-1.5 font-sans text-xs uppercase tracking-wider text-sepia hover:border-carbon hover:text-carbon"
                >
                  Eliminar
                </button>
              </div>
            </div>
          );
        })}

        {filteredCommissions.length === 0 && (
          <div className="rounded-sm border border-oro-viejo/30 p-10 text-center font-sans text-sm text-sepia">
            No hay encargos registrados en este estado.
          </div>
        )}
      </div>
    </div>
  );
}
