const STORAGE_KEY = 'radar_urbano_demo_ocorrencias_v1'

const SEED_ITEMS = [
  {
    id: 'demo-1',
    user_id: 'demo-user',
    titulo: 'Buraco na faixa direita da Av. Brasil',
    descricao: 'Asfalto cedendo próximo ao ponto de ônibus, risco para ciclistas.',
    categoria: 'Via Pública',
    status: 'Aberto',
    latitude: -23.55052,
    longitude: -46.633308,
    foto_url: null,
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'demo-2',
    user_id: 'demo-user',
    titulo: 'Poste sem iluminação na Praça Central',
    descricao: 'Lâmpada queimada há 3 dias deixando a travessia escura à noite.',
    categoria: 'Iluminação',
    status: 'Em Análise',
    latitude: -23.55214,
    longitude: -46.63581,
    foto_url: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
]

export function loadDemoItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ITEMS))
      return SEED_ITEMS
    }
    return JSON.parse(raw)
  } catch {
    return SEED_ITEMS
  }
}

export function saveDemoItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}
