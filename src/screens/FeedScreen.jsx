import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit3,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'

const CATEGORIES = [
  'Todas',
  'Via Pública',
  'Iluminação',
  'Limpeza',
  'Sinalização',
  'Outros',
]

const STATUS_CYCLE = {
  Aberto: 'Em Análise',
  'Em Análise': 'Resolvido',
  Resolvido: 'Aberto',
}

const STATUS_STYLE = {
  Aberto: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'Em Análise': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Resolvido: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
}

export default function FeedScreen({
  items,
  loading,
  errorBanner,
  currentUserId,
  onRefresh,
  onNewClick,
  onUpdateItem,
  onDeleteItem,
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')

  const filtered = items.filter((item) => {
    const matchesCat = category === 'Todas' || item.categoria === category
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      item.titulo.toLowerCase().includes(q) ||
      (item.descricao || '').toLowerCase().includes(q)
    return matchesCat && matchesSearch
  })

  const totalOpen = items.filter((i) => i.status === 'Aberto').length
  const totalResolved = items.filter((i) => i.status === 'Resolvido').length

  function startEdit(item) {
    setEditingId(item.id)
    setEditTitle(item.titulo)
    setEditDesc(item.descricao || '')
  }

  async function saveEdit(item) {
    if (!editTitle.trim()) return
    await onUpdateItem(item.id, {
      titulo: editTitle.trim(),
      descricao: editDesc.trim(),
    })
    setEditingId(null)
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Cabeçalho da Tela + CTA */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">Feed de Ocorrências</h2>
          <p className="text-xs text-slate-400">
            Listagem principal com CRUD completo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Atualizar feed"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onNewClick}
            className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Registrar
          </button>
        </div>
      </div>

      {errorBanner && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 text-xs text-amber-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Métricas rápidas */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <span className="text-[11px] text-slate-400 block">Total</span>
          <strong className="text-lg font-bold text-white">{items.length}</strong>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <span className="text-[11px] text-slate-400 block">Abertos</span>
          <strong className="text-lg font-bold text-rose-400">{totalOpen}</strong>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <span className="text-[11px] text-slate-400 block">Resolvidos</span>
          <strong className="text-lg font-bold text-emerald-400">
            {totalResolved}
          </strong>
        </div>
      </div>

      {/* Busca e Filtros */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ocorrência por título ou descrição..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition cursor-pointer ${
                category === cat
                  ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Ocorrências */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-400">
            Nenhuma ocorrência encontrada para este filtro.
          </p>
          <button
            type="button"
            onClick={onNewClick}
            className="mt-3 text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
          >
            + Criar primeira ocorrência com Câmera e GPS
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOwner = !currentUserId || item.user_id === currentUserId
            const isEditing = editingId === item.id

            return (
              <article
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                {item.foto_url && (
                  <img
                    src={item.foto_url}
                    alt={item.titulo}
                    className="w-full h-44 object-cover border-b border-slate-800"
                  />
                )}

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {item.categoria}
                    </span>

                    <button
                      type="button"
                      disabled={!isOwner}
                      onClick={() =>
                        onUpdateItem(item.id, {
                          status: STATUS_CYCLE[item.status] || 'Aberto',
                        })
                      }
                      title={
                        isOwner
                          ? 'Clique para avançar o status'
                          : 'Apenas o autor pode alterar'
                      }
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1 transition ${
                        STATUS_STYLE[item.status] || STATUS_STYLE.Aberto
                      } ${isOwner ? 'cursor-pointer hover:opacity-80' : 'opacity-75'}`}
                    >
                      {item.status === 'Resolvido' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {item.status}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                      <textarea
                        rows={2}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 text-xs rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(item)}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 cursor-pointer"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-sm font-semibold text-white leading-snug">
                        {item.titulo}
                      </h3>
                      {item.descricao && (
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {item.descricao}
                        </p>
                      )}
                    </>
                  )}

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {item.latitude != null && item.longitude != null ? (
                        <span>
                          {item.latitude}, {item.longitude}
                        </span>
                      ) : (
                        <span>Sem GPS anexado</span>
                      )}
                    </div>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
