import { useCallback, useEffect, useState } from 'react'
import {
  Camera,
  Database,
  LayoutList,
  LogOut,
  MapPin,
  Smartphone,
} from 'lucide-react'
import { supabase } from './lib/supabase'
import { loadDemoItems, saveDemoItems } from './lib/demoStore'
import { isNativeApp } from './lib/native'
import AuthScreen from './screens/AuthScreen'
import FeedScreen from './screens/FeedScreen'
import NativeActionScreen from './screens/NativeActionScreen'

export default function App() {
  const [session, setSession] = useState(null)
  const [demoMode, setDemoMode] = useState(false)
  const [activeTab, setActiveTab] = useState('feed') // 'feed' | 'native'
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [errorBanner, setErrorBanner] = useState('')
  const [toast, setToast] = useState('')

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev))
    }, 3500)
  }, [])

  useEffect(() => {
    if (!supabase) return

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchItems = useCallback(async () => {
    setErrorBanner('')

    if (demoMode || !session || !supabase) {
      setItems(loadDemoItems())
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('ocorrencias')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setItems(data || [])
    } catch (err) {
      setErrorBanner(
        `Tabela "ocorrencias" ainda não criada no Supabase ou erro de permissão (${err.message}). Exibindo dados locais para navegação do protótipo.`,
      )
      setItems(loadDemoItems())
    } finally {
      setLoading(false)
    }
  }, [demoMode, session])

  useEffect(() => {
    if (session || demoMode) {
      fetchItems()
    }
  }, [session, demoMode, fetchItems])

  async function handleCreateItem(payload) {
    if (demoMode || !session || !supabase) {
      const newItem = {
        ...payload,
        id: `demo-${Date.now()}`,
        user_id: 'demo-user',
        created_at: new Date().toISOString(),
      }
      const next = [newItem, ...items]
      setItems(next)
      saveDemoItems(next)
      setActiveTab('feed')
      showToast('Ocorrência salva no Modo Demo!')
      return
    }

    const { data, error } = await supabase
      .from('ocorrencias')
      .insert([{ ...payload, user_id: session.user.id }])
      .select()
      .single()

    if (error) throw error
    setItems((prev) => [data, ...prev])
    setActiveTab('feed')
    showToast('Ocorrência salva no Supabase!')
  }

  async function handleUpdateItem(id, patch) {
    if (demoMode || !session || !supabase || String(id).startsWith('demo-')) {
      const next = items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      )
      setItems(next)
      saveDemoItems(next)
      showToast('Ocorrência atualizada.')
      return
    }

    const { data, error } = await supabase
      .from('ocorrencias')
      .update(patch)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      showToast(`Erro ao atualizar: ${error.message}`)
      return
    }

    setItems((prev) => prev.map((item) => (item.id === id ? data : item)))
    showToast('Registro atualizado no Supabase.')
  }

  async function handleDeleteItem(id) {
    if (demoMode || !session || !supabase || String(id).startsWith('demo-')) {
      const next = items.filter((item) => item.id !== id)
      setItems(next)
      saveDemoItems(next)
      showToast('Ocorrência removida.')
      return
    }

    const { error } = await supabase.from('ocorrencias').delete().eq('id', id)
    if (error) {
      showToast(`Erro ao excluir: ${error.message}`)
      return
    }

    setItems((prev) => prev.filter((item) => item.id !== id))
    showToast('Ocorrência excluída do Supabase.')
  }

  async function handleLogout() {
    if (supabase && session) {
      await supabase.auth.signOut()
    }
    setDemoMode(false)
    setSession(null)
    setActiveTab('feed')
  }

  if (!session && !demoMode) {
    return <AuthScreen onDemoLogin={() => setDemoMode(true)} />
  }

  const currentUserId = demoMode ? 'demo-user' : session?.user?.id

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center">
      {/* Top Bar */}
      <header className="w-full max-w-md sticky top-0 z-20 bg-slate-950/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">
              Radar Urbano
            </h1>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
              <Database className="w-3 h-3 text-emerald-400" />
              <span>{demoMode ? 'Modo Demo Local' : 'Supabase Conectado'}</span>
              <span>•</span>
              <Smartphone className="w-3 h-3 text-sky-400" />
              <span>{isNativeApp() ? 'Capacitor Nativo' : 'Web Preview'}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sair
        </button>
      </header>

      {/* Conteúdo Principal */}
      <main className="w-full max-w-md flex-1 px-4 pt-4 pb-24">
        {activeTab === 'feed' ? (
          <FeedScreen
            items={items}
            loading={loading}
            errorBanner={errorBanner}
            currentUserId={currentUserId}
            onRefresh={fetchItems}
            onNewClick={() => setActiveTab('native')}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : (
          <NativeActionScreen
            onCreateItem={handleCreateItem}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Toast de feedback */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 max-w-xs w-full px-4">
          <div className="bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl px-3.5 py-2.5 shadow-xl text-center">
            {toast}
          </div>
        </div>
      )}

      {/* Navegação Inferior (Protótipo Mobile) */}
      <nav className="w-full max-w-md fixed bottom-0 z-20 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-6 py-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'feed'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <LayoutList className="w-4 h-4" />
          Feed (CRUD)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('native')}
          className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'native'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          Ação Nativa
        </button>
      </nav>
    </div>
  )
}
