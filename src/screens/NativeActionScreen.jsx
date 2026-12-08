import { useState } from 'react'
import {
  Bell,
  Camera,
  Check,
  LocateFixed,
  Send,
  Trash,
} from 'lucide-react'
import {
  capturePhoto,
  getCurrentLocation,
  triggerLocalNotification,
} from '../lib/native'

const CATEGORIES = [
  'Via Pública',
  'Iluminação',
  'Limpeza',
  'Sinalização',
  'Outros',
]

export default function NativeActionScreen({ onCreateItem, onNotify }) {
  const [titulo, setTitulo] = useState('')
  const [categoria, setCategoria] = useState('Via Pública')
  const [descricao, setDescricao] = useState('')
  const [fotoUrl, setFotoUrl] = useState(null)
  const [coords, setCoords] = useState(null)
  const [busyAction, setBusyAction] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleCapturePhoto() {
    setErrorMsg('')
    setBusyAction('camera')
    try {
      const dataUrl = await capturePhoto()
      if (dataUrl) {
        setFotoUrl(dataUrl)
        onNotify?.('Foto capturada com sucesso via @capacitor/camera.')
      }
    } catch (err) {
      if (!String(err?.message || '').toLowerCase().includes('cancel')) {
        setErrorMsg(err.message || 'Erro ao acessar a câmera.')
      }
    } finally {
      setBusyAction('')
    }
  }

  async function handleGetLocation() {
    setErrorMsg('')
    setBusyAction('gps')
    try {
      const loc = await getCurrentLocation()
      setCoords(loc)
      onNotify?.(
        `GPS capturado (${loc.latitude}, ${loc.longitude}) via @capacitor/geolocation.`,
      )
    } catch (err) {
      setErrorMsg(
        `${err.message || 'Falha ao obter GPS.'} Você pode usar coordenadas simuladas abaixo para testar.`,
      )
    } finally {
      setBusyAction('')
    }
  }

  function handleSimulatedGps() {
    setCoords({ latitude: -23.55052, longitude: -46.633308, accuracy: 12 })
    setErrorMsg('')
    onNotify?.('Coordenadas de demonstração aplicadas.')
  }

  async function handleTestNotification() {
    setBusyAction('notify')
    try {
      const result = await triggerLocalNotification(
        'Radar Urbano — Alerta Nativo',
        'Teste de notificação local disparado pelo módulo Capacitor.',
      )
      onNotify?.(`Notificação disparada (${result.channel}).`)
    } finally {
      setBusyAction('')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!titulo.trim()) return

    setErrorMsg('')
    setBusyAction('submit')
    try {
      await onCreateItem({
        titulo: titulo.trim(),
        categoria,
        descricao: descricao.trim(),
        foto_url: fotoUrl,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        status: 'Aberto',
      })

      await triggerLocalNotification(
        'Ocorrência registrada!',
        `"${titulo.trim()}" foi enviada para o feed do Radar Urbano.`,
      )

      setTitulo('')
      setDescricao('')
      setFotoUrl(null)
      setCoords(null)
    } catch (err) {
      setErrorMsg(err.message || 'Erro ao salvar ocorrência.')
    } finally {
      setBusyAction('')
    }
  }

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h2 className="text-lg font-bold text-white">Tela de Ação Nativa</h2>
        <p className="text-xs text-slate-400">
          Integração com Câmera, Geolocalização e Notificações Locais (Capacitor)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Campos básicos */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Título da ocorrência *
            </label>
            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Semáforo apagado no cruzamento"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Categoria
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Descrição
            </label>
            <textarea
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Detalhe o problema encontrado..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Módulo Nativo 1: Câmera */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                1. Evidência Fotográfica
              </h3>
              <p className="text-[11px] text-slate-400">
                Plugin: @capacitor/camera
              </p>
            </div>
            <button
              type="button"
              onClick={handleCapturePhoto}
              disabled={busyAction === 'camera'}
              className="px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              {busyAction === 'camera' ? 'Abrindo...' : 'Tirar / Anexar Foto'}
            </button>
          </div>

          {fotoUrl && (
            <div className="relative rounded-xl overflow-hidden border border-slate-800">
              <img
                src={fotoUrl}
                alt="Prévia da ocorrência"
                className="w-full h-44 object-cover"
              />
              <button
                type="button"
                onClick={() => setFotoUrl(null)}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-rose-400 hover:text-rose-300 cursor-pointer"
                title="Remover foto"
              >
                <Trash className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Módulo Nativo 2: GPS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                2. Localização GPS
              </h3>
              <p className="text-[11px] text-slate-400">
                Plugin: @capacitor/geolocation
              </p>
            </div>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={busyAction === 'gps'}
              className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <LocateFixed className="w-4 h-4" />
              {busyAction === 'gps' ? 'Localizando...' : 'Capturar GPS'}
            </button>
          </div>

          {coords ? (
            <div className="bg-slate-950 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-emerald-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Lat: {coords.latitude} | Lng: {coords.longitude}
              </span>
              <span className="text-slate-500">±{coords.accuracy}m</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSimulatedGps}
              className="text-[11px] text-slate-400 hover:text-emerald-400 underline cursor-pointer"
            >
              Usar coordenada simulada para teste rápido
            </button>
          )}
        </div>

        {/* Módulo Nativo 3: Notificações */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              3. Notificação Local
            </h3>
            <p className="text-[11px] text-slate-400">
              Plugin: @capacitor/local-notifications
            </p>
          </div>
          <button
            type="button"
            onClick={handleTestNotification}
            disabled={busyAction === 'notify'}
            className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            Testar Alerta
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={busyAction === 'submit'}
          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {busyAction === 'submit'
            ? 'Publicando...'
            : 'Publicar Ocorrência no Feed'}
        </button>
      </form>
    </div>
  )
}
